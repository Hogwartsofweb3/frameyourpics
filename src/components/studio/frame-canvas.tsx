"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Stage, Layer, Rect, Group, Image as KonvaImage, Line } from "react-konva";
import type Konva from "konva";

export interface FrameCanvasHandle {
  exportPreviewDataUrl: () => string | null;
}

interface FrameCanvasProps {
  photoUrl: string | null;
  innerWidthMm: number;
  innerHeightMm: number;
  frameWidthMm: number;
  frameColorHex: string;
  matWidthMm: number;
  matColorHex: string;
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
      innerWidthMm,
      innerHeightMm,
      frameWidthMm,
      frameColorHex,
      matWidthMm,
      matColorHex,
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
        const w = Math.max(300, Math.min(720, el.clientWidth));
        const h = Math.max(320, Math.min(540, Math.round(w * 0.78)));
        setStageSize({ width: w, height: h });
      };
      update();
      const observer = new ResizeObserver(update);
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    // Load HTMLImageElement for Konva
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

    // True millimetre proportion math
    const totalWmm = innerWidthMm + matWidthMm * 2 + frameWidthMm * 2;
    const totalHmm = innerHeightMm + matWidthMm * 2 + frameWidthMm * 2;
    const paddingPx = roomMode ? 64 : 36;
    const availW = stageSize.width - paddingPx * 2;
    const availH = stageSize.height - paddingPx * 2;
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

    // Compute cover-fit dimensions for uploaded photo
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
            {/* Background: Dark Gallery Studio or Warm Room Wall */}
            <Rect
              x={0}
              y={0}
              width={stageSize.width}
              height={stageSize.height}
              fill={roomMode ? "#E6DFD3" : "#181A1D"}
              cornerRadius={12}
            />

            {/* Room Wall wainscoting & ambient shadow hint */}
            {roomMode && (
              <>
                <Rect
                  x={0}
                  y={stageSize.height - 56}
                  width={stageSize.width}
                  height={56}
                  fill="#D6CDBE"
                />
                <Line
                  points={[0, stageSize.height - 56, stageSize.width, stageSize.height - 56]}
                  stroke="#C4B9A7"
                  strokeWidth={2}
                />
              </>
            )}

            {/* Outer Frame Shadow & Base Moulding */}
            <Rect
              x={startX}
              y={startY}
              width={outerW}
              height={outerH}
              fill={frameColorHex}
              shadowColor="rgba(0,0,0,0.45)"
              shadowBlur={roomMode ? 28 : 34}
              shadowOffsetX={0}
              shadowOffsetY={14}
            />

            {/* Mitred Corner Lines (subtle 45-degree realism) */}
            <Line
              points={[startX, startY, matX, matY]}
              stroke="rgba(0,0,0,0.22)"
              strokeWidth={1.2}
            />
            <Line
              points={[startX + outerW, startY, matX + matW, matY]}
              stroke="rgba(0,0,0,0.22)"
              strokeWidth={1.2}
            />
            <Line
              points={[startX, startY + outerH, matX, matY + matH]}
              stroke="rgba(0,0,0,0.22)"
              strokeWidth={1.2}
            />
            <Line
              points={[startX + outerW, startY + outerH, matX + matW, matY + matH]}
              stroke="rgba(0,0,0,0.22)"
              strokeWidth={1.2}
            />

            {/* Inner Frame Lip Highlight */}
            <Rect
              x={startX + 2}
              y={startY + 2}
              width={outerW - 4}
              height={outerH - 4}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth={1.5}
              listening={false}
            />

            {/* Mat Board */}
            <Rect
              x={matX}
              y={matY}
              width={matW}
              height={matH}
              fill={matPx > 0 ? matColorHex : "#F5F1E8"}
              stroke="rgba(0,0,0,0.2)"
              strokeWidth={1}
            />

            {/* Clipped Photo Aperture */}
            <Group
              clipX={artX}
              clipY={artY}
              clipWidth={artW}
              clipHeight={artH}
            >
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

            {/* Mat Inner Bevel Cut */}
            <Rect
              x={artX}
              y={artY}
              width={artW}
              height={artH}
              stroke={matPx > 0 ? "rgba(0,0,0,0.16)" : "rgba(0,0,0,0.25)"}
              strokeWidth={matPx > 0 ? 1.5 : 1}
              listening={false}
            />

            {/* Glass Glare Overlay (Clear Glass has crisp diagonal sheen; Anti-Glare is matte) */}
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
