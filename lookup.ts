/**
 * Thin CLI wrapper around the `lookup` command in main.ts.
 * Bundled as the `code-color` binary via `deno task compile`.
 *
 * Usage: code-color [--print] <string>
 */
import { parseArgs } from "@std/cli/parse-args";

import { runLookup } from "./main.ts";

const args = parseArgs(Deno.args, {
  boolean: ["print"],
});

const [input] = args._ as string[];

if (!input) {
  console.error("Usage: code-color [--print] <string>");
  Deno.exit(1);
}

const palettesPath = `${import.meta.dirname}/assets/color-palettes.json`;

await runLookup(palettesPath, input, args.print);
