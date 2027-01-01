const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "hidden",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);
function isTextEditableElement(candidate) {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  const el = candidate;
  if (
    el.disabled === true ||
    (typeof el.getAttribute === "function" &&
      el.getAttribute("disabled") !== null)
  ) {
    return false;
  }
  if (el.isContentEditable === true) {
    return true;
  }
  if (typeof el.getAttribute === "function") {
    const ce = el.getAttribute("contenteditable");
    if (ce !== null && ce.toLowerCase() !== "false") {
      return true;
    }
  }
  const tag = typeof el.tagName === "string" ? el.tagName.toUpperCase() : "";
  if (tag === "TEXTAREA" || tag === "SELECT") {
    return true;
  }
  if (tag === "INPUT") {
    const inputType =
      typeof el.type === "string" ? el.type.trim().toLowerCase() : "text";
    return !NON_TEXT_INPUT_TYPES.has(inputType);
  }
  return false;
}
export function isImeComposing(event) {
  return Boolean(event.isComposing) || event.keyCode === 229;
}
export function isEditableTarget(target) {
  if (isTextEditableElement(target)) {
    return true;
  }
  if (!target || typeof target !== "object") {
    return false;
  }
  const el = target;
  if (typeof el.closest === "function") {
    const ancestor = el.closest(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
    );
    return isTextEditableElement(ancestor);
  }
  return false;
}
export function matchesFileAccept(file, accept) {
  const raw = accept?.trim();
  if (!raw) {
    return true;
  }
  const tokens = raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0);
  if (tokens.length === 0) {
    return true;
  }
  const lowerName = file.name.toLowerCase();
  const baseMime = ((file.type ?? "").split(";")[0] ?? "").trim().toLowerCase();
  return tokens.some((token) => {
    if (token === "*/*") {
      return true;
    }
    if (token.startsWith(".")) {
      return token.length > 1 && lowerName.endsWith(token);
    }
    if (token.endsWith("/*")) {
      const prefix = token.slice(0, -1);
      return prefix.length > 1 && baseMime.startsWith(prefix);
    }
    return baseMime.length > 0 && baseMime === token;
  });
}
