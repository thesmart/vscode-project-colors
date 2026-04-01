# Deno Configuration

Configure Deno using a `deno.json` or `deno.jsonc` in the repo root.

## Dependencies

Deno uses the `"imports"` field in `deno.json` to declare dependencies as bare
specifiers:

```json
{
  "imports": {
    "@std/assert": "jsr:@std/assert@^1.0.0",
    "chalk": "npm:chalk@5"
  }
}
```

```ts
import { assertEquals } from "@std/assert";
import chalk from "chalk";
```

You can also use `"dependencies"` in `package.json`, but you'll need to run
`deno install` afterwards. Deno also supports `package.json` for Node.js
compatibility — `"type": "commonjs"` is respected for module resolution, and
`scripts` are available via `deno task`.

### Custom path mappings

Map a specifier to a file or a prefix to a directory:

```jsonc
{
  "imports": {
    "foo": "./some/long/path/foo.ts",
    "bar/": "./some/folder/bar/",
    "@/": "./"
  }
}
```

```ts
import * as foo from "foo";
import * as bar from "bar/file.ts";
import { MyUtil } from "@/util.ts";
```

### Overriding packages with local versions

The `links` field overrides a dependency with a local package on disk, similar
to `npm link`. The local package must have a name defined in its `deno.json` or
`package.json`.

```json
{
  "links": ["../some-package"]
}
```

Useful for local bug fixes, private libraries, or compatibility workarounds.

## Tasks

Define project commands under `tasks` (equivalent to `scripts` in
`package.json`):

```json
{
  "tasks": {
    "start": "deno run --allow-net --watch=static/,routes/,data/ dev.ts",
    "test": "deno test --allow-net",
    "lint": "deno lint"
  }
}
```

Run with `deno task <name>`.

`package.json` scripts are also supported and run the same way.

## Linting

```json
{
  "lint": {
    "include": ["src/"],
    "exclude": ["src/testdata/", "src/fixtures/**/*.ts"],
    "rules": {
      "tags": ["recommended"],
      "include": ["ban-untagged-todo"],
      "exclude": ["no-unused-vars"]
    }
  }
}
```

## Formatting

```json
{
  "fmt": {
    "useTabs": true,
    "lineWidth": 80,
    "indentWidth": 4,
    "semiColons": true,
    "singleQuote": true,
    "proseWrap": "preserve",
    "include": ["src/"],
    "exclude": ["src/testdata/", "src/fixtures/**/*.ts"]
  }
}
```

## Lockfile

Deno uses a lockfile by default. To configure it:

```json
{
  "lock": {
    "path": "./deno.lock",
    "frozen": true
  }
}
```

`"frozen": true` causes Deno to error if any dependency changes. To disable the
lockfile entirely:

```json
{ "lock": false }
```

## TypeScript compiler options

```json
{
  "compilerOptions": {
    "allowJs": true,
    "lib": ["deno.window"],
    "strict": true
  }
}
```

Deno recommends keeping the default TypeScript configuration to make code easier
to share.

## Unstable features

Opt-in to unstable APIs by listing them in the `unstable` array:

```json
{
  "unstable": ["cron", "kv", "webgpu"]
}
```

## include and exclude

`lint`, `fmt`, `test`, and other commands support `include` and `exclude` glob
patterns. `exclude` takes precedence over `include`.

Use a top-level `exclude` to ignore paths across all sub-commands and the LSP:

```jsonc
{
  "exclude": ["dist/"]
}
```

To un-exclude a subdirectory of an excluded path, use a negated glob in the
specific command's config:

```jsonc
{
  "fmt": {
    "exclude": ["fixtures", "!fixtures/scripts"]
  }
}
```

## Publishing

`deno publish` respects `.gitignore`. To include a gitignored path, negate it in
`publish.exclude`:

```jsonc
{
  "publish": {
    "exclude": ["!dist/"]
  }
}
```

Or use `publish.include` to explicitly list what to publish:

```json
{
  "publish": {
    "include": ["dist/", "README.md", "deno.json"]
  }
}
```

