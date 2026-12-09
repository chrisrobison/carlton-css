/*
 * Reads and writes the box-shadow "pixel art" frames in style.css.
 *
 * Each frame is a rule like
 *
 *   .dance-animation--dancer3:after { ...; box-shadow: 10px 10px #fff, 20px 10px #000, ...; }
 *
 * where every shadow is one 10px pixel, positioned on a 1-based 10px grid.
 * In memory a frame is a grid[y][x] of colour strings (0-based, 'transparent' = empty).
 *
 * Works in the browser (window.ShadowCss) and in Node (module.exports).
 */
(function (root) {
    'use strict';

    const W = 40;              // pixels across
    const H = 55;              // pixels down
    const UNIT = 10;           // css px per art pixel
    const TRANSPARENT = 'transparent';

    // `.dance-animation--dancer3:after { ... }`  ->  [1] = frame number, [2] = body
    const BLOCK_RE = /\.dance-animation--dancer(\d+):after\s*\{([^}]*)\}/g;
    const DECL_RE = /box-shadow:\s*[^;]*(?:;|$)/;   // last declaration may omit the ';'
    // one shadow: "<x>px <y>px <colour>"  (colour: hex, rgb[a](), or a keyword)
    const SHADOW_RE = /(-?\d+)px\s+(-?\d+)px\s+(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|[a-zA-Z]+)/g;

    function emptyFrame() {
        return Array.from({ length: H }, () => new Array(W).fill(TRANSPARENT));
    }

    function cloneFrame(grid) {
        return grid.map(row => row.slice());
    }

    function normalizeColor(c) {
        c = c.toLowerCase();
        return (c === 'transparent' || c === 'none') ? TRANSPARENT : c;
    }

    // "10px 10px #fff, 20px 10px #000" -> grid
    function parseShadow(value) {
        const grid = emptyFrame();
        let m;
        SHADOW_RE.lastIndex = 0;
        while ((m = SHADOW_RE.exec(value))) {
            const x = parseInt(m[1], 10) / UNIT - 1;
            const y = parseInt(m[2], 10) / UNIT - 1;
            if (Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < W && y >= 0 && y < H) {
                grid[y][x] = normalizeColor(m[3]);
            }
        }
        return grid;
    }

    // Whole stylesheet -> { numbers: [1, 2, ...], frames: [grid, grid, ...] } sorted by frame number.
    function parseCss(css) {
        const byNumber = new Map();
        let m;
        BLOCK_RE.lastIndex = 0;
        while ((m = BLOCK_RE.exec(css))) {
            const decl = m[2].match(/box-shadow:\s*([^;]*)/);
            byNumber.set(parseInt(m[1], 10), decl ? parseShadow(decl[1]) : emptyFrame());
        }
        const numbers = [...byNumber.keys()].sort((a, b) => a - b);
        return { numbers, frames: numbers.map(n => byNumber.get(n)) };
    }

    // grid -> "box-shadow: ...;" listing only the visible pixels, one pixel row per line.
    function generateShadow(grid) {
        const rows = [];
        for (let y = 0; y < H; y++) {
            const parts = [];
            for (let x = 0; x < W; x++) {
                const c = grid[y][x];
                if (c && c !== TRANSPARENT) parts.push(`${(x + 1) * UNIT}px ${(y + 1) * UNIT}px ${c}`);
            }
            if (parts.length) rows.push('    ' + parts.join(', '));
        }
        return rows.length ? `box-shadow:\n${rows.join(',\n')};` : 'box-shadow: none;';
    }

    // Swap the box-shadow of every frame rule in `css`, leaving everything else untouched.
    function replaceFrames(css, numbers, frames) {
        return css.replace(BLOCK_RE, (whole, num, body) => {
            const i = numbers.indexOf(parseInt(num, 10));
            if (i < 0) return whole;
            const decl = generateShadow(frames[i]);
            const newBody = DECL_RE.test(body)
                ? body.replace(DECL_RE, () => decl)
                : body.replace(/\s*$/, '') + `\n  ${decl}\n`;
            return whole.replace(body, () => newBody);
        });
    }

    const api = { W, H, UNIT, TRANSPARENT, emptyFrame, cloneFrame, parseShadow, parseCss, generateShadow, replaceFrames };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.ShadowCss = api;
})(typeof window !== 'undefined' ? window : globalThis);
