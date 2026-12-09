import type { BoardImage, Camera } from './types';

export const MIN_ZOOM = 0.05;
export const MAX_ZOOM = 20;
export const MIN_SIDE = 24;

type Point = { x: number; y: number };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function toWorld(p: Point, c: Camera): Point {
  return { x: (p.x - c.x) / c.scale, y: (p.y - c.y) / c.scale };
}

/** Zoom manteniendo fijo el punto de pantalla indicado. */
export function zoomAt(c: Camera, focus: Point, factor: number): Camera {
  const scale = clamp(c.scale * factor, MIN_ZOOM, MAX_ZOOM);
  const w = toWorld(focus, c);
  return { scale, x: focus.x - w.x * scale, y: focus.y - w.y * scale };
}

export function contains(img: BoardImage, p: Point): boolean {
  return Math.abs(p.x - img.x) <= img.width / 2 && Math.abs(p.y - img.y) <= img.height / 2;
}

/** La imagen de más arriba bajo el punto (la última se dibuja encima). */
export function hitTest(images: BoardImage[], p: Point): BoardImage | undefined {
  for (let i = images.length - 1; i >= 0; i--) {
    if (contains(images[i], p)) return images[i];
  }
  return undefined;
}

export function corners(img: BoardImage) {
  return [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].map(([sx, sy]) => ({
    sx,
    sy,
    x: img.x + (sx * img.width) / 2,
    y: img.y + (sy * img.height) / 2,
  }));
}

export function scaleImage(img: BoardImage, factor: number): BoardImage {
  const f = Math.max(factor, MIN_SIDE / Math.min(img.width, img.height));
  return { ...img, width: img.width * f, height: img.height * f };
}

/** Arrastra la esquina (sx, sy) hasta p; la esquina opuesta queda fija. */
export function resizeFromCorner(img: BoardImage, sx: number, sy: number, p: Point): BoardImage {
  const ax = img.x - (sx * img.width) / 2;
  const ay = img.y - (sy * img.height) / 2;
  // Proyección sobre la diagonal para conservar la proporción.
  const dx = sx * img.width;
  const dy = sy * img.height;
  const factor = ((p.x - ax) * dx + (p.y - ay) * dy) / (dx * dx + dy * dy);
  const next = scaleImage(img, factor);
  return { ...next, x: ax + (sx * next.width) / 2, y: ay + (sy * next.height) / 2 };
}

/** Cámara que muestra todas las imágenes. */
export function fitAll(images: BoardImage[], viewW: number, viewH: number): Camera {
  if (images.length === 0) return { x: viewW / 2, y: viewH / 2, scale: 1 };
  const left = Math.min(...images.map((i) => i.x - i.width / 2));
  const right = Math.max(...images.map((i) => i.x + i.width / 2));
  const top = Math.min(...images.map((i) => i.y - i.height / 2));
  const bottom = Math.max(...images.map((i) => i.y + i.height / 2));
  const scale = clamp(
    Math.min(viewW / (right - left), viewH / (bottom - top)) * 0.9,
    MIN_ZOOM,
    MAX_ZOOM,
  );
  return {
    scale,
    x: viewW / 2 - ((left + right) / 2) * scale,
    y: viewH / 2 - ((top + bottom) / 2) * scale,
  };
}
