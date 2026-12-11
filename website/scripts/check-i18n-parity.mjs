// Guards against EN/VN translation drift: every key in one locale must exist
// in the other. Run with `yarn i18n:check` (also runnable in CI).
//
// Plural keys are normalized: i18next plural variants (foo_one, foo_other, …)
// collapse to their base ("foo") before comparison, since Vietnamese has no
// plural forms and legitimately omits the _one variant.
import en from "../src/i18n/locales/en.json" with { type: "json" };
import vi from "../src/i18n/locales/vi.json" with { type: "json" };

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;

/** Flatten a nested object into a Set of dot-paths, with plural keys normalized. */
function keyPaths(obj, prefix = "", out = new Set()) {
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keyPaths(v, path, out);
    } else {
      out.add(path.replace(PLURAL_SUFFIX, ""));
    }
  }
  return out;
}

const enKeys = keyPaths(en);
const viKeys = keyPaths(vi);

const missingInVi = [...enKeys].filter((k) => !viKeys.has(k)).sort();
const missingInEn = [...viKeys].filter((k) => !enKeys.has(k)).sort();

if (missingInVi.length || missingInEn.length) {
  if (missingInVi.length) {
    console.error(`\n❌ Missing in vi.json (${missingInVi.length}):`);
    missingInVi.forEach((k) => console.error(`   - ${k}`));
  }
  if (missingInEn.length) {
    console.error(`\n❌ Missing in en.json (${missingInEn.length}):`);
    missingInEn.forEach((k) => console.error(`   - ${k}`));
  }
  process.exit(1);
}

console.log(`✅ i18n parity OK — ${enKeys.size} keys in sync across en/vi.`);
