# ✦ Jar of Light

A small, zero-dependency New Year memory jar gift-maker built with plain HTML, CSS, and JavaScript. Fill a glowing glass jar with captioned memories and optional photos or GIFs, then share a portable link that opens a read-only jar, slideshow, and personalized New Year greeting.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

## Features

- **Glass-jar view** — layered mason-jar design with a brass lid, fixed rim, ambient fireflies, and an inner glow meter that brightens as your jar fills up (reaches 100% glow at 12 memories)
- **Creator mode** — add captions (up to 140 characters) with a live counter, pick a color-coded category (`Moment`, `Win`, `Person`, `Place`, `Lesson`, `Funny`), upload JPEG/PNG/WebP/GIF files (no fixed 96 KB cap — large static photos auto-optimize while GIFs keep full animation), or open the built-in **GIF** browser to paste a direct GIF URL or search GIPHY directly
- **Organize & revisit** — filter memories by category or `★ Best`, mark a favorite memory for the New Year reveal, or click **Surprise me** to open a random memory
- **New Year countdown** — live segmented countdown tiles (`d / h / m / s`) to the upcoming year
- **Slideshow preview & gift mode** — preview the full-screen slideshow (with progress bar and arrow-key navigation) from creator mode, or send a gift link that opens a read-only jar ending with a personalized New Year greeting and confetti
- **Backup & feedback** — export/import jars as JSON backups, customize the recipient name, and receive non-blocking toast notifications
- **Zero dependencies** — no build step, framework, or backend required

## Run locally

Clone the repository and open `index.html` in your browser:

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
```

- **Windows:** double-click `index.html` or run `start index.html`
- **macOS:** `open index.html`
- **Linux:** `xdg-open index.html`

## Deploy on GitHub Pages

1. Push this repository to GitHub (on the `main` branch).
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Open the published `https://<your-username>.github.io/<repo-name>/` URL to create and share gift links.

## Sharing & limits

> [!NOTE]
> Everything runs entirely in the browser with no backend or database. Creator jars are saved in `localStorage`, and gift links encode all jar data in the URL hash (`#gift=...`) — anyone with the link can view its memories.

- `file://` links only work on your own computer; host the files online before clicking **Make gift link**.
- Captions are capped at **140 characters**.
- Gift links are generated directly on the page inside a modal with **Copy link**, **Open gift ↗**, and **Share** buttons, and are automatically compressed (`deflate-raw`) when supported by the browser (backward compatible with older links).
- There is no fixed upload or URL-length cap in the app. Large static photos (JPEG/PNG/WebP) are automatically resized/optimized; GIFs are kept untouched for animation. Very large links may still be shortened by some chat apps (WhatsApp/SMS) or hit browser `localStorage` limits (~5 MB), so linked `https://` GIFs are great for keeping share links compact.
- Optional GIPHY search uses your own free [GIPHY API key](https://developers.giphy.com/), stored only in your browser's `localStorage`.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Enter` | Add the current memory (when focused on the caption input) |
| `ArrowLeft` / `ArrowRight` | Navigate previous / next memory in the slideshow |
| `Esc` | Close the open memory modal, slideshow, or New Year banner |

## Project structure

```text
.
├── index.html   # Page markup, jar layers, modals, and slideshow layout
├── style.css    # Styling, glass-jar design, fireflies, and responsive rules
├── app.js       # Storage, filtering, media previews, countdown, slideshow, gift links, confetti
├── .gitignore   # Excludes local editor settings and exported backup JSONs
└── README.md    # Project documentation
```
