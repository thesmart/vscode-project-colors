# Deno Runtime

## Running the project

Conventional tasks:

```sh
deno task          # list available tasks
deno task test ./src/example.test.ts
deno task check    # lint + type check
deno task dev      # dev server (if applicable)
```

If these tasks don't exist, add them.

## Deno Configuration

Read [deno-config.md](./deno-config.md) when you need to configure tasks,
permissions, linting, formatting, the lockfile, compiler options, or import
mappings beyond what's shown here.

## Adding & Importing Packages

```sh
deno add jsr:@std/cli          # standard library
deno add jsr:@[SCOPE]/[PKG]    # third-party JSR
deno add npm:react             # npm package
```

**Import syntax:**

```ts
import { parseArgs } from "@std/cli/parse-args"; // JSR package
import { Foobar } from "npm:foobar"; // npm package
import { Buffer } from "node:buffer"; // node built-in
import process from "node:process"; // node globals must be imported
import { BingBat } from "./bing-bat.ts"; // relative
import data from "./data.json" with { type: "json" };
import styles from "./styles.css" with { type: "css" };
import readme from "./README.md" with { type: "text" };
console.log(import.meta.filename); // Node's `__filename`
console.log(import.meta.dirname); // Node's `__dirname`
// backwards compatibility example for cjs packages:
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const express = require("express");
```

**NEVER import from a URL** — always use specifiers defined in `deno.json`.

## Package selection priority

1. **Built-in** Deno/Web APIs first
2. **`jsr:@std/*`** [standard library](./deno-jsr-std.md)
3. **`node:*`** [Node standard library](./deno-node-api.md)
4. **JSR third-party** — search:
   `https://jsr.io/packages?search=runtime%3ADeno+{{SEARCH_TEXT}}`
5. **npm** — search: `https://www.npmjs.com/search?q={{SEARCH_TEXT}}`

## Testing

Running tests:

```sh
deno test
# Run tests in specific files:
deno test src/a.test.ts src/b.test.ts
# Run tests matching a glob pattern:
deno test src/*.test.ts
# Run in parallel
deno test --parallel
# Halt after first test fail
deno test --fail-fast
```

### Test files

For a source file `/path/to/file.ts`, its test file is `/path/to/file.test.ts`.
Integration tests have no mated source file and use a brief descriptive name
ending in `.test.ts`.

Test example:

```ts
import { assertEquals } from "@std/assert";

// Runs once before all tests in the current scope
Deno.test.beforeAll(fn);
// Runs before each individual test
Deno.test.beforeEach(fn);
// Runs after each individual test
Deno.test.afterEach(fn);
// Runs once after all tests in the current scope
Deno.test.afterAll(fn);

Deno.test({
  name: "example test",
  fn() {
    assertEquals("world", "world");
  },
});

Deno.test({
  name: "example ignored test #1",
  ignore: Deno.build.os === "windows",
  fn() {
    // This test is ignored only on Windows machines
  },
});

Deno.test.ignore({
  name: "example ignored test #2",
  fn() {
    // This test is ignored
  },
});

Deno.test({
  name: "example async test",
  async fn() {
    // ...
  },
});
```

You can register multiple hooks of the same type. Hooks will execute in order:

- `beforeAll`/`beforeEach`: Execute in FIFO (first in, first out) order
- `afterEach`/`afterAll`: Execute in LIFO (last in, first out) order

> **Note:** If an exception is raised in any hook, remaining hooks of the same
> type will not run, and the current test will be marked as failed.

### Assertions

From `@std/assert`:

| Function                                                             | Purpose                      |
| -------------------------------------------------------------------- | ---------------------------- |
| `assert(expr, msg?)`                                                 | truthy check                 |
| `assertEquals(actual, expected, msg?)`                               | deep equality                |
| `assertNotEquals(actual, expected, msg?)`                            | deep inequality              |
| `assertStrictEquals(actual, expected, msg?)`                         | `Object.is` equality         |
| `assertNotStrictEquals(actual, expected, msg?)`                      | `Object.is` inequality       |
| `assertThrows(fn, ErrorClass?, msgIncludes?, msg?)`                  | sync fn throws               |
| `assertRejects(fn, ErrorClass?, msgIncludes?, msg?)`                 | async fn rejects             |
| `assertMatch(str, regex, msg?)`                                      | regex match                  |
| `assertStringIncludes(actual, expected, msg?)`                       | substring check              |
| `assertArrayIncludes(actual, expected, msg?)`                        | array contains values        |
| `assertObjectMatch(actual, expected, msg?)`                          | expected is subset of actual |
| `assertInstanceOf(obj, Type, msg?)`                                  | instanceof check             |
| `assertNotInstanceOf(obj, Type, msg?)`                               | not instanceof check         |
| `assertExists(val, msg?)`                                            | not null/undefined           |
| `assertGreater(a, b, msg?)` / `assertLess(a, b, msg?)`               | comparison                   |
| `assertGreaterOrEqual(a, b, msg?)` / `assertLessOrEqual(a, b, msg?)` | comparison                   |
| `fail(msg?)`                                                         | throws a failed assertion    |
| `unreachable(msg?)`                                                  | throw if reached             |

### Code Coverage

Generate a coverage report:

```sh
# save coverage to ./coverage/
deno test --coverage
# output report to stdout
deno coverage
# lcov format
deno coverage --lcov
# save coverage html to ./coverage/
deno coverage --html
```

Read more about [test coverage](./deno-coverage.md).
