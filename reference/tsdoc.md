# TSDoc — TypeScript Doc Comments

Use TSDoc (`/** */`) for all exported declarations, or (sparingly) anything
especially helpful for context that end-users should know. Omit types in tags —
TypeScript infers them. Use `@typeParam` (not `@template`). Supports CommonMark
in comment bodies.

## Comment Order

Summary → `@remarks` → block tags (`@param`, `@returns`, `@throws`, etc.) →
modifier tags.

## When to Use Each Tag

**Always** for exported functions/methods/constructors:

- `@param name - desc` — every parameter.
- `@returns desc` — if return value is non-void and non-obvious from the name.
- `@typeParam T - desc` — every generic type parameter.

**Always** for exported types/interfaces/classes:

- Summary sentence — what it represents, not how it's implemented.
- `{@link Foo}` in summary/remarks — cross-reference collaborating types.

**When needed:**

- `@remarks` — design rationale, usage patterns, trade-offs. Skip if the summary
  says it all.
- `@throws {ErrorType} desc` — only document exceptions callers should handle.
- `@defaultValue` — only when not obvious from the code (e.g.
  `timeout?: number`).
- `@see` — related API items or external resources that aid understanding.
- `@deprecated desc` — include migration path: what to use instead.
- `@example` — only when usage pattern is non-obvious or the API is complex.
- `@privateRemarks` — design decisions, tech debt, constraints for maintainers.
  Omitted from public docs.

**Don't document:**

- Obvious getters/setters, trivial boolean flags, or self-evident one-liners.
- Types in tags — write `@param name - desc`, not `@param {string} name - desc`.

## Release Stage Modifiers

One per declaration. Inherited by members from containing class/interface.

`@public` · `@beta` (alias: `@experimental`) · `@alpha` · `@internal`

Use `@internal` for implementation details not meant for consumers. Use
`@alpha`/`@beta` only when the project uses staged API releases.

## Declaration References

```ts
{@link ClassName.method}             // member
{@link package-name#ClassName}       // cross-package
```

## Comprehensive Example

```ts
/**
 * Merge two sorted arrays into a single sorted array.
 *
 * @remarks
 * Two-pointer approach — O(n+m) time, O(n+m) space.
 * Both inputs must already be sorted ascending.
 * See {@link sort} for producing sorted input.
 *
 * @privateRemarks
 * Chose merge over concat+sort to guarantee stable O(n+m).
 * If we add a `compareFn` param later, update {@link BinaryHeap} too.
 *
 * @param a - First sorted array.
 * @param b - Second sorted array.
 * @returns A new sorted array containing all elements.
 * @throws {TypeError} If either argument is not an array.
 */
export function mergeSorted<T>(a: T[], b: T[]): T[] {
  /* ... */
}

/**
 * Configuration for the HTTP client.
 *
 * @remarks
 * Passed to {@link HttpClient.constructor}. Immutable after construction.
 */
export interface HttpClientConfig {
  /** Base URL prepended to all relative request paths. */
  baseUrl: string;

  /**
   * Request timeout in milliseconds.
   * @defaultValue 30000
   */
  timeout?: number;
}
```
