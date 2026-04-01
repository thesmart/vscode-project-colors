# ES2015 Classes in TypeScript

## Fields

- `readonly` fields are assignable only in the constructor.
- `name!: string` — definite assignment assertion, skips init check.

## Constructor & Parameter Properties

- Derived classes must call `super()` before accessing `this`.
- Prefix a constructor param with `public`, `protected`, `private`, or
  `readonly` to auto-declare and assign a class field.

## Methods & Accessors

- A getter with no setter is implicitly `readonly`.
- Setter param type is inferred from getter return type when omitted.
- **When to use accessors:**
  - Default to plain `public` fields for simple data storage.
  - Use `readonly` for fields that should not be reassigned after construction.
  - Use `get`/`set` only when you need extra logic: computed values,
    validation/transformation, side effects (e.g. marking state dirty), or
    enforcing constraints on assignment.

## Visibility Modifiers

| Modifier    | Accessible from      | Inherited | Runtime enforcement    |
| ----------- | -------------------- | --------- | ---------------------- |
| `public`    | everywhere (default) | yes       | no                     |
| `protected` | class & subclasses   | yes       | no (type-check only)   |
| `private`   | declaring class only | no        | no (type-check only)   |
| `#field`    | declaring class only | no        | **yes** (hard private) |

- TS `private`/`protected` are erased at runtime; bracket notation
  (`obj["secret"]`) bypasses them.
- ES `#private` fields are truly private at runtime; use when privacy must
  survive JS interop.
- Cross-instance `private` access is allowed (same class, different instances).
- Derived classes can widen `protected` to `public` but cannot widen `private`.

## Inheritance

- `super()` calls parent constructor, **required** in derived constructors
  before any `this` access.
- `super.method()` calls a parent method from an override.
- Override signatures must be compatible (assignable) with the base.
- `implements` is a type-check only; it does **not** change the class type or
  infer member types.
- `declare` re-declares an inherited field's type without emitting JS (target >=
  ES2022).

## Static Members

- Static members support `public`/`protected`/`private` and are inherited by
  subclasses.
- Cannot use `name`, `length`, `call` as static names (conflict with `Function`
  prototype).
- Static members **cannot** reference class type parameters.

## Abstract Classes

- Cannot instantiate directly; subclasses must implement all `abstract` members.
- Accept abstract-derived constructors with: `(ctor: new () => Base) => void`.

## `this` Type & Guards

- `this` as a return type enables fluent chaining that preserves subclass types.
- `this is Type` in return position acts as a type guard.
- **When to use type guards:** narrow a union or optional type, or
  distinguishing subclass variants in a class hierarchy.

## `this` Context Pitfalls

Methods lose `this` when detached (e.g. passed as a callback). Mitigations:

- Use `.bind()` at the call site when passing a method externally.
- Use a `this` parameter for compile-time enforcement.
- **Avoid arrow function properties** as class methods — they create a new copy
  per instance, cannot use `super`, and break prototype-based patterns.

```ts
// `this` parameter -- type-checked context, prototype-based, supports super
class C {
  name = "C";
  getName(this: C) {
    return this.name;
  }
}

// `.bind()` at the call site
const c = new C();
setTimeout(c.getName.bind(c), 100);
```

## Class Expressions / Mixins

Create a class inline as a value. Used for factory functions, mixins (a function
that takes a base class and returns an anonymous subclass), and scoped/private
classes that don't need to be exported.

```ts
// Mixin pattern
function Timestamped<T extends new (...args: any[]) => any>(Base: T) {
  return class extends Base {
    timestamp = Date.now();
  };
}
```

## Structural Compatibility & `instanceof`

Classes are compared structurally. Two unrelated classes with identical shapes
are interchangeable. Empty classes match any type.

- Use `instanceof` for runtime class identity checks — it walks the prototype
  chain, so it works with inheritance but **not** with structurally compatible
  unrelated classes.
- `instanceof` narrows the type in TypeScript (acts as a type guard).

## Decorators (TS 5.0+)

Stage 3 ES decorators. A decorator is a function that wraps or augments a class
element.

```ts
function logged(target: any, context: ClassMethodDecoratorContext) {
  return function (this: any, ...args: any[]) {
    console.log(`Calling ${String(context.name)}`);
    return target.apply(this, args);
  };
}

class Router {
  @logged
  handleRequest(path: string) {/* ... */}
}
```

- Applies to: classes, methods, accessors, fields, and auto-accessors.
- Executed once at class definition time, not per instance.
- Enable with `"experimentalDecorators": false` (default in TS 5.0+) for stage 3
  decorators, or `"experimentalDecorators": true` for the
  legacy/TypeScript-specific decorator proposal.

## Disposable Classes (TS 5.2+)

Implement `Symbol.dispose` or `Symbol.asyncDispose` for resource cleanup with
`using` declarations.

```ts
class Connection implements Disposable {
  [Symbol.dispose]() {
    this.close();
  }
  close() {/* ... */}
}

{
  using conn = new Connection();
  // conn.close() called automatically when block exits
}
```

- `using` for sync (`Disposable`), `await using` for async (`AsyncDisposable`).
- Cleanup runs when the variable goes out of scope, even on exceptions.

## When to Use Classes

- **Use classes** for stateful objects with behavior, inheritance hierarchies,
  polymorphism via `instanceof`, or when a framework expects them (e.g.
  decorators, DI).
- **Use plain functions/objects** for stateless logic, simple data bags, or when
  you don't need identity checks or inheritance.
