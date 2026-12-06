import { createFoil } from "./foil";

export type Camera = [number, number, number, number];
type Frame = { pose: Camera; size: number };
let surface: OffscreenCanvas;
let foil: ReturnType<typeof createFoil> = null;

function initialize() {
  foil = createFoil(surface);
  self.postMessage(foil ? "ready" : "unavailable");
}

self.onmessage = ({ data }: MessageEvent<{ surface: OffscreenCanvas } | Frame>) => {
  if ("surface" in data) {
    surface = data.surface;
    surface.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      foil = null;
      self.postMessage("lost");
    });
    surface.addEventListener("webglcontextrestored", initialize);
    initialize();
    return;
  }
  if (!foil) return;
  if (surface.width !== data.size) surface.width = surface.height = data.size;
  foil.draw(...data.pose);
  self.postMessage("painted");
};
