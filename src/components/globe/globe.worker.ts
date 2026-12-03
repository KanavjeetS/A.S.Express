import { GlobeRenderer } from './globeRenderer';
import type { GlobeMessage, GlobeWorkerInit } from './globeCore';

/**
 * Web Worker entry: owns the globe canvas (transferred as an OffscreenCanvas)
 * so all globe drawing happens off the main thread. The page keeps scrolling
 * smoothly while the globe renders here.
 */

type Inbound = GlobeMessage | GlobeWorkerInit;

// Minimal worker-scope typing (avoids pulling the webworker lib into a
// project that already uses the DOM lib).
const scope = self as unknown as {
  postMessage(message: unknown): void;
  onmessage: ((event: MessageEvent<Inbound>) => void) | null;
};
let renderer: GlobeRenderer | null = null;

scope.onmessage = (event: MessageEvent<Inbound>) => {
  const msg = event.data;

  if (msg.type === 'init') {
    renderer?.destroy();
    renderer = new GlobeRenderer({
      canvas: msg.canvas,
      reducedMotion: msg.reduced,
      onHud: (lon, lat) => {
        scope.postMessage({ type: 'hud', lon, lat });
      },
    });
    return;
  }

  renderer?.handle(msg);
};
