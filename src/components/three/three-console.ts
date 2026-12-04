import { setConsoleFunction } from "three";

/**
 * @react-three/fiber 9.8 (latest) still creates a THREE.Clock internally, which
 * three r183+ flags as deprecated on every canvas mount. That warning is not
 * actionable from app code, so drop just that one message; everything else
 * from three.js is passed through unchanged.
 */
setConsoleFunction((type: "log" | "warn" | "error", message: string, ...params: unknown[]) => {
  if (typeof message === "string" && message.startsWith("THREE.Clock: This module has been deprecated")) return;
  console[type](message, ...params);
});
