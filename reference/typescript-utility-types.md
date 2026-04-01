# Utility Types

Utility facilitate common type transformations. These utilities are available
globally.

## `Awaited<Type>`

This type is meant to model operations like `await` in `async` functions, or the
`.then()` method on `Promise`s - specifically, the way that they recursively
unwrap `Promise`s.

##### Example

```ts
type A = Awaited<Promise<string>>;
// string

type B = Awaited<Promise<Promise<number>>>;
// number

type C = Awaited<boolean | Promise<number>>;
// boolean | number
```

## `Partial<Type>`

Constructs a type with all properties of `Type` set to optional. This utility
will return a type that represents all subsets of a given type.

##### Example

```ts
interface Todo {
  title: string;
  description: string;
}

function updateTodo(todo: Todo, fieldsToUpdate: Partial<Todo>) {
  return { ...todo, ...fieldsToUpdate };
}

const todo1 = {
  title: "organize desk",
  description: "clear clutter",
};

const todo2 = updateTodo(todo1, {
  description: "throw out trash",
});
```

## `Required<Type>`

Constructs a type consisting of all properties of `Type` set to required. The
opposite of `Partial`.

##### Example

```ts
interface Props {
  a?: number;
  b?: string;
}

const obj: Props = { a: 5 };

const obj2: Required<Props> = { a: 5 };
```

## `Readonly<Type>`

Constructs a type with all properties of `Type` set to `readonly`, meaning the
properties of the constructed type cannot be reassigned.

##### Example

```ts
interface Todo {
  title: string;
}

const todo: Readonly<Todo> = {
  title: "Delete inactive users",
};

todo.title = "Hello";
```

This utility is useful for representing assignment expressions that will fail at
runtime (i.e. when attempting to reassign properties of a frozen object).

##### `Object.freeze`

```ts
function freeze<Type>(obj: Type): Readonly<Type>;
```

## `Record<Keys, Type>`

Constructs an object type whose property keys are `Keys` and whose property
values are `Type`. This utility can be used to map the properties of a type to
another type.

##### Example

```ts
type CatName = "miffy" | "boris" | "mordred";

interface CatInfo {
  age: number;
  breed: string;
}

const cats: Record<CatName, CatInfo> = {
  miffy: { age: 10, breed: "Persian" },
  boris: { age: 5, breed: "Maine Coon" },
  mordred: { age: 16, breed: "British Shorthair" },
};

cats.boris;
// CatInfo
```

## `Pick<Type, Keys>`

Constructs a type by picking the set of properties `Keys` (string literal or
union of string literals) from `Type`.

##### Example

```ts
interface Todo {
  title: string;
  description: string;
  completed: boolean;
}

type TodoPreview = Pick<Todo, "title" | "completed">;
// { title: string; completed: boolean }

const todo: TodoPreview = {
  title: "Clean room",
  completed: false,
};

todo;
// { title: string; completed: boolean }
```

## `Omit<Type, Keys>`

Constructs a type by picking all properties from `Type` and then removing `Keys`
(string literal or union of string literals). The opposite of `Pick`.

##### Example

```ts
interface Todo {
  title: string;
  description: string;
  completed: boolean;
  createdAt: number;
}

type TodoPreview = Omit<Todo, "description">;
// { title: string; completed: boolean; createdAt: number }

const todo: TodoPreview = {
  title: "Clean room",
  completed: false,
  createdAt: 1615544252770,
};

todo;
// { title: string; completed: boolean; createdAt: number }

type TodoInfo = Omit<Todo, "completed" | "createdAt">;
// { title: string; description: string }

const todoInfo: TodoInfo = {
  title: "Pick up kids",
  description: "Kindergarten closes at 5pm",
};

todoInfo;
// { title: string; description: string }
```

## `Exclude<UnionType, ExcludedMembers>`

Constructs a type by excluding from `UnionType` all union members that are
assignable to `ExcludedMembers`.

##### Example

```ts
type T0 = Exclude<"a" | "b" | "c", "a">;
// "b" | "c"
type T1 = Exclude<"a" | "b" | "c", "a" | "b">;
// "c"
type T2 = Exclude<string | number | (() => void), Function>;
// string | number

type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; x: number }
  | { kind: "triangle"; x: number; y: number };

type T3 = Exclude<Shape, { kind: "circle" }>;
// { kind: "square"; x: number } | { kind: "triangle"; x: number; y: number }
```

## `Extract<Type, Union>`

Constructs a type by extracting from `Type` all union members that are
assignable to `Union`.

##### Example

```ts
type T0 = Extract<"a" | "b" | "c", "a" | "f">;
// "a"
type T1 = Extract<string | number | (() => void), Function>;
// () => void

type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; x: number }
  | { kind: "triangle"; x: number; y: number };

type T2 = Extract<Shape, { kind: "circle" }>;
// { kind: "circle"; radius: number }
```

## `NonNullable<Type>`

Constructs a type by excluding `null` and `undefined` from `Type`.

##### Example

```ts
type T0 = NonNullable<string | number | undefined>;
// string | number
type T1 = NonNullable<string[] | null | undefined>;
// string[]
```

## `Parameters<Type>`

Constructs a tuple type from the types used in the parameters of a function type
`Type`.

For overloaded functions, this will be the parameters of the _last_ signature;
see Inferring Within Conditional Types.

##### Example

