export const DEFAULT_SEED_COLOR = "#006494";
const MAX_SAFE_CSS_COLOR_LENGTH = 128;
const SAFE_CSS_COLOR_CHARS_RE = /^[#a-zA-Z0-9 .,()%+\-/*_-]+$/;
const SAFE_HEX_COLOR_RE =
  /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const FORBIDDEN_CSS_COLOR_FN_RE =
  /(?:^|[^a-zA-Z0-9_-])(?:url|(?:-webkit-)?image-set|expression|src|attr)\s*\(/i;
function hasBalancedParentheses(text) {
  let depth = 0;
  for (const ch of text) {
    if (ch === "(") {
      depth += 1;
    } else if (ch === ")") {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}
export function sanitizeCssColor(rawColor) {
  if (typeof rawColor !== "string") return;
  const trimmed = rawColor.trim();
  if (
    !trimmed ||
    trimmed.length > MAX_SAFE_CSS_COLOR_LENGTH ||
    !SAFE_CSS_COLOR_CHARS_RE.test(trimmed) ||
    !/[a-zA-Z0-9]/.test(trimmed) ||
    trimmed.includes("/*") ||
    trimmed.includes("*/") ||
    trimmed.includes("//") ||
    FORBIDDEN_CSS_COLOR_FN_RE.test(trimmed)
  ) {
    return;
  }
  if (trimmed.startsWith("#")) {
    return SAFE_HEX_COLOR_RE.test(trimmed) ? trimmed : undefined;
  }
  return hasBalancedParentheses(trimmed) ? trimmed : undefined;
}
export function normalizeHexColor(input, fallback = DEFAULT_SEED_COLOR) {
  const trimmed = (input ?? "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1] ?? "0";
    const g = trimmed[2] ?? "0";
    const b = trimmed[3] ?? "0";
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return /^#[0-9a-fA-F]{6}$/.test(fallback)
    ? fallback.toLowerCase()
    : DEFAULT_SEED_COLOR;
}
function srgbByteToLinear(channelByte) {
  const s = channelByte / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
function linearToSrgbByte(linear) {
  const clamped = Math.min(1, Math.max(0, linear));
  const s =
    clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return Math.min(255, Math.max(0, Math.round(s * 255)));
}
function hexToLinearRgb(hex) {
  const clean = normalizeHexColor(hex).slice(1);
  return {
    r: srgbByteToLinear(Number.parseInt(clean.slice(0, 2), 16)),
    g: srgbByteToLinear(Number.parseInt(clean.slice(2, 4), 16)),
    b: srgbByteToLinear(Number.parseInt(clean.slice(4, 6), 16)),
  };
}
function linearRgbToHex(rgb) {
  const r = linearToSrgbByte(rgb.r).toString(16).padStart(2, "0");
  const g = linearToSrgbByte(rgb.g).toString(16).padStart(2, "0");
  const b = linearToSrgbByte(rgb.b).toString(16).padStart(2, "0");
  return `#${r}${g}${b}`;
}
function linearRgbLuminance(rgb) {
  return 0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b;
}
function toneToLuminance(tone) {
  const t = Math.min(100, Math.max(0, tone));
  if (t <= 8) {
    return t / 903.2962962962963;
  }
  const f = (t + 16) / 116;
  return f * f * f;
}
export function wcagContrastRatio(hexA, hexB) {
  const lumA = linearRgbLuminance(hexToLinearRgb(hexA));
  const lumB = linearRgbLuminance(hexToLinearRgb(hexB));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}
function linearRgbToOklch(rgb) {
  const lmsL = Math.cbrt(
    0.4122214708 * rgb.r + 0.5363325363 * rgb.g + 0.0514459929 * rgb.b,
  );
  const lmsM = Math.cbrt(
    0.2119034982 * rgb.r + 0.6806995451 * rgb.g + 0.1073969566 * rgb.b,
  );
  const lmsS = Math.cbrt(
    0.0883024619 * rgb.r + 0.2817188376 * rgb.g + 0.6299787005 * rgb.b,
  );
  const l = 0.2104542553 * lmsL + 0.793617785 * lmsM - 0.0040720468 * lmsS;
  const a = 1.9779984951 * lmsL - 2.428592205 * lmsM + 0.4505937099 * lmsS;
  const b = 0.0259040371 * lmsL + 0.7827717662 * lmsM - 0.808675766 * lmsS;
  const c = Math.hypot(a, b);
  const rawHue = (Math.atan2(b, a) * 180) / Math.PI;
  const h = ((rawHue % 360) + 360) % 360;
  return { l, c, h };
}
function oklchToLinearRgb(l, c, hueDeg) {
  const rad = (hueDeg * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);
  const lmsL = l + 0.3963377774 * a + 0.2158037573 * b;
  const lmsM = l - 0.1055613458 * a - 0.0638541728 * b;
  const lmsS = l - 0.0894841775 * a - 1.291485548 * b;
  const l3 = lmsL * lmsL * lmsL;
  const m3 = lmsM * lmsM * lmsM;
  const s3 = lmsS * lmsS * lmsS;
  return {
    r: 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    g: -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    b: -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  };
}
function isInSrgbGamut(rgb) {
  const eps = 0.0001;
  return (
    rgb.r >= -eps &&
    rgb.r <= 1 + eps &&
    rgb.g >= -eps &&
    rgb.g <= 1 + eps &&
    rgb.b >= -eps &&
    rgb.b <= 1 + eps
  );
}
function solveOklabLightnessForLuminance(chroma, hueDeg, targetY) {
  let low = 0;
  let high = 1;
  let mid = 0.5;
  for (let i = 0; i < 16; i += 1) {
    mid = (low + high) * 0.5;
    const rgb = oklchToLinearRgb(mid, chroma, hueDeg);
    if (linearRgbLuminance(rgb) < targetY) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return oklchToLinearRgb(mid, chroma, hueDeg);
}
export function toneToHex(hueDeg, targetChroma, tone) {
  const safeHue = Number.isFinite(hueDeg) ? ((hueDeg % 360) + 360) % 360 : 0;
  const safeChroma = Number.isFinite(targetChroma)
    ? Math.max(0, targetChroma)
    : 0;
  const safeTone = Number.isFinite(tone) ? tone : 50;
  const clampedTone = Math.min(100, Math.max(0, safeTone));
  if (clampedTone <= 0.01) return "#000000";
  if (clampedTone >= 99.99) return "#ffffff";
  const targetY = toneToLuminance(clampedTone);
  const direct = solveOklabLightnessForLuminance(safeChroma, safeHue, targetY);
  if (isInSrgbGamut(direct)) {
    return linearRgbToHex(direct);
  }
  let lowC = 0;
  let highC = safeChroma;
  let best = solveOklabLightnessForLuminance(0, safeHue, targetY);
  for (let i = 0; i < 16; i += 1) {
    const midC = (lowC + highC) * 0.5;
    const candidate = solveOklabLightnessForLuminance(midC, safeHue, targetY);
    if (isInSrgbGamut(candidate)) {
      best = candidate;
      lowC = midC;
    } else {
      highC = midC;
    }
  }
  return linearRgbToHex(best);
}
export function harmonizeHue(baseHueDeg, seedHueDeg) {
  const safeBase = Number.isFinite(baseHueDeg) ? baseHueDeg : 0;
  const safeSeed = Number.isFinite(seedHueDeg) ? seedHueDeg : safeBase;
  const rawDiff = ((((safeSeed - safeBase) % 360) + 540) % 360) - 180;
  const shift = Math.max(-15, Math.min(15, rawDiff * 0.35));
  return (((safeBase + shift) % 360) + 360) % 360;
}
function buildPaletteSpec(options) {
  const seed = hexToLinearRgb(options.seedColor);
  const seedOklch = linearRgbToOklch(seed);
  const primaryHue = seedOklch.h;
  const primaryChroma = Math.max(0.11, Math.min(0.24, seedOklch.c || 0.14));
  const secOklch = options.secondarySeedColor
    ? linearRgbToOklch(hexToLinearRgb(options.secondarySeedColor))
    : null;
  const terOklch = options.tertiarySeedColor
    ? linearRgbToOklch(hexToLinearRgb(options.tertiarySeedColor))
    : null;
  return {
    primaryHue,
    primaryChroma,
    secondaryHue: secOklch ? secOklch.h : primaryHue,
    secondaryChroma: secOklch
      ? Math.max(0.03, Math.min(0.12, secOklch.c))
      : Math.max(0.035, primaryChroma * 0.28),
    tertiaryHue: terOklch ? terOklch.h : (primaryHue + 60) % 360,
    tertiaryChroma: terOklch
      ? Math.max(0.06, Math.min(0.18, terOklch.c))
      : Math.max(0.08, primaryChroma * 0.65),
    neutralHue: primaryHue,
    neutralChroma: Math.min(0.012, primaryChroma * 0.08),
    neutralVariantChroma: Math.min(0.026, primaryChroma * 0.18),
    errorHue: harmonizeHue(27, primaryHue),
    successHue: harmonizeHue(146, primaryHue),
    warningHue: harmonizeHue(74, primaryHue),
    infoHue: harmonizeHue(238, primaryHue),
  };
}
function buildAccentFour(hue, chroma, mode, contrastOffset) {
  if (mode === "light") {
    const mainTone = Math.max(20, Math.min(42, 40 - contrastOffset * 10));
    const containerTone = Math.min(95, Math.max(86, 90 + contrastOffset * 3));
    return {
      main: toneToHex(hue, chroma, mainTone),
      onMain: toneToHex(hue, chroma * 0.2, 100),
      container: toneToHex(hue, chroma * 0.75, containerTone),
      onContainer: toneToHex(
        hue,
        chroma * 0.85,
        Math.max(5, 12 - contrastOffset * 5),
      ),
    };
  }
  const mainTone = Math.min(92, Math.max(76, 80 + contrastOffset * 8));
  const containerTone = Math.max(18, Math.min(34, 30 - contrastOffset * 6));
  return {
    main: toneToHex(hue, chroma * 0.88, mainTone),
    onMain: toneToHex(hue, chroma * 0.9, Math.max(8, 20 - contrastOffset * 8)),
    container: toneToHex(hue, chroma * 0.82, containerTone),
    onContainer: toneToHex(
      hue,
      chroma * 0.75,
      Math.min(97, 90 + contrastOffset * 5),
    ),
  };
}
function buildSingleModeRoles(spec, mode, contrastLevel) {
  const c = Number.isFinite(contrastLevel)
    ? Math.max(-1, Math.min(1, contrastLevel))
    : 0;
  const primary = buildAccentFour(spec.primaryHue, spec.primaryChroma, mode, c);
  const secondary = buildAccentFour(
    spec.secondaryHue,
    spec.secondaryChroma,
    mode,
    c,
  );
  const tertiary = buildAccentFour(
    spec.tertiaryHue,
    spec.tertiaryChroma,
    mode,
    c,
  );
  const error = buildAccentFour(spec.errorHue, 0.19, mode, c);
  const success = buildAccentFour(spec.successHue, 0.15, mode, c);
  const warning = buildAccentFour(spec.warningHue, 0.15, mode, c);
  const info = buildAccentFour(spec.infoHue, 0.15, mode, c);
  const nH = spec.neutralHue;
  const nC = spec.neutralChroma;
  const nvC = spec.neutralVariantChroma;
  if (mode === "light") {
    return {
      primary: primary.main,
      onPrimary: primary.onMain,
      primaryContainer: primary.container,
      onPrimaryContainer: primary.onContainer,
      secondary: secondary.main,
      onSecondary: secondary.onMain,
      secondaryContainer: secondary.container,
      onSecondaryContainer: secondary.onContainer,
      tertiary: tertiary.main,
      onTertiary: tertiary.onMain,
      tertiaryContainer: tertiary.container,
      onTertiaryContainer: tertiary.onContainer,
      error: error.main,
      onError: error.onMain,
      errorContainer: error.container,
      onErrorContainer: error.onContainer,
      success: success.main,
      onSuccess: success.onMain,
      successContainer: success.container,
      onSuccessContainer: success.onContainer,
      warning: warning.main,
      onWarning: warning.onMain,
      warningContainer: warning.container,
      onWarningContainer: warning.onContainer,
      info: info.main,
      onInfo: info.onMain,
      infoContainer: info.container,
      onInfoContainer: info.onContainer,
      background: toneToHex(nH, nC, 98),
      onBackground: toneToHex(nH, nC, 10),
      surface: toneToHex(nH, nC, 98),
      onSurface: toneToHex(nH, nC, 10),
      surfaceVariant: toneToHex(nH, nvC, 90),
      onSurfaceVariant: toneToHex(nH, nvC, Math.max(20, 30 - c * 8)),
      surfaceDim: toneToHex(nH, nC, 87),
      surfaceBright: toneToHex(nH, nC, 98),
      surfaceContainerLowest: "#ffffff",
      surfaceContainerLow: toneToHex(nH, nC, 96),
      surfaceContainer: toneToHex(nH, nC, 94),
      surfaceContainerHigh: toneToHex(nH, nC, 92),
      surfaceContainerHighest: toneToHex(nH, nC, 90),
      outline: toneToHex(nH, nvC, Math.max(35, 50 - c * 10)),
      outlineVariant: toneToHex(nH, nvC, Math.max(68, 80 - c * 8)),
      inverseSurface: toneToHex(nH, nC, 20),
      inverseOnSurface: toneToHex(nH, nC, 95),
      inversePrimary: toneToHex(spec.primaryHue, spec.primaryChroma * 0.85, 80),
      scrim: "#000000",
      shadow: "#000000",
    };
  }
  return {
    primary: primary.main,
    onPrimary: primary.onMain,
    primaryContainer: primary.container,
    onPrimaryContainer: primary.onContainer,
    secondary: secondary.main,
    onSecondary: secondary.onMain,
    secondaryContainer: secondary.container,
    onSecondaryContainer: secondary.onContainer,
    tertiary: tertiary.main,
    onTertiary: tertiary.onMain,
    tertiaryContainer: tertiary.container,
    onTertiaryContainer: tertiary.onContainer,
    error: error.main,
    onError: error.onMain,
    errorContainer: error.container,
    onErrorContainer: error.onContainer,
    success: success.main,
    onSuccess: success.onMain,
    successContainer: success.container,
    onSuccessContainer: success.onContainer,
    warning: warning.main,
    onWarning: warning.onMain,
    warningContainer: warning.container,
    onWarningContainer: warning.onContainer,
    info: info.main,
    onInfo: info.onMain,
    infoContainer: info.container,
    onInfoContainer: info.onContainer,
    background: toneToHex(nH, nC, 6),
    onBackground: toneToHex(nH, nC, 90),
    surface: toneToHex(nH, nC, 6),
    onSurface: toneToHex(nH, nC, 90),
    surfaceVariant: toneToHex(nH, nvC, 30),
    onSurfaceVariant: toneToHex(nH, nvC, Math.min(92, 80 + c * 8)),
    surfaceDim: toneToHex(nH, nC, 6),
    surfaceBright: toneToHex(nH, nC, 24),
    surfaceContainerLowest: toneToHex(nH, nC, 4),
    surfaceContainerLow: toneToHex(nH, nC, 10),
    surfaceContainer: toneToHex(nH, nC, 12),
    surfaceContainerHigh: toneToHex(nH, nC, 17),
    surfaceContainerHighest: toneToHex(nH, nC, 22),
    outline: toneToHex(nH, nvC, Math.min(75, 60 + c * 10)),
    outlineVariant: toneToHex(nH, nvC, Math.min(42, 30 + c * 8)),
    inverseSurface: toneToHex(nH, nC, 90),
    inverseOnSurface: toneToHex(nH, nC, 20),
    inversePrimary: toneToHex(spec.primaryHue, spec.primaryChroma, 40),
    scrim: "#000000",
    shadow: "#000000",
  };
}
export function generateM3ColorPair(input = DEFAULT_SEED_COLOR) {
  const options =
    typeof input === "string"
      ? { seedColor: normalizeHexColor(input) }
      : { ...input, seedColor: normalizeHexColor(input.seedColor) };
  const spec = buildPaletteSpec(options);
  const contrast = options.contrastLevel ?? 0;
  return {
    light: buildSingleModeRoles(spec, "light", contrast),
    dark: buildSingleModeRoles(spec, "dark", contrast),
  };
}
const ROLE_TO_CSS_VAR = [
  ["primary", "--primary"],
  ["onPrimary", "--on-primary"],
  ["primaryContainer", "--primary-container"],
  ["onPrimaryContainer", "--on-primary-container"],
  ["secondary", "--secondary"],
  ["onSecondary", "--on-secondary"],
  ["secondaryContainer", "--secondary-container"],
  ["onSecondaryContainer", "--on-secondary-container"],
  ["tertiary", "--tertiary"],
  ["onTertiary", "--on-tertiary"],
  ["tertiaryContainer", "--tertiary-container"],
  ["onTertiaryContainer", "--on-tertiary-container"],
  ["error", "--error"],
  ["onError", "--on-error"],
  ["errorContainer", "--error-container"],
  ["onErrorContainer", "--on-error-container"],
  ["success", "--success"],
  ["onSuccess", "--on-success"],
  ["successContainer", "--success-container"],
  ["onSuccessContainer", "--on-success-container"],
  ["warning", "--warning"],
  ["onWarning", "--on-warning"],
  ["warningContainer", "--warning-container"],
  ["onWarningContainer", "--on-warning-container"],
  ["info", "--info"],
  ["onInfo", "--on-info"],
  ["infoContainer", "--info-container"],
  ["onInfoContainer", "--on-info-container"],
  ["background", "--background"],
  ["onBackground", "--on-background"],
  ["surface", "--surface"],
  ["onSurface", "--on-surface"],
  ["surfaceVariant", "--surface-variant"],
  ["onSurfaceVariant", "--on-surface-variant"],
  ["surfaceDim", "--surface-dim"],
  ["surfaceBright", "--surface-bright"],
  ["surfaceContainerLowest", "--surface-container-lowest"],
  ["surfaceContainerLow", "--surface-container-low"],
  ["surfaceContainer", "--surface-container"],
  ["surfaceContainerHigh", "--surface-container-high"],
  ["surfaceContainerHighest", "--surface-container-highest"],
  ["outline", "--outline"],
  ["outlineVariant", "--outline-variant"],
  ["inverseSurface", "--inverse-surface"],
  ["inverseOnSurface", "--inverse-on-surface"],
  ["inversePrimary", "--inverse-primary"],
  ["scrim", "--scrim"],
  ["shadow", "--shadow"],
];
export function toCssTokenMap(pair) {
  const map = {};
  for (const [roleKey, cssVar] of ROLE_TO_CSS_VAR) {
    const lightVal = pair.light[roleKey];
    const darkVal = pair.dark[roleKey];
    map[cssVar] =
      lightVal === darkVal ? lightVal : `light-dark(${lightVal}, ${darkVal})`;
  }
  return map;
}
function sanitizeCssSelector(selector) {
  const trimmed = selector.trim();
  if (!trimmed || /[{}<>;@\\/\r\n]/.test(trimmed)) {
    return ":root";
  }
  return trimmed;
}
export function buildThemeStyleText(
  input = DEFAULT_SEED_COLOR,
  selector = ":root",
) {
  const safeSelector = sanitizeCssSelector(selector);
  const pair = generateM3ColorPair(input);
  const tokens = toCssTokenMap(pair);
  const declarations = Object.entries(tokens).map(
    ([name, value]) => `  ${name}: ${value};`,
  ).join(`
`);
  return `@layer tokens {
${safeSelector} {
${declarations}
}
}`;
}
