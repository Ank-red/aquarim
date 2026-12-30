export const DIALOG_MOBILE_BREAKPOINT_PX = 760;
export function supportsNativeDialogClosedBy() {
  return (
    typeof HTMLDialogElement !== "undefined" &&
    "closedBy" in HTMLDialogElement.prototype
  );
}
export function resolveDialogClosedBy(dismissible) {
  return dismissible ? "any" : "none";
}
export function isPointerOutsideDialogRect(clientX, clientY, rect) {
  if (rect.width <= 0 || rect.height <= 0) {
    return false;
  }
  return (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  );
}