## Exports

Define the public entry points of your package:

```json
{
  "exports": {
    ".": "./src/mod.ts",
    "./module1": "./src/module1.ts",
    "./module2": "./src/module2.ts"
  }
}
```

Files not listed here are private to the package.

## Permissions

Deno supports permission sets in `deno.json`. Permission keys match the CLI
`--allow-*` flags: `read`, `write`, `net`, `env`, `sys`, `run`, `ffi`, `import`.

Values can be a boolean, an array of paths/domains, or an object with `allow`,
`deny`, and `ignore` keys.

### Named sets

```jsonc
{
  "permissions": {
    "default": {
      "read": "./data"
    },
    "read-and-write": {
      "read": true,
      "write": ["./data"]
    }
  }
}
```

Use with `-P=<name>`:

```sh
deno run -P=read-and-write main.ts
```

The `"default"` key is used when running with just `-P`:

```sh
deno run -P main.ts
```

For granular control, use the object form instead of a boolean or array:

```jsonc
{
  "permissions": {
    "default": {
      "read": {
        "allow": ["./data"],
        "deny": ["./data/secrets"],
        "ignore": ["./data/cache"] // silently skip, no error thrown
      },
      "env": { "allow": true, "ignore": ["API_KEY", "SECRET_TOKEN"] },
      "run": { "allow": true, "deny": ["rm", "sudo"] }
    }
  }
}
```

- `allow` — grant access; `true` = all, `false` = none, or array of specific
  paths
- `deny` — block access even if otherwise allowed; throws `PermissionDenied`
- `ignore` — silently skip access without error (`read` and `env` only)

`write`, `net`, `run`, `ffi`, `sys`, and `import` support `allow` and `deny` but
not `ignore`.

### Test, bench, and compile permissions

```jsonc
{
  "test": {
    "permissions": { "read": ["./data"] }
  }
}
```

Or reference a named set:

```jsonc
{
  "test": { "permissions": "read-data" },
  "permissions": {
    "read-data": { "read": ["./data"] }
  }
}
```

When test permissions are defined, `deno test` must be run with `-P` or a
`--allow-*` flag, otherwise Deno errors with a reminder.

> **Security Note:** A script could modify `deno.json` to elevate its own
> permissions — the same risk as `deno task`. That's why `-P` is an explicit
> opt-in and not loaded by default.

## Example `deno.json`

```json
{
  "compilerOptions": {
    "allowJs": true,
    "lib": ["deno.window"],
    "strict": true
  },
  "permissions": {
    "default": {
      "read": { "allow": ["./src/"], "deny": ["./src/secrets/"] },
      "env": { "allow": true, "ignore": ["TEMP_*"] }
    }
  },
  "lint": {
    "include": ["src/"],
    "exclude": ["src/testdata/", "src/fixtures/**/*.ts"],
    "rules": {
      "tags": ["recommended"],
      "include": ["ban-untagged-todo"],
      "exclude": ["no-unused-vars"]
    }
  },
  "fmt": {
    "useTabs": true,
    "lineWidth": 80,
    "indentWidth": 4,
    "semiColons": false,
    "singleQuote": true,
    "proseWrap": "preserve",
    "include": ["src/"],
    "exclude": ["src/testdata/", "src/fixtures/**/*.ts"]
  },
  "lock": false,
  "nodeModulesDir": "auto",
  "unstable": ["webgpu"],
  "test": {
    "include": ["src/"],
    "exclude": ["src/testdata/", "src/fixtures/**/*.ts"]
  },
  "tasks": {
    "start": "deno run --allow-read main.ts"
  },
  "imports": {
    "oak": "jsr:@oak/oak"
  },
  "exclude": ["dist/"]
}
```

## Proxies

Proxy configuration is read from environment variables: `HTTP_PROXY`,
`HTTPS_PROXY`, `NO_PROXY`. On Windows, Deno falls back to the registry if these
are not set.

## JSON schema

Editor autocompletion schema:
`https://github.com/denoland/deno/blob/main/cli/schemas/config-file.v1.json`
