# federicoperlino.github.io

Source of my personal website, <https://federicoperlino.github.io>. It is a static site, with no build step and no dependencies to install: GitHub Pages serves these files as they are.

## Editing

| What | Where |
|---|---|
| News, papers, teaching, talks, awards, poems | `content.js` |
| Biography and the text of each page | the `.html` files |
| CV | add `cv.pdf` here and set `"cv": "cv.pdf"` in `content.js` |
| Colours, type and layout | `assets/site.css` |

To see the site locally, run `python3 -m http.server` in this folder and open <http://localhost:8000>.

Links to scripts and styles end in `?v=…`, so that browsers do not keep an old copy. After editing `content.js` or a file in `assets/`, change that value in the `.html` files.

## Files

- `assets/site.js` fills the pages from `content.js` and moves between them.
- `assets/deepgp.js` draws the page icons and the Gaussian process in the header.
- `assets/jove.js` draws the figures of Galileo's moons from `assets/jove-data.js`, the output of the model in [galileo-moons](https://github.com/federicoperlino/galileo-moons).
- `assets/theme.js` switches between the light and the dark version.

## Credits

- Typefaces: Newsreader and Instrument Sans, SIL Open Font License (`assets/fonts`).
- Equations: [KaTeX](https://katex.org), MIT licence (`assets/katex/LICENSE`).
- GitHub and LinkedIn icons: [Tabler Icons](https://tabler.io/icons), MIT licence.
- Galileo's sketches: digitised by A. Longhin, [arXiv:2503.12543](https://arxiv.org/abs/2503.12543), CC BY 4.0.

The texts, the poems and the photographs are mine, and are not to be reused without permission.
