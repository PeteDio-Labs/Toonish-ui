# Tokens

The tokens are in `tokens/toonish.tokens.json`, in the W3C Design Tokens format. The build writes them to four files:

| File | Holds | Use it for |
|---|---|---|
| `tokens.css` | `--toon-*` CSS variables | Any stylesheet. `var(--toon-color-blue)`, `var(--toon-space-s4)`. |
| `theme.css` | A Tailwind v4 `@theme` block | Tailwind v4. The build compiles the components against it. |
| `tokens.json` | The resolved values | Tools and tests. |

## Colour

| Token | Value | Use |
|---|---|---|
| `color.ground` | `#0a2a33` | Page background, deep teal. |
| `color.ink` | `#061a20` | Outlines, and text on every fill. |
| `color.paper` | `#e9eeee` | Panels and bubbles. Text on the ground. |
| `color.blue` | `#6fa6dc` | Fill and shadow. |
| `color.red` | `#e0834a` | Fill and shadow. Copper since 0.8.10 (2026-12-21). The name `red` is kept. |
| `color.yellow` | `#dca994` | Fill and shadow. Clay rose since 0.8.10 (2026-12-21); the name `yellow` is kept so no class or token changes. |
| `color.violet` | `#a99ad0` | Fill and shadow. |
| `color.blue-text` | `#2b6eb0` | Blue for large text on paper. 4.5:1. |
| `color.red-text` | `#aa521d` | Red for large text on paper. 4.6:1. |
| `color.violet-text` | `#755db4` | Violet for large text on paper. 4.5:1. |
| `color.yellow-text` | `#a45538` | The accent for large text on paper. 4.6:1. |
| `color.green` | `#86c49b` | The ok state: a fill and a shadow. Not an accent. |
| `color.green-text` | `#3a774f` | An ok state's text on paper. 4.6:1. |
| `color.muted` | `#3f5a61` | Secondary text on paper. |
| `color.mist` | `#b4cdd2` | Secondary text on the ground, and the quiet fill for a closed or inactive state. |
| `color.rule` | `#d0d9da` | Grid lines, and the current-row fill on paper. |

**Contrast.** Ink on the accent fills is 6.4:1 or better (red is the lowest at 6.4:1). Ink on paper is 15.2:1, `muted` on paper is 6.3:1 and paper on the ground is 12.9:1. All pass WCAG AA. The tests assert a floor of 5.1:1 for ink on every fill.

**Text on the ground.** Running text on the teal ground is `paper` at full strength, 15 px or larger. `mist` is 9.1:1 on the ground and is for short labels, such as an unselected tab. Do not lower a text's opacity to rank it: `readout()` shows the quiet form that stays readable. The tests assert 7:1 for `paper` and `mist` on the ground.

**Accents on paper.** The fills are 1.7 to 2.4:1 on paper, so they fail as text. Use the `-text` tokens for any text on paper. The tests assert 4.5:1 for each. `figure()` and `strip()` use them.

**Green is a state, not an accent.** It says ok, clear or serving, and nothing else: an ok `verdict()`, an ok tile, the serving side of a `switchCard()`. Do not use it for decoration, a button or a chart series, or it stops meaning ok. Ink on green is 8.8:1, and green never carries the state alone: a glyph and a word say it too. Pedro added it on 2026-11-18.

**Pairing.** A shadow takes its fill's pair: blue and red use yellow, yellow uses blue, violet uses red. Palette shadows are the exception: they avoid red against yellow, so they use blue, or violet under the blue palette.

**History.** On 2026-12-21 Pedro picked a deeper palette, "deep teal and copper", from four proposals: teal ground #0a2a33, copper red #e0834a, clay rose yellow #dca994, steel blue #6fa6dc and a quieter violet #a99ad0. Before that, on 2026-11-19, he replaced the yellow fill #f2c94c with bubblegum #ff94c8 (text variant #b3236f) and the coral red with vermilion #ff4b3e, and the ground was deep navy #0c1240. The first set was cyan with orange, which was rejected. The second was cream, red and yellow, which looked like a default theme. Paper moved from cream to a cool grey on 2026-11-13.

## Scene

The 3D viewer reads two colours. Layer and status hues in a scene are the accent and state colours, which the engine reads from the page, so a theme change reaches the model.

| Token | Value | Use |
|---|---|---|
| `scene.floor` | `#12404c` | The stage behind a 3D model, a step lighter than the ground. |
| `scene.grid` | `#1f5866` | The grid lines on a 3D scene's floor. |

## Palettes

A palette dresses one strip of the page, such as a verdict banner. Four exist: ink, paper, violet and blue. Pedro liked all four on 2026-11-18 and chose `ink` for the verdict strip, because it draws the eye. A page asks for the role, so the choice stays one line to change. Each palette has six roles, written as `--toon-palette-<name>-<role>`.

