# monitor-zh-hant

Traditional Chinese (Hong Kong) for the [monitor](https://github.com/monitor-probe/monitor) server probe.

- **Theme**: each release here is the latest release of
  [Glyphscape (inkpond)](https://github.com/Ethan2258/monitor-theme-Glyphscape), with every string converted by
  [OpenCC](https://github.com/nk2028/opencc-js) (`cn` → `hk`). Install it in the hub's 主題 page with
  `https://github.com/jimbb/monitor-zh-hant`; the hub's one-click update follows this repo.
  `sync.sh` (run daily) republishes a new upstream release.
- **Admin panel**: `admin/zh-hant.js` converts the panel's text in the browser. Serve it with
  `opencc-js/dist/umd/cn2t.js` from the reverse proxy and inject both into the hub's HTML (nginx `sub_filter`).

The theme is by Glyphscape contributors under the MIT licence (`LICENSE.upstream-glyphscape`). The scripts here are MIT.
