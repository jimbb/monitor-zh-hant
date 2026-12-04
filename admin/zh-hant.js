// Shows the monitor admin panel in Traditional Chinese (Hong Kong). nginx injects this, after opencc-js's cn2t.js,
// into the hub's HTML. The panel has no i18n, so this converts its DOM text as React renders it.
// Text the user types (input/textarea values) is never touched.
;(() => {
  const toHant = OpenCC.Converter({ from: "cn", to: "hk" })
  const HAN = /[㐀-鿿]/
  const ATTRS = ["placeholder", "title", "aria-label", "alt"]
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT"])

  const text = (n) => {
    if (!HAN.test(n.data) || SKIP.has(n.parentNode?.nodeName) || n.parentNode?.isContentEditable) return
    const t = toHant(n.data)
    if (t !== n.data) n.data = t
  }
  const attrs = (el) => {
    for (const a of ATTRS) {
      const v = el.getAttribute(a)
      if (v && HAN.test(v)) { const t = toHant(v); if (t !== v) el.setAttribute(a, t) }
    }
  }
  const walk = (root) => {
    if (root.nodeType === 3) return text(root)
    if (root.nodeType !== 1) return
    attrs(root)
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
    for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? text(n) : attrs(n)
  }

  document.documentElement.lang = "zh-HK"
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "characterData") text(r.target)
      else if (r.type === "attributes") attrs(r.target)
      else r.addedNodes.forEach(walk)
    }
  }).observe(document.documentElement, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS,
  })
  document.addEventListener("DOMContentLoaded", () => walk(document.documentElement))
})()
