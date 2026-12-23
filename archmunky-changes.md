# How the archmunky applets differ from the originals

This fork changes five applets from
[linuxmint/cinnamon-spices-applets](https://github.com/linuxmint/cinnamon-spices-applets).
Moon Phase has new features; the other four only have small fixes, three of
them for Cinnamon 6.8.

Compared against upstream commit `f27d33bb` (2026-12-17), as of fork commit
`2f67564a` (2026-12-22). Later upstream changes aren't covered.

| Applet | Original | Credited authors | Installs as | Difference |
|---|---|---|---|---|
| Moon Phase | `moonphase@techi-freki` 1.0.1 | Techi-Freki | `moonphase@archmunky` | New features and a settings fix |
| Screensaver Inhibitor | `screen-inhibit@mtwebster` 2.4.0 | mtwebster (original), claudiux | `screen-inhibit@archmunky` | Cinnamon 6.8 fix |
| Radio++ | `radio@driglu4it` 2.2.4 | Driglu4it (original), jonath92, NikoKrause, claudiux | `radio@archmunky` | Cinnamon 6.8 fix |
| Weather | `weather@mockturtl` 3.6.11 | mockturtl (original) | `weather@archmunky` | Cinnamon 6.8 fix |
| Color Picker | `color-picker@fmete` | fmete (original), icarter09 | `color-picker@archmunky` | Missing file added |

Version numbers are unchanged from the originals.

## All five applets

`archmunky-install.sh` installs each applet under its own `@archmunky` UUID and
adds "(archmunky)" to its name in the applet list. This keeps upstream updates
from overwriting the changes. On first install it also copies the original
applet's settings.

The folders in this repo keep their original names, so upstream changes still
merge cleanly.

## Module loading on Cinnamon 6.8 (Moon Phase, Radio++, Weather)

- **Problem:** Cinnamon 6.8 logs deprecation warnings for `require()`,
  `module.exports` and `__meta`.
- **Fix:** the applets load their own files through
  `Extension.getCurrentExtension().imports`, and fall back to `require()` on older
  versions. Moon Phase's modules now declare their exports with `var`.

**Limitation:** for Radio++ the fix is in the built files in `6.4`, not in
`webpack.config.js`. Rebuilding from source would undo it.

## Moon Phase

**Added**

- **Upcoming phases in the popup:** lists the next new, first quarter, full and
  last quarter moons in date order, each with an icon, date and time. Shows 4 by
  default, adjustable from 1 to 12, and can be turned off. Times are calculated
  with Meeus' *Astronomical Algorithms* method, accurate to about a minute.
- **Short labels:** the panel label can show only "New" and "Full" at those
  phases, or "New", "Waxing", "Full" and "Waning".

**Changed**

- The popup no longer needs geolocation. Only the rise, transit and set times do.
- Popup options have their own "Popup Settings" section.
- One "Label" menu replaces the label checkboxes: no label (default), New and
  Full only, New/Waxing/Full/Waning, or full phase names. The label can no longer
  show the illumination percentage; the tooltip and popup still can.

**Fixed**

- Changing a setting caused an error in the original because the callback was
  bound to the wrong object. Changes now apply immediately, and the popup is
  rebuilt without duplicating its sections.

**Limitation:** the new text isn't translated, so it appears in English.

Commits: `e86e04aa`, `2f67564a`

## Screensaver Inhibitor

- **Problem:** the applet didn't load on Cinnamon 6.8, which loads applet modules
  differently.
- **Fix:** `applet.js` and `lib/mainloopTools.js` now support both the new and old
  module loaders.

Commit: `a39b06b1`

## Radio++

- **Problem:** the applet read the panel height from a property that Cinnamon 6.8
  no longer provides.
- **Fix:** it now uses the height Cinnamon passes in at startup, and reads panel
  sizes with `get_width()` and `get_height()`. Only the `6.4` version folder
  changed.

- **Problem:** if the radio was already playing when the applet loaded (for example
  after a Cinnamon restart) and was stopped without changing the volume, the
  remembered volume was lost and Cinnamon logged "No value field in setting
  'last-volume'".
- **Fix:** the applet reads the current volume when it loads, and never saves an
  empty one. Fixed in the `6.4` folder and in `src`.

Commit: `5a250d51`

## Weather

- **Problem:** the applet read the panel height from `this.panel`, which Cinnamon
  6.8 no longer sets.
- **Fix:** it now uses `this._panelHeight`. Only the `3.8` version folder changed.

**Limitation:** the fix is in the built file, `3.8/weather-applet.js`, not in the
TypeScript source (`src/3_8/main.ts`). Rebuilding from source would undo it.

Commit: `50165044`

## Color Picker

- **Problem:** `applet.js` refers to `color-circle.svg`, but the original doesn't
  include that file.
- **Fix:** added the file. No code changed.

Commit: `80bf0b37`

## Seeing the exact changes

```bash
git diff f27d33bb archmunky -- moonphase@techi-freki
```

Replace the folder name to see another applet.