| Palette | `fill` | `text` | `state` | `edge` | `shadow` | `accent` |
|---|---|---|---|---|---|---|
| `ink` | `#061a20` | `#e9eeee` | `#e0834a` | `#b4cdd2` | `#6fa6dc` | `#e0834a` |
| `paper` | `#e9eeee` | `#061a20` | `#aa521d` | `#061a20` | `#6fa6dc` | `#e0834a` |
| `violet` | `#a99ad0` | `#061a20` | `#061a20` | `#061a20` | `#6fa6dc` | `#e9eeee` |
| `blue` | `#6fa6dc` | `#061a20` | `#061a20` | `#061a20` | `#a99ad0` | `#e9eeee` |

- `text` is the sentence on the fill. It is 15.2:1 on ink and paper, 7.0:1 on violet and 6.9:1 on blue.
- `state` is the state word, such as "Needs you". It is red only where red passes: 6.4:1 on ink and 4.6:1 on paper. On violet and blue it is ink, because red fails there.
- `edge` is the outline that separates the strip from the teal ground. Ink on the ground is 1.2:1, so the ink palette uses mist, which is 9.1:1. The other three fills are 5.9:1 or better against the ground.
- `accent` fills large lettering, such as a count in Bangers. It is decoration, so the sentence carries the meaning. Outline it in ink, or in paper on ink.
- No palette puts red against yellow. The `shadow` is blue, or violet under the blue palette, so it differs from the fill.

The tests assert each text pair at 4.5:1, and that the edge or the fill of each strip is 3:1 against the ground. They print how many pairs they read.

## Type

| Token | Value | Use |
|---|---|---|
| `font.family.display` | IBM Plex Sans | Headings. |
| `font.family.body` | IBM Plex Sans | Body copy. |
| `font.family.comic` | Bangers | Lettered display words and sound effects only. |
| `font.family.mono` | IBM Plex Mono | Labels: badges, chips, stat labels and captions. |

The fonts are self-hosted `woff2` files in `dist/fonts/`, all under the SIL Open Font License 1.1.

| Size token | px | | Fluid token | Value |
|---|---|---|---|---|
| `caption2` | 11 | | `display2` | `clamp(32px,5.5vw,52px)` |
| `caption1` | 12 | | `display1` | `clamp(44px,10vw,104px)` |
| `footnote` | 13 | | `hero` | `clamp(52px,10vw,144px)` |
| `subhead` | 15 | | | |
| `body` | 17 | | | |
| `title3` | 20 | | | |
| `title2` | 22 | | | |
| `title1` | 28 | | | |

A fluid size is a plain CSS string, because the token format has no type for `clamp()`.

## Space, radius and border

| Space | px | Radius | px |
|---|---|---|---|
| `s1` | 4 | `toon` | 10 |
| `s2` | 8 | `group` | 12 |
| `s3` | 12 | `card` | 16 |
| `s4` | 16 | `hero` | 24 |
| `s5` | 20 | `sheet` | 28 |
| `s6` | 24 | | |
| `s8` | 32 | | |

The border is `2px` (`border.toon`). The scale has no `s7`: it skips from `s6` to `s8`.

## Shadow

| Token | Value |
|---|---|
| `shadow.blue`, `.red`, `.yellow`, `.violet` | `4px 4px 0` in the accent |
| `shadow.lift` | `6px 7px 0 var(--toon-shadow, #e0834a)`. Applies on hover. |
| `shadow.press` | `0 0 0 var(--toon-shadow, #e0834a)`. Applies while pressed. |

Shadows are plain CSS strings, because the token format has no way to say "a `var()` colour".

## Motion

| Token | Value | Use |
|---|---|---|
| `ease.spring` | `cubic-bezier(0.175, 0.885, 0.32, 1.275)` | The house spring. |
| `ease.bounce` | `cubic-bezier(0.34, 1.8, 0.5, 1)` | Toon overshoot: entrances, badge boing, letter bob. |
| `duration.fast` | 200 ms | Quick state changes. |
| `duration.normal` | 300 ms | Most transitions. |
| `duration.slow` | 500 ms | Slower entrances. |

Structure (space, radius, type scale, spring) comes from the PeteDio house tokens. The colours are a deliberate break from them.

## Change a token

1. Edit `tokens/toonish.tokens.json`. Add a `$description` that says what the value is for.
2. Run `bun run build`, and commit `dist/`.
3. If the token is a colour used for text, add its contrast pair to `test/tokens.test.ts`.
4. Add a `CHANGELOG.md` entry. A changed colour alters how every page looks, so it is a minor release while the version is `0.x`.
5. Update the tables on this page, and bump the portfolio's pin as [Build and deploy](build-and-deploy.md#how-a-site-consumes-the-kit) describes.
