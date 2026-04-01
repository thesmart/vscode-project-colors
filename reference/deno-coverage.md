# Deno Test Coverage

`deno coverage` generates coverage reports from data collected by
`deno test --coverage`.

## Inclusions and Exclusions

Default: covers local files and their imports. Test files
(`*.test.js|ts|jsx|tsx`) are excluded.

```sh
# defaults equivalent to:
deno coverage --include="^file:" --exclude="test\.(js|mjs|ts|jsx|tsx)$"

# include remote files:
deno coverage --include="^file:|https:"

# filter to specific file:
deno coverage --include="main.ts"
```

A URL must match `--include` AND not match `--exclude`.

## Ignoring Code

Ignored lines are treated as empty (not counted as covered or uncovered).

```ts
// deno-coverage-ignore-file          // ignore entire file (place at top)

// deno-coverage-ignore               // ignore next line
console.log("ignored");

// deno-coverage-ignore-start         // ignore range (no nesting; must be terminated)
if (condition) {
  console.log("ignored");
}
// deno-coverage-ignore-stop
```

Rules:

- Only `//` comments are valid (not `/* */`)
- Only whitespace may precede the directive; trailing text is allowed
- Unterminated or nested ranges log warnings

## Output Formats

```sh
deno coverage                              # default (Deno format)
deno coverage --lcov --output=cov.lcov     # lcov (for external tools)
deno coverage --html                       # HTML report
```

## Examples

```sh
deno test --coverage && deno coverage

deno test --coverage=custom_profile_name
deno coverage custom_profile_name

# or via env var:
DENO_COVERAGE_DIR=custom_profile_name deno test
deno coverage custom_profile_name
```
