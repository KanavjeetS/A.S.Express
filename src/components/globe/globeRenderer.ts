import {
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas50m from 'world-atlas/countries-50m.json';
import {
  HUB_COORDS,
  INDIA_COORDS,
  getTargetRotationForCorridor,
  type GlobeMessage,
  type GlobeRate,
  type TradeDirection,
} from './globeCore';

/**
 * Canvas renderer for the 3D trade globe. It runs either inside a Web Worker
 * (on an OffscreenCanvas, so rendering never blocks page scrolling) or, as a
 * fallback, directly on the main thread. Output is identical in both cases.
 *
 * Performance structure:
 *  - Static layers (ocean sphere, graticule, land, India, rim) are rendered
 *    once into a cached bitmap and only re-rendered when the globe actually
 *    rotates or is resized.
 *  - Each frame only draws the small dynamic overlay (trade arcs, pulses,
 *    markers, labels), plus one cheap bitmap blit.
 *  - The loop runs only while the globe is on screen.
 */

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Ctx2D = CanvasRenderingContext2D;

// Canvas `font` strings cannot resolve CSS `var()`, so the globe labels have
// always rendered in this face. It is written out explicitly here so the
// worker (which has no CSS) draws exactly the same text.
const LABEL_FONT = '10px sans-serif';

function decodeGeo() {
  const topology = worldAtlas50m as unknown as Topology<{
    countries: GeometryCollection<{ name?: string }>;
    land: GeometryCollection;
  }>;
  const countries = feature(topology, topology.objects.countries);
  const graticule = geoGraticule10();
  const indiaFeature =
    countries.features.find(
      (f) => String(f.id) === '356' || f.properties?.name === 'India',
    ) ?? null;

  return { countries, indiaFeature, graticule };
}

type GeoData = ReturnType<typeof decodeGeo>;

// Decoded once per thread (the worker, or the main thread in fallback mode).
let geoCache: GeoData | null = null;
function getGeo(): GeoData {
  if (!geoCache) geoCache = decodeGeo();
  return geoCache;
}

function createBitmapCanvas(width: number, height: number): AnyCanvas {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function get2d(canvas: AnyCanvas): Ctx2D {
  return canvas.getContext('2d') as unknown as Ctx2D;
}

export interface GlobeRendererOptions {
  canvas: AnyCanvas;
  reducedMotion: boolean;
  onHud: (lon: number, lat: number) => void;
}

export class GlobeRenderer {
  private readonly canvas: AnyCanvas;
  private readonly ctx: Ctx2D;
  private readonly reducedMotion: boolean;
  private readonly onHud: (lon: number, lat: number) => void;

  private width = 0;
  private height = 0;
  private dpr = 1;

  private direction: TradeDirection = 'both';
  private rates: GlobeRate[] = [];
  private activeId = 'uae';

  private targetRot: [number, number] = getTargetRotationForCorridor([
    HUB_COORDS.uae.lon,
    HUB_COORDS.uae.lat,
  ]);
  private currentRot: [number, number] = [-50, -18];
  private scrollSwing = 18;
  private dragging = false;
  private manualOverride = false;
  private dragStart = { x: 0, y: 0, rot: [0, 0] as [number, number] };

  private readonly startTime = performance.now();
  private lastHud = 0;

  private isVisible = true;
  private destroyed = false;
  private rafId = 0;

  private base: AnyCanvas | null = null;
  private baseKey = '';

  constructor(options: GlobeRendererOptions) {
    this.canvas = options.canvas;
    this.ctx = get2d(options.canvas);
    this.reducedMotion = options.reducedMotion;
    this.onHud = options.onHud;
  }

  /** Applies one message from the page. */
  handle(msg: GlobeMessage): void {
    if (this.destroyed) return;
    switch (msg.type) {
      case 'size': {
        this.width = Math.max(1, msg.width);
        this.height = Math.max(1, msg.height);
        this.dpr = msg.dpr;
        this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
        this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
        break;
      }
      case 'config': {
        this.direction = msg.direction;
        this.rates = msg.rates;
        if (msg.activeId !== this.activeId) {
          this.activeId = msg.activeId;
          // Choosing a corridor re-enables the automatic camera swing.
          this.manualOverride = false;
          const coord = HUB_COORDS[msg.activeId];
          if (coord) {
            this.targetRot = getTargetRotationForCorridor([
              coord.lon,
              coord.lat,
            ]);
          }
        }
        break;
      }
      case 'scroll': {
        const clamped = Math.min(1, Math.max(0, msg.value));
        this.scrollSwing = (1 - clamped) * 22;
        break;
      }
      case 'pointer': {
        if (msg.phase === 'down') {
          this.dragging = true;
          this.manualOverride = true;
          this.dragStart = {
            x: msg.x,
            y: msg.y,
            rot: [...this.currentRot] as [number, number],
          };
        } else if (msg.phase === 'move') {
          if (!this.dragging) return;
          const dx = msg.x - this.dragStart.x;
          const dy = msg.y - this.dragStart.y;
          this.currentRot = [
            this.dragStart.rot[0] + dx * 0.35,
            Math.max(-65, Math.min(65, this.dragStart.rot[1] - dy * 0.35)),
          ];
        } else {
          this.dragging = false;
        }
        break;
      }
      case 'visible': {
        this.isVisible = msg.visible;
        break;
      }
    }
    this.schedule();
  }

  destroy(): void {
    this.destroyed = true;
    this.isVisible = false;
    if (this.rafId !== 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  // ----- scheduling -------------------------------------------------------

  private schedule(): void {
    if (this.destroyed || this.width === 0) return;
    if (this.reducedMotion) {
      // No loop with reduced motion: draw once per state change.
      if (this.isVisible) this.frame(performance.now());
      return;
    }
    if (this.rafId === 0 && this.isVisible) {
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  private readonly loop = (now: number): void => {
    this.rafId = 0;
    this.frame(now);
    if (this.isVisible && !this.destroyed && !this.reducedMotion) {
      this.rafId = requestAnimationFrame(this.loop);
    }
  };

  // ----- per-frame ----------------------------------------------------------

  private frame(now: number): void {
    if (this.width === 0) return;
    const elapsed = this.reducedMotion ? 1.5 : (now - this.startTime) / 1000;

    // Camera: ease toward the selected corridor (plus scroll swing).
    const swing = this.manualOverride ? 0 : this.scrollSwing;
    const desiredLon = this.targetRot[0] - swing;
    const desiredLat = this.targetRot[1];

    if (!this.dragging && !this.manualOverride) {
      if (this.reducedMotion) {
        this.currentRot[0] = desiredLon;
        this.currentRot[1] = desiredLat;
      } else {
        // Shortest angular lerp for longitude.
        let dLon = desiredLon - this.currentRot[0];
        while (dLon > 180) dLon -= 360;
        while (dLon < -180) dLon += 360;
        this.currentRot[0] += dLon * 0.075;
        this.currentRot[1] += (desiredLat - this.currentRot[1]) * 0.075;
      }
    }

    if (now - this.lastHud > 120) {
      this.lastHud = now;
      this.onHud(
        Number((-this.currentRot[0]).toFixed(1)),
        Number((-this.currentRot[1]).toFixed(1)),
      );
    }

    this.draw(elapsed);
  }

  private draw(elapsed: number): void {
    const ctx = this.ctx;
    const dpr = this.dpr;
    const width = this.width;
    const height = this.height;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.max(120, Math.min(width, height) * 0.43);
    const rot = this.currentRot;

    // 1. Static layers from the cache (re-rendered only when rotation changes).
    this.ensureBase(cx, cy, radius, rot);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.drawImage(this.base as unknown as CanvasImageSource, 0, 0);

    // 2. Dynamic overlay (arcs, pulses, markers, labels).
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const projection = buildProjection(cx, cy, radius, rot);
    this.drawOverlay(ctx, projection, cx, cy, radius, elapsed);
  }

  private ensureBase(
    cx: number,
    cy: number,
    radius: number,
    rot: [number, number],
  ): void {
    const key = `${this.canvas.width}x${this.canvas.height}@${this.dpr}|${rot[0].toFixed(2)}|${rot[1].toFixed(2)}`;
    if (this.base && key === this.baseKey) return;

    if (
      !this.base ||
      this.base.width !== this.canvas.width ||
      this.base.height !== this.canvas.height
    ) {
      this.base = createBitmapCanvas(this.canvas.width, this.canvas.height);
    }
    const bctx = get2d(this.base);
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    bctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const projection = buildProjection(cx, cy, radius, rot);
    drawStaticLayers(bctx, projection, cx, cy, radius);
    this.baseKey = key;
  }

  private drawOverlay(
    ctx: Ctx2D,
    projection: ReturnType<typeof buildProjection>,
    cx: number,
    cy: number,
    radius: number,
    elapsed: number,
  ): void {
    const activeId = this.activeId;
    const viewCenter: [number, number] = [
      -this.currentRot[0],
      -this.currentRot[1],
    ];

    // 6. Lofted great-circle trade arcs + animated cargo pulses.
    const showExport = this.direction === 'export' || this.direction === 'both';
    const showImport = this.direction === 'import' || this.direction === 'both';

    this.rates.forEach((rate, index) => {
      const coord = HUB_COORDS[rate.id];
      if (!coord) return;
      const dest: [number, number] = [coord.lon, coord.lat];
      const isSelected = rate.id === activeId;

      const interp = geoInterpolate(INDIA_COORDS, dest);
      const totalDistRad = geoDistance(INDIA_COORDS, dest);
      const peakLift = radius * (0.06 + Math.min(0.24, totalDistRad * 0.095));

      const samples = 44;
      const points: Array<{ x: number; y: number; visible: boolean }> = [];

      for (let s = 0; s <= samples; s++) {
        const t = s / samples;
        const geoPt = interp(t);
        const ang = geoDistance(viewCenter, geoPt);
        const visible = ang < Math.PI * 0.54;
        const proj = projection(geoPt);

        if (proj) {
          const dx = proj[0] - cx;
          const dy = proj[1] - cy;
          const rLen = Math.hypot(dx, dy) || 1;
          const lift = Math.sin(t * Math.PI) * peakLift;
          points.push({
            x: proj[0] + (dx / rLen) * lift,
            y: proj[1] + (dy / rLen) * lift,
            visible,
          });
        } else {
          points.push({ x: 0, y: 0, visible: false });
        }
      }

      // Segmented great-circle arc.
      ctx.beginPath();
      let penDown = false;
      for (let s = 0; s < points.length; s++) {
        const pt = points[s];
        if (!pt.visible) {
          penDown = false;
          continue;
        }
        if (!penDown) {
          ctx.moveTo(pt.x, pt.y);
          penDown = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }

      if (isSelected) {
        ctx.strokeStyle = showExport
          ? 'rgba(255, 102, 36, 0.92)'
          : 'rgba(56, 189, 248, 0.92)';
        ctx.lineWidth = 2.1;
      } else {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 0.85;
      }
      ctx.stroke();

      // Glowing comet pulses travelling along the visible arc.
      const drawPulse = (progressT: number, color: string, rgb: string) => {
        const fIdx = progressT * samples;
        const i0 = Math.min(samples - 1, Math.max(0, Math.floor(fIdx)));
        const frac = fIdx - i0;
        const p0 = points[i0];
        const p1 = points[i0 + 1];
        if (!p0?.visible || !p1?.visible) return;

        const px = p0.x + (p1.x - p0.x) * frac;
        const py = p0.y + (p1.y - p0.y) * frac;

        const glow = ctx.createRadialGradient(
          px,
          py,
          0,
          px,
          py,
          isSelected ? 11 : 6,
        );
        glow.addColorStop(0, `rgba(${rgb}, 0.95)`);
        glow.addColorStop(0.5, `rgba(${rgb}, 0.25)`);
        glow.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, isSelected ? 11 : 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, isSelected ? 2.6 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      };

      if (showExport) {
        const tOut = (elapsed * 0.34 + index * 0.17) % 1;
        drawPulse(tOut, '#FFB088', '255, 79, 0');
      }
      if (showImport) {
        const tIn = 1 - ((elapsed * 0.29 + index * 0.23 + 0.5) % 1);
        drawPulse(tIn, '#BAE6FD', '56, 189, 248');
      }
    });

    // 7. Radar rings + node markers for the visible front hemisphere.
    this.rates.forEach((rate) => {
      const coord = HUB_COORDS[rate.id];
      if (!coord) return;
      const ptCoords: [number, number] = [coord.lon, coord.lat];
      if (geoDistance(viewCenter, ptCoords) > Math.PI * 0.49) return;
      const proj = projection(ptCoords);
      if (!proj) return;

      const isSelected = rate.id === activeId;

      if (isSelected) {
        const pulse = (elapsed * 0.85) % 1;
        ctx.beginPath();
        ctx.arc(proj[0], proj[1], 5 + pulse * 18, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 79, 0, ${(1 - pulse) * 0.75})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.fillStyle = '#FF4F00';
        ctx.beginPath();
        ctx.arc(proj[0], proj[1], 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        const label = `${rate.isoCode} · ${rate.hubCity.toUpperCase()}`;
        ctx.font = LABEL_FONT;
        const textW = ctx.measureText(label).width + 14;
        const boxX = proj[0] + 10;
        const boxY = proj[1] - 20;

        ctx.fillStyle = 'rgba(6, 7, 10, 0.9)';
        ctx.fillRect(boxX, boxY, textW, 18);
        ctx.strokeStyle = 'rgba(255, 79, 0, 0.85)';
        ctx.lineWidth = 1;
        ctx.strokeRect(boxX, boxY, textW, 18);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(label, boxX + 7, boxY + 12.5);
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.beginPath();
        ctx.arc(proj[0], proj[1], 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = LABEL_FONT;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.fillText(rate.isoCode, proj[0] + 6, proj[1] + 3);
      }
    });

    // 8. India origin beacon (DEL).
    if (geoDistance(viewCenter, INDIA_COORDS) < Math.PI * 0.5) {
      const indiaProj = projection(INDIA_COORDS);
      if (indiaProj) {
        const p1 = (elapsed * 0.65) % 1;
        ctx.beginPath();
        ctx.arc(indiaProj[0], indiaProj[1], 6 + p1 * 26, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 79, 0, ${(1 - p1) * 0.7})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.fillStyle = '#FF4F00';
        ctx.beginPath();
        ctx.arc(indiaProj[0], indiaProj[1], 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.font = LABEL_FONT;
        const tag = 'DEL · INDIA HUB';
        const tw = ctx.measureText(tag).width + 14;
        const bx = indiaProj[0] - tw / 2;
        const by = indiaProj[1] + 11;
        ctx.fillStyle = 'rgba(6, 7, 10, 0.92)';
        ctx.fillRect(bx, by, tw, 18);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, tw, 18);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(tag, bx + 7, by + 12.5);
      }
    }
  }
}

function buildProjection(
  cx: number,
  cy: number,
  radius: number,
  rot: [number, number],
) {
  return geoOrthographic()
    .scale(radius)
    .translate([cx, cy])
    .clipAngle(90)
    .rotate([rot[0], rot[1], 0]);
}

/** Ocean sphere, atmosphere, graticule, land, India and rim (rotation-dependent). */
function drawStaticLayers(
  ctx: Ctx2D,
  projection: ReturnType<typeof buildProjection>,
  cx: number,
  cy: number,
  radius: number,
): void {
  const geo = getGeo();
  const pathGen = geoPath(projection, ctx);

  // 1. Atmospheric outer rim halo (Fresnel scatter).
  const atmoGrad = ctx.createRadialGradient(
    cx,
    cy,
    radius * 0.88,
    cx,
    cy,
    radius * 1.24,
  );
  atmoGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
  atmoGrad.addColorStop(0.45, 'rgba(255, 79, 0, 0.05)');
  atmoGrad.addColorStop(1, 'rgba(6, 7, 10, 0)');
  ctx.fillStyle = atmoGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
  ctx.fill();

  // 2. 3D ocean sphere body shading.
  const sphereGrad = ctx.createRadialGradient(
    cx - radius * 0.22,
    cy - radius * 0.25,
    radius * 0.08,
    cx,
    cy,
    radius,
  );
  sphereGrad.addColorStop(0, '#0E1B2F');
  sphereGrad.addColorStop(0.65, '#070D19');
  sphereGrad.addColorStop(1, '#020408');
  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // 3. Subtle engineering graticule.
  ctx.beginPath();
  pathGen(geo.graticule);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // 4. High-resolution 50m landmasses.
  ctx.beginPath();
  pathGen(geo.countries);
  ctx.fillStyle = '#151B26';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 0.65;
  ctx.stroke();

  // 5. Highlighted India origin territory.
  if (geo.indiaFeature) {
    ctx.beginPath();
    pathGen(geo.indiaFeature);
    ctx.fillStyle = 'rgba(255, 79, 0, 0.38)';
    ctx.fill();
    ctx.strokeStyle = '#FF6B2B';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  // Sphere edge rim.
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.lineWidth = 1;
  ctx.stroke();
}
