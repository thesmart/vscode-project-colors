# TypeScript

This project uses Typescript.

## Coding style

- Use ES modules (import/export) syntax, not CommonJS (require)
  - Destructure imports when possible, in alpha-numeric order (eg.
    `import { foo, foobar } from './bar'`).
  - Use explicit file extensions (e.g. `import App from './App.tsx';`)
  - Use `node:<MODULE>` for built-in node modules
- Name generated files and directories as follows:
  - generally: `kebab-lower-case.<EXTENSION>`
  - test files: `<NAME_OF_TESTED_FILE>.test.(js|ts)`
  - JSX/TSX component: `PascalCased.(jsx|tsx)`
- Document module files, `class` definitions, public methods, and exported types
  and functions:
  - Follow [TSDoc](./tsdoc.md) standard for documenting and incorporate
    CommonMark,
  - **ALWAYS** include `@throws` for any function that throws.
  - **BE REASONABLE:** write necessary and sufficient documentation for a
    would-be user.
- **ALWAYS** use block brackets w/ new-lines for one-line conditionals. e.g.
  `if (<CONDITION>) {\n\t<one-line>;\n}`
- **ALWAYS** prefer early `return` when possible. e.g.
  `if (<CONDITION>) {\n\treturn;\n}`
- **ALWAYS** prefer early `throw` when possible. e.g.
  `if (<CONDITION>) {\n\tthrow new Error(<MESSAGE>);\n}`
- Prefer [ES2015 classes](./es2015-classes.md) when you need methods,
  inheritance, or `instanceof` checks; use plain objects + `interface` when
  you're just shaping data

## Utility Types

TypeScript provides several [utility types](./typescript-utility-types.md) to
facilitate common type transformations. These utilities are available globally.
