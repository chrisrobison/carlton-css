# carlton-css
The Carlton Dance made using pure CSS magic

Open `index.html` to watch it. Each of the 11 frames is a 40×55 grid of `box-shadow`s in `style.css`.

## Frame editor (`edit.html`)
Serve this folder over HTTP (e.g. `python3 -m http.server`) and open `edit.html`. It loads `style.css`, lets you paint each frame, and previews the animation.

- **Paint**: left-click/drag; right-click always erases. `[` / `]` change brush size.
- **Frames**: click a thumbnail, or use ← / →. Space plays and pauses.
- **Save** (disk icon) downloads an updated `style.css`; replace the one in this folder with it. Only the frame `box-shadow`s are rewritten, and transparent pixels are left out, which keeps the file small.
- **Open** (folder icon) loads a different CSS file in the same format.

`shadow-css.js` holds the parse/generate code, so it can also be used from Node.

## Other files
`altedit.html` (with `edit.css`, `img.json`, `images.json`, `x.php`) is an earlier, separate pixel-art drawing tool.
