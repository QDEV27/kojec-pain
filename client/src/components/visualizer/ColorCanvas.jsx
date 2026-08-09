import { useEffect, useRef, useCallback, useState } from 'react';
import {
  loadImage,
  drawPolygonMask,
  applyPaintWithLuminance,
  pointInPolygon,
} from './paintUtils';

/**
 * Renders a room photo with painted walls.
 * - Preset mode: wallColors { [wallId]: hex }, walls from room.walls polygons
 * - Custom mode: customMaskCanvas (alpha) + customColor hex; brush handled by parent overlay
 */
export default function ColorCanvas({
  room,
  wallColors = {},
  activeWallId,
  onSelectWall,
  customImage,
  customMaskRef,
  customColor,
  compareHex,
  compareMode = false,
  brushMode = false,
  paintVersion = 0,
  className = '',
}) {
  const canvasRef = useRef(null);
  const baseCache = useRef({ url: '', img: null });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  const isCustom = Boolean(customImage);

  const redraw = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!isCustom && !room) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    try {
      let baseImg;
      if (isCustom) {
        baseImg = customImage;
      } else {
        if (baseCache.current.url !== room.image || !baseCache.current.img) {
          const img = await loadImage(room.image);
          baseCache.current = { url: room.image, img };
        }
        baseImg = baseCache.current.img;
      }

      const w = baseImg.width || baseImg.naturalWidth;
      const h = baseImg.height || baseImg.naturalHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(baseImg, 0, 0, w, h);
      const baseData = ctx.getImageData(0, 0, w, h);

      if (isCustom) {
        const maskCanvas = customMaskRef?.current;
        if (maskCanvas && customColor && maskCanvas.width === w && maskCanvas.height === h) {
          const mctx = maskCanvas.getContext('2d', { willReadFrequently: true });
          const maskData = mctx.getImageData(0, 0, w, h);
          const painted = applyPaintWithLuminance(baseData, maskData, customColor);
          ctx.putImageData(painted, 0, 0);
        }
      } else if (room?.walls?.length) {
        let current = baseData;
        for (const wall of room.walls) {
          const hex = wallColors[wall.id];
          if (!hex) continue;
          const mask = document.createElement('canvas');
          mask.width = w;
          mask.height = h;
          const mctx = mask.getContext('2d');
          drawPolygonMask(mctx, wall.polygon, w, h);
          const md = mctx.getImageData(0, 0, w, h);
          for (let i = 0; i < md.data.length; i += 4) {
            md.data[i + 3] = md.data[i] > 10 ? 255 : 0;
          }
          current = applyPaintWithLuminance(current, md, hex);
        }
        ctx.putImageData(current, 0, 0);

        if (activeWallId) {
          const wall = room.walls.find((x) => x.id === activeWallId);
          if (wall) {
            ctx.save();
            ctx.beginPath();
            wall.polygon.forEach(([px, py], i) => {
              const x = (px / 100) * w;
              const y = (py / 100) * h;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            });
            ctx.closePath();
            ctx.strokeStyle = 'rgba(237, 49, 55, 0.95)';
            ctx.lineWidth = Math.max(2, w / 400);
            ctx.setLineDash([8, 6]);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      if (compareMode && compareHex) {
        const half = Math.floor(w / 2);
        const overlay = document.createElement('canvas');
        overlay.width = w;
        overlay.height = h;
        const octx = overlay.getContext('2d', { willReadFrequently: true });
        octx.drawImage(baseImg, 0, 0, w, h);
        const oBase = octx.getImageData(0, 0, w, h);

        if (isCustom && customMaskRef?.current && customMaskRef.current.width === w) {
          const md = customMaskRef.current.getContext('2d').getImageData(0, 0, w, h);
          const painted = applyPaintWithLuminance(oBase, md, compareHex);
          octx.putImageData(painted, 0, 0);
        } else if (room?.walls) {
          let current = oBase;
          for (const wall of room.walls) {
            const hex = wall.id === activeWallId ? compareHex : wallColors[wall.id];
            if (!hex) continue;
            const mask = document.createElement('canvas');
            mask.width = w;
            mask.height = h;
            const mctx = mask.getContext('2d');
            drawPolygonMask(mctx, wall.polygon, w, h);
            const md = mctx.getImageData(0, 0, w, h);
            for (let i = 0; i < md.data.length; i += 4) {
              md.data[i + 3] = md.data[i] > 10 ? 255 : 0;
            }
            current = applyPaintWithLuminance(current, md, hex);
          }
          octx.putImageData(current, 0, 0);
        }

        ctx.drawImage(overlay, half, 0, w - half, h, half, 0, w - half, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(half, 0);
        ctx.lineTo(half, h);
        ctx.stroke();
      }

      setReady(true);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Lỗi render');
    }
  }, [
    room,
    wallColors,
    activeWallId,
    isCustom,
    customImage,
    customMaskRef,
    customColor,
    compareHex,
    compareMode,
    paintVersion,
  ]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  // Expose redraw for brush parent
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.__redrawVisualizer = redraw;
    }
  }, [redraw]);

  const handleClick = (e) => {
    if (brushMode || isCustom || !room?.walls || !onSelectWall) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    for (let i = room.walls.length - 1; i >= 0; i--) {
      const wall = room.walls[i];
      if (pointInPolygon(x, y, wall.polygon, canvas.width, canvas.height)) {
        onSelectWall(wall.id);
        return;
      }
    }
  };

  return (
    <div className={`viz-canvas-wrap ${className}`} style={{ position: 'relative' }}>
      {!ready && !error && (
        <div className="viz-canvas-loading">
          <i className="fa-solid fa-spinner fa-spin" /> Đang tải phòng mẫu...
        </div>
      )}
      {error && <div className="viz-canvas-loading">{error}</div>}
      <canvas
        ref={canvasRef}
        className="viz-main-canvas"
        onClick={handleClick}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          cursor: brushMode ? 'crosshair' : isCustom ? 'default' : 'pointer',
          borderRadius: 12,
        }}
      />
    </div>
  );
}
