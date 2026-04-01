# VSCode Project Colors

Generates a stable, per-project color palette for the VS Code title bar. Each
project gets a unique color derived by hashing its name (or any identifying
string) against a curated set of named CSS colors.

The result is a JSON snippet you paste into your workspace
`.vscode/settings.json`:

```jsonc
// ./vscode/settings.json
{
  "workbench.colorCustomizations": {
    "titleBar.activeBackground": "#4B0082",
    "titleBar.activeForeground": "#f2e8ff",
    "titleBar.inactiveBackground": "#6b5f72",
    "titleBar.inactiveForeground": "#cdc5d1"
  }
}
```

## How it works

1. `assets/colors.json` — a list of named CSS colors used as active backgrounds.
2. `deno task generate` reads that list and produces
   `assets/color-palettes.json`, computing an accessible active/inactive
   background + foreground for every color using
   [chroma.js](./reference/chroma-js.md).
   - Active foreground: near-white or near-dark with a subtle hue tint,
     maintaining ≥ 4.5:1 WCAG contrast.
   - Inactive background: heavily desaturated (15 % chroma) with lightness
     blended 40 % toward neutral gray.
   - Inactive foreground: minimum-viable lightness that clears 4.5:1, tinted
     with the background hue so it reads as muted rather than stark.
3. `deno task lookup` hashes an arbitrary string (e.g. a repo URL or project
   name) and returns the matching palette as VS Code color settings.

## Repository layout

```
assets/
  colors.json          Source list of named CSS colors (input)
  color-palettes.json  Generated palettes (output — commit this)
main.ts                CLI: generate | lookup | print
reference/             Coding-convention docs used by the agent
```

## Commands

### Generate palettes

Reads `assets/colors.json` and writes the full palette array to stdout. Redirect
the output to update the committed file:

```sh
deno task generate > assets/color-palettes.json
```

### Look up a project color

Hash a string and print the corresponding VS Code title bar settings:

```sh
deno task lookup "https://github.com/org/my-repo"
```

Output:

```json
{
  "titleBar.activeBackground": "#4B0082",
  "titleBar.activeForeground": "#f2e8ff",
  "titleBar.inactiveBackground": "#6b5f72",
  "titleBar.inactiveForeground": "#cdc5d1"
}
```

Paste the inner key/value pairs into your workspace `.vscode/settings.json`
under `workbench.colorCustomizations`.

### Preview all palettes

Render every palette as a colored bar in the terminal using ANSI 24-bit color:

```sh
deno task print
```

Each row shows the active state on the left and the inactive state on the right.

## Development

```sh
deno task check   # lint + type-check
```
