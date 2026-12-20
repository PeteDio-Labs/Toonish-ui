# Component status and policy

This page lists every component group, the version that added it, and the rules for deprecating, theming and extending the kit. `components.md` holds the markup and the accessibility contract for each one.

## Status levels

| Level | Meaning |
|---|---|
| Stable | Names and markup change only in a minor release while the version is `0.x`, with a changelog note. |
| Recent | Added within the last few releases, as marked in the table. Stable in intent, but expect small option changes. |

## Components

| Group | Helpers | Status |
|---|---|---|
| Foundation: page, type, motion | `letters`, `fitSize`, `sfx`, `burst`, `speedLines`, `skipLink`, `esc` | Stable |
| Actions and labels | `button`, `badge`, `chip` | Stable |
| Containers and structure | `kicker`, `strip`, `steps`, `figure`, `shot`, `portrait` | Stable |
| Data | `stat`, `list`, `row`, `bars`, `barsKey`, `chartTable`, `meter`, `meters`, `scale`, `scaleAxis`, `delta`, `spark`, `uptime`, `line` | Stable |
| Disclosure and lists | `disclosure`, `caseList` | `caseList` is Recent (0.8.6) |
| Navigation | `tabbar`, `tabpanel`, `pager`, `deck`, `masthead` | Stable |
| Dashboard and answer first | `statusTile`, `switchRow`, `switchCard`, `verdict`, `readout`, `buildBadge`, `appbar`, `brief`, `statusRow`, `cells`, `cycle` | Stable |
| Controls | `toggle`, `segmented`, `settingsMenu`, `gears` | `segmented` is Recent (0.8.4) |
| Glance | `glance`, `ring`, `timeline` | Recent (0.8.8) |
| 3D viewer | `viewer3d` | Recent (0.8.9) |
| Icons and diagrams | `icon`, `ICON_NAMES`, `diagram`, `flowSteps` | Recent (0.8.5) |

## Deprecations

No class, token or helper is deprecated. A deprecation gets a `Deprecated` entry in `CHANGELOG.md`, stays for one minor release, and then goes in the next minor release. The entry names the replacement.

## Naming

- A class is `toon-<component>` with parts as `toon-<component>-<part>` and modifiers as `toon-<component>-<modifier>`.
- A token colour is `--color-toon-<name>`, with a `-text` variant for large text on paper. The token names `yellow` and `red` stay when their values change; renaming one is a breaking change.
- A helper is a camelCase export of `src/markup.ts`, takes one options object, escapes every string and throws on a blank required field.
- Shared parts take a neutral name, such as `toon-chev` for the chevron and `toon-kv` for a term and value list.

## Theming

- To change a colour, edit `tokens/toonish.tokens.json` and run `bun run build`. Do not edit `dist/`.
- To switch icon style, set `data-icon-theme` on `<html>` or on any element. `components.md` has the steps to add an icon theme.
- To change how one page looks, set a CSS variable such as `--toon-shadow` on the element. Do not write a page-local copy of a component; fix it in the kit.

## Extending

`CONTRIBUTING.md` covers adding a token or a component. A new component joins `test/fixture.ts` and the contract table in `components.md`, and its pixel baselines come from the `update-snapshots` workflow.
