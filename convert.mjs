// Converts an unpacked monitor theme (dist/ + theme.json) from Simplified to Traditional Chinese (Hong Kong) in place.
// Usage: node convert.mjs <dir> <repo-url>
import { readdirSync, readFileSync, writeFileSync, lstatSync } from "node:fs"
import { join, extname } from "node:path"
import * as OpenCC from "opencc-js"

const [dir, repo] = process.argv.slice(2)
if (!dir || !repo) throw new Error("usage: node convert.mjs <dir> <repo-url>")
const toHant = OpenCC.Converter({ from: "cn", to: "hk" })
const TEXT = new Set([".js", ".mjs", ".css", ".html", ".json", ".svg", ".txt", ".md", ".webmanifest"])

let changed = 0
function walk(path) {
  for (const name of readdirSync(path)) {
    const file = join(path, name)
    const st = lstatSync(file)   // the tarball is third-party: never follow a symlink out of it
    if (st.isDirectory()) { walk(file); continue }
    if (!st.isFile() || !TEXT.has(extname(name))) continue
    const before = readFileSync(file, "utf8")
    const after = toHant(before).replaceAll('lang="zh-CN"', 'lang="zh-HK"')
    if (after !== before) { writeFileSync(file, after); changed++ }
  }
}
walk(dir)

// The hub's one-click update follows theme.json's url, so point it at this repo.
const themeFile = join(dir, "theme.json")
if (!lstatSync(themeFile).isFile()) throw new Error("theme.json is not a regular file")
const theme = JSON.parse(readFileSync(themeFile, "utf8"))
theme.url = repo
if (!theme.name.includes("繁")) theme.name += "（繁體）"
writeFileSync(themeFile, JSON.stringify(theme, null, 2) + "\n")
console.log(`converted ${changed} files; ${theme.short} ${theme.version} -> ${repo}`)
