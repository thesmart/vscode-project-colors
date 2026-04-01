# Deno Testing

Deno ships with a built-in test runner using the `Deno.test()` API. For
assertions, use `@std/assert` or `@std/expect`.

## Running tests

Run all tests in the current directory and subdirectories:

```sh
deno test
# Run tests in specific files:
deno test src/a.test.ts src/b.test.ts
# Run tests matching a glob pattern:
deno test src/*.test.ts
# Run tests whose name matches a string or pattern:
deno test --filter "database"
deno test --filter "/^connect.*/"
# Skip type-checking:
deno test --no-check
```

## Permissions

Tests run with the same permission model as `deno run`. Grant permissions for
your test suite:

```sh
deno test --allow-read --allow-net
```

## Watch mode

Re-run tests automatically when files change:

```sh
deno test --watch
```

## Parallel execution

Run test files across multiple worker threads:

```sh
deno test --parallel
```

By default, `--parallel` uses the number of available CPUs. Use `DENO_JOBS=<N>`
to control the number of threads:

```sh
DENO_JOBS=4 deno test --parallel
```

## Reporters

Choose an output format with `--reporter`:

```sh
deno test --reporter=dot
deno test --reporter=tap
```

Write a JUnit XML report for CI systems:

```sh
deno test --junit-path=report.xml
```

## Randomize order

Shuffle the order tests run in to catch hidden dependencies between tests:

```sh
deno test --shuffle
```

## Leak detection

Trace the source of leaked async operations, timers, or resources:

```sh
deno test --trace-leaks
```

## Testing code in documentation

Deno supports both type-checking evaluating your documentation examples:

```sh
deno test --doc
```

Will test this documentation:

````ts
/**
 * # Examples
 *
 * ```ts
 * const x = 42;
 * ```
 */
````

The triple backticks mark the start and end of code blocks, the language is
determined by the language identifier attribute which may be any of the
following:

- `js`
- `javascript`
- `mjs`
- `cjs`
- `jsx`
- `ts`
- `typescript`
- `mts`
- `cts`
- `tsx`

If no language identifier is specified then the language is inferred from media
type of the source document that the code block is extracted from.

Another attribute supported is `ignore`, which tells the test runner to skip
type-checking the code block.

````ts
/**
 * # Does not pass type check
 *
 * ```typescript ignore
 * const x: string = 42;
 * ```
 */
````

If this example was in a file named foo.ts, running `deno test --doc foo.ts`
will extract this example, and then both type-check and evaluate it as a
standalone module living in the same directory as the module being documented.

To document your exports, import the module using a relative path specifier:

````ts
/**
 * # Examples
 *
 * ```ts
 * import { foo } from "./foo.ts";
 * ```
 */
export function foo(): string {
  return "foo";
}
````

## Mocking

The package `@std/testing` provides for mocking data for testing.

### Spying

In the following example we will test a function called `saveUser()`:

```ts
import { assertEquals } from "jsr:@std/assert";
import { assertSpyCalls, spy } from "jsr:@std/testing/mock";

// Define types for better code quality
interface User {
  name: string;
}

interface Database {
  save: (user: User) => Promise<User & { id: number }>;
}

// Function to test
function saveUser(
  user: User,
  database: Database,
): Promise<User & { id: number }> {
  return database.save(user);
}

// Test with a mock
Deno.test("saveUser calls database.save", async () => {
  // Create a mock database with a spy on the save method
  const mockDatabase = {
    save: spy((user: User) => Promise.resolve({ id: 1, ...user })),
  };

  const user: User = { name: "Test User" };
  const result = await saveUser(user, mockDatabase);

  // Verify the mock was called correctly
  assertSpyCalls(mockDatabase.save, 1);
  assertEquals(mockDatabase.save.calls[0].args[0], user);
  assertEquals(result, { id: 1, name: "Test User" });
});
```

Here's how to clear a spy with the `using` keyword:

```ts
import { assertEquals } from "jsr:@std/assert";
import { assertSpyCalls, spy } from "jsr:@std/testing/mock";

const calculator = {
  add: (a: number, b: number) => a + b,
  multiply: (a: number, b: number) => a * b,
};

Deno.test("spy cleanup example", () => {
  using addSpy = spy(calculator, "add");
  try
    // ... asserts ...
   finally {
    addSpy.restore();
  }
});

Deno.test("spy using example", () => {
  // The spy will automatically be restored when it goes out of scope
  using addSpy = spy(calculator, "add");
  // No need for try/finally blocks - the spy will be restored automatically
});
```

### Stubbing

Stubs replace the original implementation to return mock data.

```ts
import { assertEquals } from "jsr:@std/assert";
import { Stub, stub } from "jsr:@std/testing/mock";

const originalEnv = Deno.env.get;

Deno.test("some test", () => {
  // Stub environment
  using envStub = stub(Deno.env, "get", (key: string) => {
    if (key === "ENVIRONMENT") return "production";
    return originalEnv.call(Deno.env, key);
  });
  // No need for try/finally blocks - the stub will be restored automatically
});
```

### Faking time

Time-dependent code produce different results based on when the test runs.
**ALWAYS** use `FakeTime`:

```ts
import { assertEquals } from "jsr:@std/assert";
import { FakeTime } from "jsr:@std/testing/time";

// Function that depends on the current time
function isWeekend(): boolean {
  const date = new Date();
  const day = date.getDay();
  return day === 0 || day === 6; // 0 is Sunday, 6 is Saturday
}

Deno.test("time-dependent tests", () => {
  using fakeTime = new FakeTime();

  // Create a fake time starting at a specific date (a Monday)
  using mockedTime: FakeTime = fakeTime(new Date("2023-05-01T12:00:00Z"));

  // Test with the mocked Monday
  assertEquals(isWeekend(), false);

  // Move time forward to Saturday
  mockedTime.tick(5 * 24 * 60 * 60 * 1000); // Advance 5 days
  assertEquals(isWeekend(), true);

  // No need for try/finally blocks - time will be restored automatically
});
```
