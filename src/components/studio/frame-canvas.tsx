"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Stage, Layer, Rect, Group, Image as KonvaImage, Line } from "react-konva";
import type Konva from "konva";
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
    const stageRef = useRef<Konva.Stage>(null);
    const containerRef = useRef<HTMLDivElement>(null);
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

    useEffect(() => {
      if (!photoUrl) {
        setImgElement(null);
        return;
      }
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => setImgElement(img);
      img.src = photoUrl;
    }, [photoUrl]);

    useEffect(() => {
      if (!frameImageUrl) {
        setFrameElement(null);
        return;
      }
      const fImg = new window.Image();
      fImg.crossOrigin = "anonymous";
      fImg.onload = () => setFrameElement(fImg);
      fImg.src = frameImageUrl;
    }, [frameImageUrl]);

    const useRealFrame = Boolean(photoRealMode && frameElement && aperture);

    // Compute Photo-Real layout vs Vector Proportional layout
    const pad = roomMode ? 42 : 20;
    const availW = stageSize.width - pad * 2;
    const availH = stageSize.height - pad * 2;

    if (useRealFrame && frameElement && aperture) {
      const fNaturalW = frameElement.naturalWidth || 640;
      const fNaturalH = frameElement.naturalHeight || 960;
      const fScale = Math.min(availW / fNaturalW, availH / fNaturalH);
      const frameDrawW = fNaturalW * fScale;
      const frameDrawH = fNaturalH * fScale;
      const frameX = (stageSize.width - frameDrawW) / 2;
      const frameY = (stageSize.height - frameDrawH) / 2;

      // Inner photo window from measured normalized aperture
      // Expand aperture slightly when user chooses "No Mat"
      const expand = matWidthMm === 0 ? 0.055 : 0;
      const ax = Math.max(0.12, aperture.x - expand);
      const ay = Math.max(0.12, aperture.y - expand);
      const aw = Math.min(0.76, aperture.w + expand * 2);
      const ah = Math.min(0.76, aperture.h + expand * 2);

      const artX = frameX + ax * frameDrawW;
      const artY = frameY + ay * frameDrawH;
      const artW = aw * frameDrawW;
      const artH = ah * frameDrawH;

      // Optional coloured mat tint around aperture if non-cream/white mat chosen
      const showCustomMatRing =
        matWidthMm > 0 && matId !== "mat-cream" && matId !== "mat-white" && matId !== "mat-none";
      const ringPad = Math.min(frameDrawW, frameDrawH) * 0.048;

      let drawW = artW;
      let drawH = artH;
      if (imgElement && imgElement.naturalWidth && imgElement.naturalHeight) {
        const imgAspect = imgElement.naturalWidth / imgElement.naturalHeight;
        const boxAspect = artW / artH;
        if (imgAspect > boxAspect) {
          drawH = artH * zoom;
          drawW = drawH * imgAspect;
        } else {
          drawW = artW * zoom;
          drawH = drawW / imgAspect;
        }
      }

      return (
        <div ref={containerRef} className="flex w-full items-center justify-center">
          <Stage
            ref={stageRef}
            width={stageSize.width}
            height={stageSize.height}
            className="rounded-xl"
          >
            <Layer>
              <Rect
                x={0}
                y={0}
                width={stageSize.width}
                height={stageSize.height}
                fill={roomMode ? "#EAE6DD" : "#181A1D"}
                cornerRadius={12}
              />

              {roomMode && (
                <Rect
                  x={0}
                  y={stageSize.height - 44}
                  width={stageSize.width}
                  height={44}
                  fill="#D6CDBE"
                />
              )}

              {/* Real Photographed Frame Image */}
              <KonvaImage
                image={frameElement}
                x={frameX}
                y={frameY}
                width={frameDrawW}
                height={frameDrawH}
                shadowColor="rgba(0,0,0,0.45)"
                shadowBlur={24}
                shadowOffsetY={10}
              />

              {/* Custom Dark/Coloured Mat Overlay when Black/Navy/Grey Mat is picked */}
              {showCustomMatRing && (
                <Rect
                  x={artX - ringPad}
                  y={artY - ringPad}
                  width={artW + ringPad * 2}
                  height={artH + ringPad * 2}
                  fill={matColorHex}
                  stroke="rgba(0,0,0,0.25)"
                  strokeWidth={1}
                />
              )}

              {/* Draggable Clipped Customer Photo Inside Exact Frame Aperture */}
              <Group clipX={artX} clipY={artY} clipWidth={artW} clipHeight={artH}>
                <Rect x={artX} y={artY} width={artW} height={artH} fill="#2A2D31" />
                {imgElement && (
                  <KonvaImage
                    image={imgElement}
                    x={artX + artW / 2 + offsetX}
                    y={artY + artH / 2 + offsetY}
                    width={drawW}
                    height={drawH}
                    offsetX={drawW / 2}
                    offsetY={drawH / 2}
                    rotation={rotation}
                    draggable
                    onDragEnd={(e) => {
                      const nextX = e.target.x() - (artX + artW / 2);
                      const nextY = e.target.y() - (artY + artH / 2);
                      onDragOffsetChange(nextX, nextY);
                    }}
                  />
                )}
              </Group>

              {/* Subtle Bevel Edge */}
              <Rect
                x={artX}
                y={artY}
                width={artW}
                height={artH}
                stroke="rgba(0,0,0,0.18)"
                strokeWidth={1.2}
                listening={false}
              />

              {/* Clear Glass Specular Sheen */}
              {!isAntiGlare && (
                <Line
                  points={[
                    artX + artW * 0.55,
                    artY,
                    artX + artW * 0.8,
                    artY,
                    artX + artW * 0.35,
                    artY + artH,
                    artX + artW * 0.1,
                    artY + artH,
                  ]}
                  closed
                  fill="rgba(255,255,255,0.10)"
                  listening={false}
                />
              )}
            </Layer>
          </Stage>
        </div>
      );
    }

    // Fallback / Exact Millimetre Proportional Vector Mode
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

    const artX = matX + matPx;
    const artY = matY + matPx;
    const artW = Math.max(20, matW - matPx * 2);
    const artH = Math.max(20, matH - matPx * 2);

    let drawW = artW;
    let drawH = artH;
    if (imgElement && imgElement.naturalWidth && imgElement.naturalHeight) {
      const imgAspect = imgElement.naturalWidth / imgElement.naturalHeight;
      const boxAspect = artW / artH;
      if (imgAspect > boxAspect) {
        drawH = artH * zoom;
        drawW = drawH * imgAspect;
      } else {
        drawW = artW * zoom;
        drawH = drawW / imgAspect;
      }
    }

    return (
      <div ref={containerRef} className="flex w-full items-center justify-center">
        <Stage
          ref={stageRef}
          width={stageSize.width}
          height={stageSize.height}
          className="rounded-xl"
        >
          <Layer>
            <Rect
              x={0}
              y={0}
              width={stageSize.width}
              height={stageSize.height}
              fill={roomMode ? "#E6DFD3" : "#181A1D"}
              cornerRadius={12}
            />
            <Rect
              x={startX}
              y={startY}
              width={outerW}
              height={outerH}
              fill={frameColorHex}
              shadowColor="rgba(0,0,0,0.45)"
              shadowBlur={30}
              shadowOffsetY={12}
            />
            <Line points={[startX, startY, matX, matY]} stroke="rgba(0,0,0,0.22)" strokeWidth={1.2} />
            <Line points={[startX + outerW, startY, matX + matW, matY]} stroke="rgba(0,0,0,0.22)" strokeWidth={1.2} />
            <Line points={[startX, startY + outerH, matX, matY + matH]} stroke="rgba(0,0,0,0.22)" strokeWidth={1.2} />
            <Line points={[startX + outerW, startY + outerH, matX + matW, matY + matH]} stroke="rgba(0,0,0,0.22)" strokeWidth={1.2} />

            <Rect
              x={matX}
              y={matY}
              width={matW}
              height={matH}
              fill={matPx > 0 ? matColorHex : "#F5F1E8"}
              stroke="rgba(0,0,0,0.2)"
              strokeWidth={1}
            />

            <Group clipX={artX} clipY={artY} clipWidth={artW} clipHeight={artH}>
              <Rect x={artX} y={artY} width={artW} height={artH} fill="#2A2D31" />
              {imgElement && (
                <KonvaImage
                  image={imgElement}
                  x={artX + artW / 2 + offsetX}
                  y={artY + artH / 2 + offsetY}
                  width={drawW}
                  height={drawH}
                  offsetX={drawW / 2}
                  offsetY={drawH / 2}
                  rotation={rotation}
                  draggable
                  onDragEnd={(e) => {
                    const nextX = e.target.x() - (artX + artW / 2);
                    const nextY = e.target.y() - (artY + artH / 2);
                    onDragOffsetChange(nextX, nextY);
                  }}
                />
              )}
            </Group>

            <Rect
              x={artX}
              y={artY}
              width={artW}
              height={artH}
              stroke="rgba(0,0,0,0.18)"
              strokeWidth={1.2}
              listening={false}
            />

            {!isAntiGlare && (
              <Line
                points={[
                  matX + matW * 0.58,
                  matY,
                  matX + matW * 0.78,
                  matY,
                  matX + matW * 0.34,
                  matY + matH,
                  matX + matW * 0.14,
                  matY + matH,
                ]}
                closed
                fill="rgba(255,255,255,0.09)"
                listening={false}
              />
            )}
          </Layer>
        </Stage>
      </div>
    );
  }
);
