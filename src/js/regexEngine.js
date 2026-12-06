export const REGEX_PRESETS = [
  {
    name: "Email Address",
    pattern: "([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})",
    flags: "g",
    sample: "Contact us at elif@pulseapi.dev or support@company.com.tr for details."
  },
  {
    name: "Semantic Version",
    pattern: "v?(\\d+)\\.(\\d+)\\.(\\d+)(?:-([0-9A-Za-z-]+))?",
    flags: "g",
    sample: "Released v1.4.2 and v2.0.0-beta1 (deprecated 0.9.8)."
  },
  {
    name: "ISO 8601 Date",
    pattern: "(\\d{4})-(\\d{2})-(\\d{2})",
    flags: "g",
    sample: "Sprint started 2026-11-20 and ends on 2026-12-06."
  },
  {
    name: "URLs (HTTPS)",
    pattern: "https:\\/\\/([\\w.-]+)(\\/[^\\s]*)?",
    flags: "gi",
    sample: "Docs: https://developer.mozilla.org/en-US/docs/Web and https://github.com/octocat"
  }
];

export function evaluateRegex(pattern, flags = "g", text = "") {
  if (!pattern) {
    return { valid: true, error: null, matches: [] };
  }

  let regex;
  try {
    regex = new RegExp(pattern, flags);
  } catch (err) {
    return { valid: false, error: err.message, matches: [] };
  }

  const matches = [];
  if (flags.includes("g")) {
    let m;
    let guard = 0;
    while ((m = regex.exec(text)) !== null && guard < 500) {
      guard++;
      matches.push({
        fullMatch: m[0],
        index: m.index,
        endIndex: m.index + m[0].length,
        groups: m.slice(1)
      });
      if (m[0].length === 0) regex.lastIndex++;
    }
  } else {
    const m = regex.exec(text);
    if (m) {
      matches.push({
        fullMatch: m[0],
        index: m.index,
        endIndex: m.index + m[0].length,
        groups: m.slice(1)
      });
    }
  }

  return { valid: true, error: null, matches };
}
