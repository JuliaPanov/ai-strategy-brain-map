# AI Strategy — Project Brain Map

An interactive mind map of the **AI Strategy** research project: the shift from
market neutrality to strategic intervention across the full AI value chain, with
a focus on Israel's national advantage and risks.

Click any node to open a deep-dive panel with its objective, context, risks, and
a live reference library sourced from Google Drive.

**Live site:** `https://<your-username>.github.io/<repo-name>/`

---

## Repository layout

| File | Role |
|------|------|
| `index.html` | Entry point — page scaffold (top bar, canvas, panels). |
| `styles.css` | All styling, including the three Tweak "moods". |
| `data.js` | The brain-map content model — node hierarchy, objectives, risks, curated academic references. |
| `references.json` | **The reference database.** Drive-sourced documents keyed by node ID, plus sync metadata. |
| `drive_refs.js` | Thin loader — fetches `references.json` and exposes it to the app. |
| `app.js` | The map engine — D3 layout, zoom/pan, expand/collapse, detail panel, sync indicator. |
| `tweaks.js` | The Tweaks panel — Mood / Layout / Node-style controls. |
| `.nojekyll` | Tells GitHub Pages to serve files as-is (no Jekyll processing). |

The map loads `references.json` over `fetch()`, so the site must be served over
HTTP(S) — GitHub Pages does this automatically. (Opening `index.html` directly
from disk via `file://` will block the fetch; use a local server if testing
locally: `python3 -m http.server`.)

---

## The reference database — `references.json`

This is the single source of truth for every Drive document on the map.

```jsonc
{
  "meta": {
    "lastSyncedAt": "2026-05-27T10:58:00Z",
    "intervalDays": 3,
    "scheduleAnchor": "2026-05-30T22:00:00+03:00",
    "folderUrl": "https://drive.google.com/drive/folders/…",
    "totalFiles": 65,
    "totalNodes": 8
  },
  "nodes": {
    "t1": [
      {
        "id": "<drive-file-id>",
        "title": "The Textbook Case for Industrial Policy",
        "mime": "pdf",                // pdf | document | spreadsheet | presentation | html
        "modified": "2026-05-18",
        "url": "https://drive.google.com/file/d/<id>/view"
      }
    ]
  }
}
```

`nodes` is keyed by the node IDs defined in `data.js` (e.g. `root`, `t1`,
`t3-1a`, `t3-1g`, `t4-2`). Add, remove, or re-map a document by editing its
array — no code changes required. After editing, bump `meta.lastSyncedAt` and
`meta.totalFiles` so the in-app "Last synced" badge stays accurate.

> **Access note:** the reference cards link to `drive.google.com` URLs. Viewers
> can only open a document if they have permission on that file in the shared
> Drive folder. The map itself is fully public.

---

## Keeping references up to date

The page does not poll Drive on its own (a static site can't). The refresh is a
scheduled, human-in-the-loop workflow:

1. A recurring Google Calendar reminder fires **every 3 days at 22:00
   Asia/Jerusalem**.
2. The shared Drive folder is re-scanned and `references.json` is regenerated.
3. Commit the updated `references.json` to this repo — GitHub Pages redeploys
   within a minute.

The in-app sync pill (top-right) shows when the snapshot was last refreshed and
turns amber when it is overdue.

---

## Publishing on GitHub Pages

1. Create a **public** repository and upload the contents of this folder.
2. **Settings → Pages → Source: Deploy from a branch → `main` / `root` → Save.**
3. Wait ~1 minute; your live URL appears at the top of the Pages settings.

## Local preview

```bash
cd <this-folder>
python3 -m http.server 8000
# open http://localhost:8000
```
