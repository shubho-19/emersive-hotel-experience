/** True when the browser can create a WebGL context. */
export function hasWebgl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

/** Simple quality tier: lower pixel-ratio cap on small or low-core devices. */
export function maxPixelRatio(): number {
  const small = window.matchMedia('(max-width: 767px)').matches;
  const lowCore = (navigator.hardwareConcurrency ?? 8) <= 4;
  return small || lowCore ? 1.25 : 1.5;
}
