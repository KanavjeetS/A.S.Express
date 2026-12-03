import { geoInterpolate } from 'd3-geo';

/**
 * Lightweight, DOM-free globe definitions shared by the main thread and the
 * globe render worker. Kept free of the 50m world-atlas import so the main
 * bundle stays small.
 */

export type TradeDirection = 'export' | 'import' | 'both';

export interface HubCoordinate {
  lon: number;
  lat: number;
}

export interface GlobeRate {
  id: string;
  isoCode: string;
  hubCity: string;
}

export const INDIA_COORDS: [number, number] = [77.209, 28.6139];

export const HUB_COORDS: Record<string, HubCoordinate> = {
  uae: { lon: 55.2708, lat: 25.2048 },
  malaysia: { lon: 101.6869, lat: 3.139 },
  denmark: { lon: 12.5683, lat: 55.6761 },
  germany: { lon: 8.6821, lat: 50.1109 },
  'new-zealand': { lon: 174.7633, lat: -36.8485 },
  australia: { lon: 151.2093, lat: -33.8688 },
  uk: { lon: -0.1276, lat: 51.5072 },
  thailand: { lon: 100.5018, lat: 13.7563 },
  singapore: { lon: 103.8198, lat: 1.3521 },
  'hong-kong': { lon: 114.1694, lat: 22.3193 },
  usa: { lon: -74.006, lat: 40.7128 },
  canada: { lon: -79.3832, lat: 43.6532 },
};

export function getTargetRotationForCorridor(
  destCoords: [number, number],
): [number, number] {
  const interp = geoInterpolate(INDIA_COORDS, destCoords);
  const mid = interp(0.36);
  const clampedLat = Math.max(-36, Math.min(36, mid[1]));
  return [-mid[0], -clampedLat];
}

/** Messages the page sends to the globe renderer (main thread or worker). */
export type GlobeMessage =
  | { type: 'size'; width: number; height: number; dpr: number }
  | {
      type: 'config';
      direction: TradeDirection;
      activeId: string;
      rates: GlobeRate[];
    }
  | { type: 'scroll'; value: number }
  | { type: 'pointer'; phase: 'down' | 'move' | 'up'; x: number; y: number }
  | { type: 'visible'; visible: boolean };

/** One-time message the page sends to the worker together with the canvas. */
export interface GlobeWorkerInit {
  type: 'init';
  canvas: OffscreenCanvas;
  reduced: boolean;
}

/** Message the worker sends back to the page (HUD readout). */
export interface GlobeWorkerHud {
  type: 'hud';
  lon: number;
  lat: number;
}
