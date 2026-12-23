# griffinansel.com

Personal site for Griffin Ansel, served by GitHub Pages at [griffinansel.com](https://griffinansel.com). Plain HTML/CSS/JS, with no build step and no dependencies.

## Layout

| Path | What |
| --- | --- |
| `index.html` | The page: hero, links, terminal markup, SEO/OG/JSON-LD metadata |
| `css/style.css` | All styles. Colors are CSS variables at the top (`--accent`, `--particle`, ...) |
| `js/particles.js` | Interactive canvas background (cursor repel, click bursts, themes) |
| `js/terminal.js` | Hidden terminal. Edit the `CONTENT` object at the top to change what it says |
| `js/main.js` | Boots everything, plus the typewriter tagline (`phrases`) |
| `404.html` | Custom not-found page |
| `assets/` | Favicons, headshot, `og-image.png` (1200×630 link preview) |
| `GriffinAnselResume.pdf` | Resume. Replace the file to update it; keep the name |

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Easter eggs

- Click "Open terminal" (or press <kbd>T</kbd> / <kbd>`</kbd>) to open a terminal. Try `help`, `whoami`, `cat about.txt`, `theme matrix`, `party`, `sudo hire-me`.
- Click or tap the background for a burst.
- Open the dev console.

All motion is off when the OS has "reduce motion" enabled.
