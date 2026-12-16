// Merge src/i18n/pending/<name>.<lang>.json into src/i18n/locales/<lang>.json, then delete the pending files.
// Used when helper agents add text keys in parallel (they must not edit the locale files at the same time).
import { readFileSync, writeFileSync, readdirSync, rmSync } from "node:fs"
import { join } from "node:path"

const root = new URL("../src/i18n/", import.meta.url).pathname
const pendingDir = join(root, "pending")

const merge = (target, source, path = "") => {
  for (const [k, v] of Object.entries(source)) {
    const p = path ? `${path}.${k}` : k
    if (v && typeof v === "object" && !Array.isArray(v)) {
      if (typeof target[k] === "string") throw new Error(`Key ${p} is a string in the locale file, an object in pending`)
      target[k] ??= {}
      merge(target[k], v, p)
    } else {
      if (typeof target[k] === "string" && target[k] !== v) console.warn(`overwrite ${p}`)
      target[k] = v
    }
  }
}

for (const file of readdirSync(pendingDir).filter((f) => f.endsWith(".json"))) {
  const lang = file.split(".").at(-2)
  const localePath = join(root, "locales", `${lang}.json`)
  const locale = JSON.parse(readFileSync(localePath, "utf8"))
  merge(locale, JSON.parse(readFileSync(join(pendingDir, file), "utf8")))
  writeFileSync(localePath, JSON.stringify(locale, null, 2) + "\n")
  rmSync(join(pendingDir, file))
  console.log(`merged ${file} → locales/${lang}.json`)
}
