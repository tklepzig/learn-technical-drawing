# Learn technical drawing

A small static site for learning technical drawing of real objects on paper:

- **Guide** (`site/index.html`): routine, seeing parts, views, line types, sections, measuring, dimensioning.
- **Practice** (`site/practice.html`): 17 exercises in five levels, with timer, solutions and progress saved in the browser.
- **Cheat sheet** (`site/cheatsheet.html`): one A4 page to print.

Plain HTML, CSS and JavaScript: no build step, no dependencies, no external requests.

## Run locally

Open `site/index.html` in a browser, or serve the folder:

```sh
python3 -m http.server -d site
```

## Publishing

`.github/workflows/pages.yml` deploys `site/` to GitHub Pages on every push to `main`.
