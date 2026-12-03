'use client';

import React, { useEffect, useState } from 'react';

interface CutoutImageProps {
  src: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  /** Luminance cutoff (0-255) above which edge-connected neutral pixels become transparent */
  lumCutoff?: number;
  /** Max RGB channel spread allowed for background neutral detection */
  chromaTolerance?: number;
  draggable?: boolean;
}

const cutoutCache = new Map<string, Promise<string>>();

function removeBorderBackground(
  src: string,
  lumCutoff: number,
  chromaTolerance: number,
): Promise<string> {
  const key = `${src}|${lumCutoff}|${chromaTolerance}`;
  const existing = cutoutCache.get(key);
  if (existing) return existing;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(src);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const total = w * h;
        const visited = new Uint8Array(total);
        const isBg = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isNeutralLight = (idx: number): boolean => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const minC = Math.min(r, g, b);
          const maxC = Math.max(r, g, b);
          const lum = (r * 299 + g * 587 + b * 114) / 1000;
          return lum >= lumCutoff && maxC - minC <= chromaTolerance;
        };

        const enqueue = (idx: number) => {
          if (visited[idx]) return;
          visited[idx] = 1;
          if (isNeutralLight(idx)) {
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        // Seed all 4 borders
        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        // 4-connected BFS flood fill through connected exterior background
        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;

          if (x > 0) enqueue(idx - 1);
          if (x < w - 1) enqueue(idx + 1);
          if (y > 0) enqueue(idx - w);
          if (y < h - 1) enqueue(idx + w);
        }

        // Zero out exterior background alpha & softly feather 1px boundary
        for (let i = 0; i < total; i++) {
          const p = i * 4;
          if (isBg[i]) {
            data[p + 3] = 0;
            continue;
          }
          const x = i % w;
          const y = (i - x) / w;
          const touchesBg =
            (x > 0 && isBg[i - 1]) ||
            (x < w - 1 && isBg[i + 1]) ||
            (y > 0 && isBg[i - w]) ||
            (y < h - 1 && isBg[i + w]);

          if (touchesBg) {
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const lum = (r * 299 + g * 587 + b * 114) / 1000;
            if (lum > lumCutoff - 26) {
              const factor = Math.max(
                0,
                Math.min(1, (lumCutoff - lum) / 26),
              );
              data[p + 3] = Math.round(data[p + 3] * factor);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(canvas.toDataURL('image/png'));
          }
        }, 'image/png');
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  cutoutCache.set(key, promise);
  return promise;
}

export default function CutoutImage({
  src,
  alt = '',
  className = '',
  style,
  lumCutoff = 234,
  chromaTolerance = 18,
  draggable = false,
}: CutoutImageProps) {
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    removeBorderBackground(src, lumCutoff, chromaTolerance).then((url) => {
      if (!cancelled) {
        setCutoutUrl(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [src, lumCutoff, chromaTolerance]);

  if (!cutoutUrl) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cutoutUrl}
      alt={alt}
      draggable={draggable}
      className={className}
      style={style}
    />
  );
}
