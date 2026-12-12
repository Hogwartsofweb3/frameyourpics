"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import Konva from "konva";
import type { FrameAperture } from "@/types";

export interface FrameCanvasHandle {
  exportPreviewDataUrl: () => string | null;
}

interface FrameCanvasProps {
  photoUrl: string | null;
  frameImageUrl?: string;
  aperture?: FrameAperture;
  photoRealMode: boolean;
  innerWidthMm: number;
  innerHeightMm: number;
  frameWidthMm: number;
  frameColorHex: string;
  matWidthMm: number;
  matColorHex: string;
  matId: string;
  isAntiGlare: boolean;
  roomMode: boolean;
  zoom: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
  onDragOffsetChange: (x: number, y: number) => void;
}

/**
 * Pure Konva.js 2D Framing Canvas (no react-konva reconciler version coupling).
 * Supports Photo-Real Frame compositing, Proportional mm View, Wall Context,
 * draggable/zoomable/rotatable photo clipping, custom mats, and high-res snapshot export.
 */
export const FrameCanvas = React.forwardRef<FrameCanvasHandle, FrameCanvasProps>(
  function FrameCanvas(
    {
      photoUrl,
      frameImageUrl,
      aperture,
      photoRealMode,
      innerWidthMm,
      innerHeightMm,
      frameWidthMm,
      frameColorHex,
      matWidthMm,
      matColorHex,
      matId,
      isAntiGlare,
      roomMode,
      zoom,
      rotation,
      offsetX,
      offsetY,
      onDragOffsetChange,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const stageMountRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<Konva.Stage | null>(null);
    const dragCbRef = useRef(onDragOffsetChange);
    dragCbRef.current = onDragOffsetChange;

    const [stageSize, setStageSize] = useState({ width: 560, height: 460 });
    const [imgElement, setImgElement] = useState<HTMLImageElement | null>(null);
    const [frameElement, setFrameElement] = useState<HTMLImageElement | null>(null);

    useImperativeHandle(ref, () => ({
      exportPreviewDataUrl: () => {
        if (!stageRef.current) return null;
        try {
          return stageRef.current.toDataURL({ pixelRatio: 1.5 });
        } catch {
          return null;
        }
      },
    }));

    // Responsive container sizing
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const update = () => {
        const w = Math.max(290, Math.min(720, el.clientWidth));
        const isSmall = w < 460;
        const h = isSmall
          ? Math.max(290, Math.round(w * 0.88))
          : Math.max(360, Math.min(540, Math.round(w * 0.78)));
        setStageSize({ width: w, height: h });
      };
      update();
      const observer = new ResizeObserver(update);
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    // Load customer photo
    useEffect(() => {
      if (!photoUrl) {
        setImgElement(null);
        return;
      }
      let cancelled = false;
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!cancelled) setImgElement(img);
      };
      img.src = photoUrl;
      return () => {
        cancelled = true;
      };
    }, [photoUrl]);

    // Load studio frame image
    useEffect(() => {
      if (!frameImageUrl) {
        setFrameElement(null);
        return;
      }
      let cancelled = false;
      const fImg = new window.Image();
      fImg.crossOrigin = "anonymous";
      fImg.onload = () => {
        if (!cancelled) setFrameElement(fImg);
      };
      fImg.src = frameImageUrl;
      return () => {
        cancelled = true;
      };
    }, [frameImageUrl]);

    // Render Konva Stage imperatively
    useEffect(() => {
      const mount = stageMountRef.current;
      if (!mount) return;

      if (!stageRef.current) {
        stageRef.current = new Konva.Stage({
          container: mount,
          width: stageSize.width,
          height: stageSize.height,
        });
      }

      const stage = stageRef.current;
      stage.width(stageSize.width);
      stage.height(stageSize.height);
      stage.destroyChildren();

      const layer = new Konva.Layer();
      const useRealFrame = Boolean(photoRealMode && frameElement && aperture);
      const pad = roomMode ? 42 : 20;
      const availW = stageSize.width - pad * 2;
      const availH = stageSize.height - pad * 2;

      // Background
      layer.add(
        new Konva.Rect({
          x: 0,
          y: 0,
          width: stageSize.width,
          height: stageSize.height,
          fill: roomMode ? "#EAE6DD" : "#181A1D",
          cornerRadius: 12,
        })
      );

      if (roomMode) {
        layer.add(
          new Konva.Rect({
            x: 0,
            y: stageSize.height - 44,
            width: stageSize.width,
            height: 44,
            fill: "#D6CDBE",
          })
        );
      }

      let artX = 0;
      let artY = 0;
      let artW = 100;
      let artH = 100;

      if (useRealFrame && frameElement && aperture) {
        const fNaturalW = frameElement.naturalWidth || 640;
        const fNaturalH = frameElement.naturalHeight || 960;
        const fScale = Math.min(availW / fNaturalW, availH / fNaturalH);
        const frameDrawW = fNaturalW * fScale;
        const frameDrawH = fNaturalH * fScale;
        const frameX = (stageSize.width - frameDrawW) / 2;
        const frameY = (stageSize.height - frameDrawH) / 2;

        const expand = matWidthMm === 0 ? 0.055 : 0;
        const ax = Math.max(0.12, aperture.x - expand);
        const ay = Math.max(0.12, aperture.y - expand);
        const aw = Math.min(0.76, aperture.w + expand * 2);
        const ah = Math.min(0.76, aperture.h + expand * 2);

        artX = frameX + ax * frameDrawW;
        artY = frameY + ay * frameDrawH;
        artW = aw * frameDrawW;
        artH = ah * frameDrawH;

        layer.add(
          new Konva.Image({
            image: frameElement,
            x: frameX,
            y: frameY,
            width: frameDrawW,
            height: frameDrawH,
            shadowColor: "rgba(0,0,0,0.45)",
            shadowBlur: 24,
            shadowOffsetY: 10,
          })
        );

        const showCustomMatRing =
          matWidthMm > 0 &&
          matId !== "mat-cream" &&
          matId !== "mat-white" &&
          matId !== "mat-none";
        if (showCustomMatRing) {
          const ringPad = Math.min(frameDrawW, frameDrawH) * 0.048;
          layer.add(
            new Konva.Rect({
              x: artX - ringPad,
              y: artY - ringPad,
              width: artW + ringPad * 2,
              height: artH + ringPad * 2,
              fill: matColorHex,
              stroke: "rgba(0,0,0,0.25)",
              strokeWidth: 1,
            })
          );
        }
      } else {
        const totalWmm = innerWidthMm + matWidthMm * 2 + frameWidthMm * 2;
        const totalHmm = innerHeightMm + matWidthMm * 2 + frameWidthMm * 2;
        const mmToPx = Math.min(availW / totalWmm, availH / totalHmm);

        const outerW = totalWmm * mmToPx;
        const outerH = totalHmm * mmToPx;
        const framePx = Math.max(8, frameWidthMm * mmToPx);
        const matPx = matWidthMm > 0 ? Math.max(6, matWidthMm * mmToPx) : 0;

        const startX = (stageSize.width - outerW) / 2;
        const startY = (stageSize.height - outerH) / 2;
        const matX = startX + framePx;
        const matY = startY + framePx;
        const matW = outerW - framePx * 2;
        const matH = outerH - framePx * 2;

        artX = matX + matPx;
        artY = matY + matPx;
        artW = Math.max(20, matW - matPx * 2);
        artH = Math.max(20, matH - matPx * 2);

        layer.add(
          new Konva.Rect({
            x: startX,
            y: startY,
            width: outerW,
            height: outerH,
            fill: frameColorHex,
            shadowColor: "rgba(0,0,0,0.45)",
            shadowBlur: 30,
            shadowOffsetY: 12,
          })
        );

        // Mitred corners
        [
          [startX, startY, matX, matY],
          [startX + outerW, startY, matX + matW, matY],
          [startX, startY + outerH, matX, matY + matH],
          [startX + outerW, startY + outerH, matX + matW, matY + matH],
        ].forEach((points) => {
          layer.add(
            new Konva.Line({
              points,
              stroke: "rgba(0,0,0,0.22)",
              strokeWidth: 1.2,
            })
          );
        });

        layer.add(
          new Konva.Rect({
            x: matX,
            y: matY,
            width: matW,
            height: matH,
            fill: matPx > 0 ? matColorHex : "#F5F1E8",
            stroke: "rgba(0,0,0,0.2)",
            strokeWidth: 1,
          })
        );
      }

      // Clipped Draggable Customer Photo
      const clipGroup = new Konva.Group({
        clipX: artX,
        clipY: artY,
        clipWidth: artW,
        clipHeight: artH,
      });

      clipGroup.add(
        new Konva.Rect({
          x: artX,
          y: artY,
          width: artW,
          height: artH,
          fill: "#2A2D31",
        })
      );

      if (imgElement && imgElement.naturalWidth && imgElement.naturalHeight) {
        const imgAspect = imgElement.naturalWidth / imgElement.naturalHeight;
        const boxAspect = artW / artH;
        let drawW = artW;
        let drawH = artH;
        if (imgAspect > boxAspect) {
          drawH = artH * zoom;
          drawW = drawH * imgAspect;
        } else {
          drawW = artW * zoom;
          drawH = drawW / imgAspect;
        }

        const photoNode = new Konva.Image({
          image: imgElement,
          x: artX + artW / 2 + offsetX,
          y: artY + artH / 2 + offsetY,
          width: drawW,
          height: drawH,
          offsetX: drawW / 2,
          offsetY: drawH / 2,
          rotation,
          draggable: true,
        });

        photoNode.on("dragend", () => {
          const nextX = photoNode.x() - (artX + artW / 2);
          const nextY = photoNode.y() - (artY + artH / 2);
          dragCbRef.current(nextX, nextY);
        });

        clipGroup.add(photoNode);
      }

      layer.add(clipGroup);

      // Subtle Bevel Border
      layer.add(
        new Konva.Rect({
          x: artX,
          y: artY,
          width: artW,
          height: artH,
          stroke: "rgba(0,0,0,0.18)",
          strokeWidth: 1.2,
          listening: false,
        })
      );

      // Clear Glass Glare Overlay
      if (!isAntiGlare) {
        layer.add(
          new Konva.Line({
            points: [
              artX + artW * 0.55,
              artY,
              artX + artW * 0.8,
              artY,
              artX + artW * 0.35,
              artY + artH,
              artX + artW * 0.1,
              artY + artH,
            ],
            closed: true,
            fill: "rgba(255,255,255,0.10)",
            listening: false,
          })
        );
      }

      stage.add(layer);
      layer.draw();
    }, [
      stageSize,
      imgElement,
      frameElement,
      aperture,
      photoRealMode,
      innerWidthMm,
      innerHeightMm,
      frameWidthMm,
      frameColorHex,
      matWidthMm,
      matColorHex,
      matId,
      isAntiGlare,
      roomMode,
      zoom,
      rotation,
      offsetX,
      offsetY,
    ]);

    // Cleanup Stage on unmount
    useEffect(() => {
      return () => {
        stageRef.current?.destroy();
        stageRef.current = null;
      };
    }, []);

    return (
      <div ref={containerRef} className="flex w-full items-center justify-center">
        <div ref={stageMountRef} className="overflow-hidden rounded-xl" />
      </div>
    );
  }
);
