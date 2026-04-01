# Agent Instructions

See [README.md](./README.md) for project specification.

Read the following:

- **ALWAYS** follow [Typescript](./reference/typescript.md) conventions.
- This project uses [Deno Runtime](./reference/deno.md)

## Testing Laws

- Tests encode the specification. Code implementations fulfill them.
- Tests are a double-check on correctness, not a mirror of what the code already
  does.
- Correctness means the software does what its stakeholders intended.
- Before writing a new test , **ALWAYS**:
  1. read the specification
  2. explain how the test should assert that program state matches specification
  3. align code to pass the test
  4. consider again, and confirm that a. code aligns with tests b. tests align
     with specification
- Before changing a test, **ALWAYS** use outside-in reasoning:
  1. read the specification
  2. determine how the test should assert that state (actual) matches
     specification (expected)
  3. explain why the test is wrong **without** referencing what the code
     currently does
  4. ask the user to confirm why the test is not conforming with the
     specification
