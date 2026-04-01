/**
 * CLI for generating and looking up VS Code title bar color palettes.
 *
 * Commands:
 *   generate <colors-json-path>          – reads colors JSON, writes palettes JSON to stdout
 *   lookup   <palettes-json-path> <str>  – hashes str, prints matching VS Code color settings
 *   print    <palettes-json-path>        – renders all palettes using ANSI 24-bit color
 */
import { parseArgs } from "@std/cli/parse-args";
import chroma from "chroma-js";

/** A color entry from the colors.json input file. */
interface ColorEntry {
  name: string;
  hex: string;
  r: number;
  g: number;
  b: number;
}

/** A generated color palette for VS Code title bar theming. */
interface ColorPalette {
  name: string;
  activeBackground: string;
  activeForeground: string;
  inactiveBackground: string;
  inactiveForeground: string;
}

/**
 * Finds an accessible foreground color with >= 4.5:1 WCAG contrast against
 * the given background. Uses LCH color space to preserve hue harmony —
 * the foreground is a very light or very dark tint of the background hue.
 *
 * @param bg - The background color.
 * @returns A foreground color satisfying the 4.5:1 contrast requirement.
 */
function findAccessibleForeground(bg: chroma.Color): chroma.Color {
  const whiteContrast = chroma.contrast(bg, chroma("white"));
  const [_l, c, h] = bg.lch();
  const safeH = isNaN(h) ? 0 : h;
  const tintChroma = Math.min(c * 0.25, 12);

  if (whiteContrast >= 4.5) {
    // Dark background — prefer a very light, hue-tinted foreground.
    const candidate = chroma.lch(96, tintChroma, safeH);
    if (chroma.contrast(bg, candidate) >= 4.5) {
      return candidate;
    }
    return chroma("white");
  }

  // Light background — prefer a very dark, hue-tinted foreground.
  const candidate = chroma.lch(8, tintChroma, safeH);
  if (chroma.contrast(bg, candidate) >= 4.5) {
    return candidate;
  }
  return chroma("black");
}

/**
 * Generates a heavily desaturated inactive background from the active background.
 * Retains only 15 % of the LCH chroma and blends lightness 40 % toward the
 * neutral midpoint (L=50), producing a clearly muted, gray-shifted result.
 *
 * @param activeBg - The active background color.
 * @returns A muted variation suitable for an inactive title bar.
 */
function generateInactiveBackground(activeBg: chroma.Color): chroma.Color {
  const [l, c, h] = activeBg.lch();
  const safeH = isNaN(h) ? 0 : h;
  const newC = c * 0.15;
  const newL = Math.max(5, Math.min(95, l * 0.6 + 50 * 0.4));
  return chroma.lch(newL, newC, safeH);
}

/**
 * Finds an "inactive" foreground: the minimum-viable lightness that just clears
 * a 4.5:1 WCAG contrast ratio against `bg`, with substantial hue tinting from
 * the background. Starting from a faded mid-range (L≈72 or L≈38) rather than
 * near-white/black produces a muted, colored look instead of a stark one.
 *
 * @param bg - The (inactive) background color.
 * @returns A foreground color that reads as muted/inactive while staying accessible.
 */
function findInactiveForeground(bg: chroma.Color): chroma.Color {
  const whiteContrast = chroma.contrast(bg, chroma("white"));
  const [_l, c, h] = bg.lch();
  const safeH = isNaN(h) ? 0 : h;
  const tintChroma = Math.min(c * 0.5, 28);

  if (whiteContrast >= 4.5) {
    // Dark background — find the lowest lightness (most faded) that clears 4.5:1.
    for (let l = 72; l <= 100; l += 2) {
      const candidate = chroma.lch(l, tintChroma, safeH);
      if (chroma.contrast(bg, candidate) >= 4.5) {
        return candidate;
      }
    }
    return chroma("white");
  }

  // Light background — find the highest lightness (most faded) that clears 4.5:1.
  for (let l = 38; l >= 0; l -= 2) {
    const candidate = chroma.lch(l, tintChroma, safeH);
    if (chroma.contrast(bg, candidate) >= 4.5) {
      return candidate;
    }
  }
  return chroma("black");
}

/**
 * Generates a complete color palette from a single color entry, treating
 * the color as the active background.
 *
 * @param color - A color entry from the input JSON.
 * @returns A {@link ColorPalette} with active/inactive background and foreground colors.
 */
function generatePalette(color: ColorEntry): ColorPalette {
  const activeBg = chroma(color.hex);
  const activeFg = findAccessibleForeground(activeBg);
  const inactiveBg = generateInactiveBackground(activeBg);
  const inactiveFg = findInactiveForeground(inactiveBg);

  return {
    name: color.name,
    activeBackground: activeBg.hex(),
    activeForeground: activeFg.hex(),
    inactiveBackground: inactiveBg.hex(),
    inactiveForeground: inactiveFg.hex(),
  };
}

