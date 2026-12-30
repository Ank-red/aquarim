export function isImeComposing(event) {
  return Boolean(event.isComposing) || event.keyCode === 229;
}
export function isEditableTarget(target) {
  if (!target || typeof target !== "object") {
    return false;
  }
  const el = target;
  if (el.isContentEditable === true) {
    return true;
  }
  const tag = typeof el.tagName === "string" ? el.tagName.toUpperCase() : "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    return true;
  }
  if (typeof el.closest === "function") {
    return Boolean(
      el.closest('input, textarea, select, [contenteditable="true"]'),
    );
  }
  return false;
}