```ts
declare function f1(arg: { a: number; b: string }): void;

type T0 = Parameters<() => string>;
// []
type T1 = Parameters<(s: string) => void>;
// [s: string]
type T2 = Parameters<<T>(arg: T) => T>;
// [arg: unknown]
type T3 = Parameters<typeof f1>;
// [arg: { a: number; b: string }]
type T4 = Parameters<any>;
// unknown[]
type T5 = Parameters<never>;
// never
type T6 = Parameters<string>;
// never
type T7 = Parameters<Function>;
// unknown[]
```

## `ConstructorParameters<Type>`

Constructs a tuple or array type from the types of a constructor function type.
It produces a tuple type with all the parameter types (or the type `never` if
`Type` is not a function).

##### Example

```ts
// @strict: false
type T0 = ConstructorParameters<ErrorConstructor>;
// [message?: string]
type T1 = ConstructorParameters<FunctionConstructor>;
// string[]
type T2 = ConstructorParameters<RegExpConstructor>;
// [pattern: string | RegExp, flags?: string]
class C {
  constructor(a: number, b: string) {}
}
type T3 = ConstructorParameters<typeof C>;
// [a: number, b: string]
type T4 = ConstructorParameters<any>;
// unknown[]
type T5 = ConstructorParameters<Function>;
// never
```

## `ReturnType<Type>`

Constructs a type consisting of the return type of function `Type`.

For overloaded functions, this will be the return type of the _last_ signature;
see Inferring Within Conditional Types.

##### Example

```ts
declare function f1(): { a: number; b: string };

type T0 = ReturnType<() => string>;
// string
type T1 = ReturnType<(s: string) => void>;
// void
type T2 = ReturnType<<T>() => T>;
// unknown
type T3 = ReturnType<<T extends U, U extends number[]>() => T>;
// number[]
type T4 = ReturnType<typeof f1>;
// { a: number; b: string }
type T5 = ReturnType<any>;
// any
type T6 = ReturnType<never>;
// never
type T7 = ReturnType<string>;
// never
type T8 = ReturnType<Function>;
// unknown
```

## `InstanceType<Type>`

Constructs a type consisting of the instance type of a constructor function in
`Type`.

##### Example

```ts
// @strict: false
class C {
  x = 0;
  y = 0;
}

type T0 = InstanceType<typeof C>;
// C
type T1 = InstanceType<any>;
// any
type T2 = InstanceType<never>;
// never
type T3 = InstanceType<string>;
// never
type T4 = InstanceType<Function>;
// object
```

## `NoInfer<Type>`

Blocks inferences to the contained type. Other than blocking inferences,
`NoInfer<Type>` is identical to `Type`.

##### Example

```ts
function createStreetLight<C extends string>(
  colors: C[],
  defaultColor?: NoInfer<C>,
) {
  // ...
}

createStreetLight(["red", "yellow", "green"], "red"); // OK
createStreetLight(["red", "yellow", "green"], "blue"); // Error
```

## `ThisParameterType<Type>`

Extracts the type of the `this` parameter for a function type, or `unknown` if
the function type has no `this` parameter.

##### Example

```ts
function toHex(this: Number) {
  return this.toString(16);
}

function numberToString(n: ThisParameterType<typeof toHex>) {
  return toHex.apply(n);
}
```

## `OmitThisParameter<Type>`

Removes the `this` parameter from `Type`. If `Type` has no explicitly declared
`this` parameter, the result is simply `Type`. Otherwise, a new function type
with no `this` parameter is created from `Type`. Generics are erased and only
the last overload signature is propagated into the new function type.

##### Example

```ts
function toHex(this: Number) {
  return this.toString(16);
}

const fiveToHex: OmitThisParameter<typeof toHex> = toHex.bind(5);

console.log(fiveToHex());
```

## `ThisType<Type>`

This utility does not return a transformed type. Instead, it serves as a marker
for a contextual `this` type. Note that the `noImplicitThis` flag must be
enabled to use this utility.

##### Example

```ts
// @noImplicitThis: true
type ObjectDescriptor<D, M> = {
  data?: D;
  methods?: M & ThisType<D & M>; // Type of 'this' in methods is D & M
};

function makeObject<D, M>(desc: ObjectDescriptor<D, M>): D & M {
  let data: object = desc.data || {};
  let methods: object = desc.methods || {};
  return { ...data, ...methods } as D & M;
}

let obj = makeObject({
  data: { x: 0, y: 0 },
  methods: {
    moveBy(dx: number, dy: number) {
      this.x += dx; // Strongly typed this
      this.y += dy; // Strongly typed this
    },
  },
});

obj.x = 10;
obj.y = 20;
obj.moveBy(5, 5);
```

In the example above, the `methods` object in the argument to `makeObject` has a
contextual type that includes `ThisType<D & M>` and therefore the type of `this`
in methods within the `methods` object is
`{ x: number, y: number } & { moveBy(dx: number, dy: number): void }`. Notice
how the type of the `methods` property simultaneously is an inference target and
a source for the `this` type in methods.

The `ThisType<T>` marker interface is simply an empty interface declared in
`lib.d.ts`. Beyond being recognized in the contextual type of an object literal,
the interface acts like any empty interface.

## Intrinsic String Manipulation Types

### `Uppercase<StringType>`

### `Lowercase<StringType>`

### `Capitalize<StringType>`

### `Uncapitalize<StringType>`