/**
 * Computes a consistent 32-bit integer hash of a string using djb2.
 *
 * @param str - The input string.
 * @returns A non-negative integer.
 */
function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash);
}

/**
 * Reads a colors JSON file and writes the generated palette array to stdout.
 *
 * @param colorsPath - Path to the input colors JSON file.
 * @throws If the file cannot be read or parsed.
 */
async function runGenerate(colorsPath: string): Promise<void> {
  const text = await Deno.readTextFile(colorsPath);
  const colors: ColorEntry[] = JSON.parse(text);
  const palettes = colors.map(generatePalette);
  console.log(JSON.stringify(palettes, null, 2));
}

/**
 * Renders a text segment with ANSI 24-bit background and foreground colors.
 *
 * @param text - The text to render.
 * @param bgHex - Background color as a hex string.
 * @param fgHex - Foreground color as a hex string.
 * @returns The text wrapped in ANSI escape codes, reset at the end.
 */
function ansiBlock(text: string, bgHex: string, fgHex: string): string {
  const [br, bg, bb] = chroma(bgHex).rgb();
  const [fr, fg, fb] = chroma(fgHex).rgb();
  return `\x1b[48;2;${br};${bg};${bb}m\x1b[38;2;${fr};${fg};${fb}m${text}\x1b[0m`;
}

/**
 * Prints all palettes to the console as colored title-bar strips using ANSI
 * 24-bit color. Each row shows the active state on the left and the inactive
 * state on the right.
 *
 * @param palettesPath - Path to the color palettes JSON file.
 * @throws If the file cannot be read or parsed.
 */
async function runPrint(palettesPath: string): Promise<void> {
  const text = await Deno.readTextFile(palettesPath);
  const palettes: ColorPalette[] = JSON.parse(text);

  const COL_WIDTH = 26;

  for (const palette of palettes) {
    const label = ` ${palette.name} `;
    const activeLabel = label.padEnd(COL_WIDTH);
    const inactiveLabel = label.padEnd(COL_WIDTH);

    const active = ansiBlock(activeLabel, palette.activeBackground, palette.activeForeground);
    const inactive = ansiBlock(inactiveLabel, palette.inactiveBackground, palette.inactiveForeground);

    console.log(`${active} ${inactive}`);
  }
}

/**
 * Hashes a string to select a palette and prints the corresponding VS Code
 * title bar color settings as a JSON object. When `print` is true, renders
 * the palette as ANSI 24-bit colored bars instead.
 *
 * @param palettesPath - Path to the color palettes JSON file.
 * @param input - The string to hash for palette selection.
 * @param print - When true, render the palette as ANSI color bars.
 * @throws If the file cannot be read or parsed.
 */
export async function runLookup(palettesPath: string, input: string, print: boolean): Promise<void> {
  const resolved = input === "random" ? crypto.randomUUID() : input;
  const text = await Deno.readTextFile(palettesPath);
  const palettes: ColorPalette[] = JSON.parse(text);
  const index = hashString(resolved) % palettes.length;
  const palette = palettes[index];

  if (print) {
    const COL_WIDTH = 26;
    const label = ` ${palette.name} `.padEnd(COL_WIDTH);
    const active = ansiBlock(label, palette.activeBackground, palette.activeForeground);
    const inactive = ansiBlock(label, palette.inactiveBackground, palette.inactiveForeground);
    console.error(`${active} ${inactive}`);
  }

  const result = {
    "titleBar.activeBackground": palette.activeBackground,
    "titleBar.activeForeground": palette.activeForeground,
    "titleBar.inactiveBackground": palette.inactiveBackground,
    "titleBar.inactiveForeground": palette.inactiveForeground,
  };

  console.log(JSON.stringify(result, null, 2));
}

if (import.meta.main) {
  const args = parseArgs(Deno.args, {
    boolean: ["print"],
  });

  const [command, ...positional] = args._ as string[];

  if (command === "generate") {
    const [colorsPath] = positional;
    if (!colorsPath) {
      console.error("Usage: main.ts generate <colors-json-path>");
      Deno.exit(1);
    }
    await runGenerate(colorsPath);
  } else if (command === "lookup") {
    const [palettesPath, input] = positional;
    if (!palettesPath || input === undefined) {
      console.error("Usage: main.ts lookup [--print] <palettes-json-path> <string>");
      Deno.exit(1);
    }
    await runLookup(palettesPath, input, args.print);
  } else if (command === "print") {
    const [palettesPath] = positional;
    if (!palettesPath) {
      console.error("Usage: main.ts print <palettes-json-path>");
      Deno.exit(1);
    }
    await runPrint(palettesPath);
  } else {
    console.error("Usage: main.ts <generate|lookup|print> [args...]");
    Deno.exit(1);
  }
}
