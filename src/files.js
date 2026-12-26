// Single-file HTML provides Blob URLs. Vite and Electron use the regular asset tree.
export const asset = (path) => globalThis.brokenHomeFiles?.[path] || path
