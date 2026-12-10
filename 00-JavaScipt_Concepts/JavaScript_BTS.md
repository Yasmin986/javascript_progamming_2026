# JavaScript Behind the Scenes: Lectures 94 to 105

## 94. The JavaScript Engine and Runtime

**JavaScript engine:** a program that executes JavaScript code. Every browser has its own. The best known is Google's **V8**, which powers Chrome and Node.js.

**Two parts of every engine:**
- **Call stack:** where code is executed, using execution contexts.
- **Heap:** an unstructured memory pool that stores all the objects the app needs.

**Compilation vs. interpretation** (the computer only understands 0s and 1s, so all code must become machine code):
- **Compilation:** the entire source is converted to machine code at once and written to a portable file. It is executed later, possibly long after (like any app installed on your computer).
- **Interpretation:** an interpreter runs through the code and executes it line by line. Conversion happens just before execution, so reading and running happen together. It is much slower.
- JavaScript used to be purely interpreted. That was fine before, but modern web apps (his example: dragging Google Maps with a 1-second lag) can't accept slow performance.
- **Just-in-time (JIT) compilation:** modern engines compile the entire code to machine code at once and execute it immediately, with no portable file. So saying "JavaScript is interpreted" is no longer really true.

**How JIT works in the engine:**
1. **Parsing:** the code is read and turned into an **AST (Abstract Syntax Tree)**. Each line is split into meaningful pieces (`const`, `function`, and so on) and saved in a tree. This step also checks for syntax errors. His example was `const x = 23`, which becomes a variable declaration of kind const, named x, with value 23. The AST has **nothing to do with the DOM tree**.
2. **Compilation:** the AST is compiled to machine code.
3. **Execution:** it runs right away, in the call stack.
4. **Optimization:** the engine first creates a very unoptimized version so execution starts fast. In the background, the code is optimized and recompiled while the program keeps running, and each optimized version is swapped in without stopping execution. This is why V8 is so fast. Parsing, compiling and optimizing happen in special threads you can't access, separate from the main thread that runs your code.

**JavaScript runtime** (he used the analogy of a big box containing everything needed to use JavaScript). In the browser it contains:
- The **JS engine**, always the heart of a runtime.
- **Web APIs:** DOM, timers, `console.log`, fetch, and so on. These are provided to the engine but are **not part of the JavaScript language**. JS accesses them through the global `window` object.
- **Callback queue:** a data structure holding callback functions ready to execute. Event handlers are callbacks. When an event (like a click) happens, its callback is put into the queue.
- **Event loop:** when the call stack is empty, it takes callbacks from the queue and puts them on the stack. This is how JavaScript's non-blocking concurrency model is implemented. A full lecture on it comes later.

**Node.js runtime:** similar, but with no browser, so no Web APIs. It has **C++ bindings** and a **thread pool** instead. The point is that different runtimes exist.

---

## 95. Execution Contexts and the Call Stack

**How code runs once compiled:** a **global execution context** is created for **top-level code**, meaning code not inside any function. Functions run only when called. His example was the `init` function in the Pig Game project, which had to be called in top-level code.

**What an execution context is:** an environment in which a piece of JavaScript runs. It is a box storing everything needed to run the code, such as local variables and arguments.
- **Pizza analogy:** the pizza is the code, the box is the execution context, and the cutlery and receipt in the box are what you need to "execute" (eat) the pizza.
- There is only **one global execution context** in any project.
- Each function call creates a **new execution context**. Methods too, since they are just functions attached to objects.
- Together, all execution contexts make up the **call stack**.
- After all functions finish, the engine waits for callbacks (like click handlers) provided by the event loop.

**What's inside an execution context:**
1. **Variable environment:** all `let`/`const`/`var` variables, function declarations, and a special **`arguments` object** (all the arguments passed to that function).
2. **Scope chain:** references to variables located outside the current function.
3. **`this` keyword.**

These are generated in a **creation phase**, right before execution.

**Arrow function exception:** arrow functions **don't get their own `arguments` object or `this`**. They use those from their closest regular parent function.

**Simulated creation phase** (his example): the global context holds the `name` declaration, the two function declarations, and `x`. The value of `x` is unknown because it depends on a function call. The first function has `a = 1` and `b`, which needs a call. The second function has `c = 2` and an `arguments` array, for example `[7, 9]`. He noted that values technically become known during execution, not creation, and that this is just an illustration.

**The call stack:** a place where execution contexts are stacked on top of each other to keep track of where we are in execution. The context on **top** is the one running. When it finishes, it is popped off and execution returns to the previous one.
- **Pizza box analogy:** friends' pizza boxes stacked on each other.
- **Walkthrough:**
  1. The global context is pushed.
  2. Variables and functions are declared.
  3. `x = first()` calls the first function, so its context is pushed on top.
  4. Inside it, the second function is called, so its context is pushed. The first function is **paused** (JavaScript has only **one thread**, so only one thing at a time).
  5. The second returns and is popped off. The first resumes, then returns and is popped off.
  6. We are back in global, where the return value is assigned to `x`.
- The global context is removed only when the program truly ends (closing the tab or window).
- Popped contexts may still stay in memory (more on that later).
- **Call stack = a map** that keeps the order of execution from getting lost.

---

## 96. Scope and the Scope Chain

**Scoping** controls how variables are organized and accessed. It answers: *where do variables live, and where can we access them?*

**Lexical scoping:** variable access is controlled by the **placement of functions and blocks in the code**. A function written inside another function can access the parent's variables.

**Key definitions (he separated these carefully):**
- **Scope:** the space or environment in which a variable is declared. For functions, this is the same as the variable environment.
- **Scope of a variable:** the entire region of code where that variable can be accessed.

**Three types of scope:**

| Scope | Details |
|---|---|
| **Global** | Top-level code, outside any function or block. Accessible everywhere. |
| **Function (local)** | Each function (declaration, expression, or arrow) creates one. Variables are accessible only inside it. |
| **Block (ES6)** | Anything inside `{ }`, such as `if` or `for`. Applies to `let` and `const` only. |

- Using a function-scoped variable outside gives a **ReferenceError**. This is why in the Pig Game some variables had to be declared outside `init`.
- **`var` is function-scoped**: it ignores blocks and ends up in the nearest function (or global) scope. In ES5 and before, only global and function scope existed.
- **Functions are block-scoped** from ES6, but **only in strict mode**.
- Block scope was introduced because function scope confuses beginners and is less like other languages.

**The scope chain** (his example: `myName` in global, `age` in the first function, `job` in the second function):
- Every scope has access to all variables of its **outer (parent) scopes**.
- If a variable isn't found in the current scope, the engine looks **up** the chain. This is called **variable lookup**. If it is found nowhere, you get an error.
- Variables are **not copied** between scopes. Lookup just goes up.
- It is a **one-way street**: a scope **never** has access to variables of inner (child) scopes. The chain only goes up, **not down or sideways**.
- In his example, a `let` or `const` variable inside an `if` block is scoped to the block. A `var` variable declared in the same block (`millennial`) belongs to the function scope, so the second function can also access it.
- **Sibling scopes** (a block and another function, both inside the first function) cannot access each other's variables, because neither is written inside the other.
- Global variables are accessible everywhere because the global scope is always at the top of the chain.

**Scope chain vs. call stack** (a question he gets often):
- The scope chain depends on **where functions are written** in the code, not **in what order they were called**.
- Example: `first` calls `second`, which calls `third`. Even though `second` called `third`, `third` **cannot** access `second`'s variables (`b`, `c`), so it gets a ReferenceError. All three are separate functions written at the top level.
- The scope chain gets its variable environments from execution contexts, but the call order is irrelevant to it.
- The scope chain in a scope = all variable environments of all parent scopes added together.

**His summary:** scoping asks where variables live; there are three scope types; only `let`/`const` are block scoped; lexical scoping; the scope chain and variable lookup; it is one-way; and call order does not affect it.

---

## 97. Scoping in Practice

He coded a semi-complex example.

1. **`calcAge(birthYear)`** is a function declaration in global scope. It calculates the age and returns it. A global variable `firstName = 'Jonas'` is declared **after** the function, but logging `firstName` inside `calcAge` works. JavaScript didn't find it in the function scope, so it did a variable lookup in the global scope. Declaring it after the function is fine, because the function body only runs when called, by which time the variable exists.
2. Using an undeclared variable (`lastName`) gives **"lastName is not defined"**.
3. **A nested function `printAge()`** builds an output string using `age` (from the parent `calcAge`), `birthYear` (a parameter, which acts like a normal variable for scoping), and later `firstName` (found after a longer lookup: `printAge` → `calcAge` → global).
4. The scope of `age` is the whole `calcAge` function plus its child scopes. Trying to use `age` or call `printAge` **outside** `calcAge` gives an error.
5. **Block scope experiment:** an `if` block checks whether the birth year is between 1981 and 1996 (millennial).
   - A `const str` declared inside the block is **not accessible outside** it.
   - A `var millennial = true` declared inside the block **is** accessible outside it (it is function-scoped).
6. **Functions in blocks:** an `add(a, b)` function declared in the block can't be called outside it ("add is not defined"). He turned strict mode off to show that it then works, which is why **you should always use strict mode**.
7. **Same name in a child scope:** declaring `const firstName = 'Steven'` inside the block means the block prints "Steven", because the variable is found in the current scope and no lookup is needed. Outside the block it is still "Jonas". They are two different variables that happen to share a name. This is also why different functions can share parameter names.
8. **Reassigning a parent variable** (`output = 'NEW OUTPUT'`, which required changing `output` to `let`) inside the block **does** change the outer variable, because no new variable was created. Declaring `const output = ...` in the block instead makes a separate variable that leaves the outer one untouched.

He said real code shouldn't be this confusing; it was only for demonstration.

---

## 98. Variable Environment: Hoisting and the TDZ

**Hoisting** makes some variables usable before they are declared. The common explanation is that "variables are lifted to the top of their scope", but **behind the scenes** the code is scanned for declarations during the **creation phase** of the execution context, and a property is created in the variable environment for each variable.

| Type | Hoisted? | Initial value | Scope |
|---|---|---|---|
| Function declarations | Yes | The actual function | Block (strict mode only) |
| `var` variables | Yes | `undefined` | Function |
| `let` / `const` | Technically yes, but unusable | Uninitialized (TDZ) | Block |
| Function expressions and arrows | Depends on `var`, `let` or `const` | Same as the variable | Same as the variable |

- **Function declarations** can be used before they appear in the code. This is why that works.
- **`var`** gives `undefined` when used before declaration. This is weird and a common source of bugs, so modern JS almost never uses `var`.
- **`let` and `const`** sit in the **Temporal Dead Zone (TDZ)** from the start of the scope until the line where they are declared. Accessing them there gives a **ReferenceError ("Cannot access 'x' before initialization")**. It is as if the variable doesn't exist.
- A variable that was never declared gives a different error: **"x is not defined"**.
- **Function expressions and arrow functions** are just variables. With `var` they are `undefined` before declaration, and with `let`/`const` they are in the TDZ. This is why you can't use them before writing them.

**Why the TDZ exists:**
1. It makes it easier to **avoid and catch bugs**. Using a variable set to `undefined` before it is declared can cause serious bugs that are hard to find.
2. It makes **`const` work properly**. Const can't be reassigned, so it can't first be `undefined` and later get its real value. It is assigned only when execution reaches the declaration.

**Why hoisting exists at all:** the creator implemented it so function declarations can be used before they are declared. This is essential for techniques such as **mutual recursion**, and some people think it makes code more readable. `var` hoisting is just a **byproduct** of that, and it can't be removed now without breaking the language.

---

## 99. Hoisting and the TDZ in Practice

1. **Variables:** with `var me`, `let job`, `const year`, logging them before the declarations gives `undefined` for `me`, "cannot access 'job' before initialization" for `job`, and the same error for `year`.
2. **Functions:** `addDecl(2, 3)` returns **5** before it is declared. Using `addExpr` or `addArrow` (declared with `const`) before their declaration gives "cannot access before initialization". Changing them to `var` gives a different error, **"addExpr is not a function"**. The variable is hoisted to `undefined`, so you are trying to call `undefined`. The only function you can use early is the function declaration.
3. **A real pitfall (shopping cart example):**
   ```js
   if (!numProducts) deleteShoppingCart();
   var numProducts = 10;
   function deleteShoppingCart() { console.log('All products deleted'); }
   ```
   `numProducts` is `undefined` at that point (a falsy value), so the cart is deleted even though it should be 10 products. In a large codebase this would be a hard-to-find bug.
4. **Best practices (not language rules):**
   - Don't use `var`. Use `const` by default and `let` only if you must reassign.
   - Declare variables at the top of each scope.
   - Declare all functions first and use them after, even function declarations.
5. **`var` and the `window` object:** variables declared with `var` become **properties of the global `window` object** (`x === window.x` is `true`). `let` and `const` do **not** (`y === window.y` is `false`).

---

## 100. The `this` Keyword

`this` is a special variable created for **every execution context** (so every function). It takes the value of the **owner** of the function in which it is used, meaning it "points to" the owner. Its value is **not static**. It depends on **how the function is called**, and is assigned **only when the function is called**.

**Four ways functions get called, plus arrows:**

| How it's called | What `this` is |
|---|---|
| **As a method** (attached to an object) | The object calling the method |
| **Regular function call** (not attached to any object) | `undefined` in strict mode. In sloppy mode it is the `window` object, which is another reason to always use strict mode. |
| **Arrow function** | No own `this`. It uses the **`this` of the surrounding (parent) function**, called **lexical `this`**. |
| **Event listener** | The **DOM element** the handler is attached to |

- Example: in `jonas.calcAge()`, `this` is `jonas`. `this.year` works like `jonas.year`, but is far better for reasons covered later.
- **What `this` is NOT:** it never points to the function itself, and it never points to the function's variable environment. These are common misconceptions.
- Other ways to call functions (the `new` keyword, `call`, `apply`, `bind`) will be covered later.

---

## 101. The `this` Keyword in Practice

1. **Global scope:** `this` is the `window` object.
2. **Regular function (strict mode):** `this` is `undefined`.
3. **Arrow function** called the same way: `this` is `window`. The arrow function has no `this` of its own and picks it up from its parent scope, which is global.
4. **Method:** `jonas.calcAge()` gives `this` = the `jonas` object. `this.year` lets the method use data already in the object, so you don't pass it in again. (The age worked out to 46.)
5. **Method borrowing:** copying the method to another object (`matilda.calcAge = jonas.calcAge`) and calling `matilda.calcAge()` makes `this` point to **Matilda**. `this` points to the object **calling** the method, not the object where the method was written. This is why `this` is dynamic.
6. **Method pulled out of its object:** `const f = jonas.calcAge; f();` fails with "cannot read property 'year' of undefined". `f` is now a regular function call with no owner, so `this` is `undefined`. A subtle difference in code, but a big difference in result.

He left event handler `this` for the Advanced DOM section.

---

## 102. Regular Functions vs. Arrow Functions

**Pitfall 1: arrow function as a method.**
```js
const jonas = {
  firstName: 'Jonas',
  greet: () => console.log(`Hey ${this.firstName}`),
};
jonas.greet(); // "Hey undefined"
```
- An object literal `{ }` is **not a block** and does not create a scope, so the arrow function's parent scope is **global** and `this` is `window`. `window.firstName` doesn't exist, which gives `undefined`. Accessing a missing property gives `undefined`, not an error.
- **With `var firstName = 'Matilda'` in global scope,** the output becomes "Hey Matilda", because `var` creates a property on `window`. This is another reason against `var`.
- **Best practice: never use an arrow function as a method**, even if you don't use `this` in it. Always using a regular function expression for methods means you never have to think about it.

**Pitfall 2: a function inside a method.** Inside `calcAge`, an inner regular function `isMillennial` that uses `this.year` fails because it is a **regular function call**, so its `this` is `undefined`. He doesn't consider this a bug, just how the rules work.

Two solutions:
1. **Pre-ES6:** save `this` in a variable outside the inner function (`const self = this;`, sometimes `that`) and use `self` inside. It works through the scope chain.
2. **ES6 (better):** make the inner function an **arrow function**. It inherits `this` from the parent scope (`calcAge`), where `this` is `jonas`.

**The `arguments` keyword:**
- Only available in **regular functions** (expressions and declarations), **not arrow functions** (using it gives "arguments is not defined").
- It is an array-like object of all passed arguments. A function can receive **more arguments than it has parameters**. They have no names but appear in `arguments`, so you could loop over them and add them all.
- It matters less now because modern JS has a better way to handle multiple parameters (covered later).

---

## 103. Memory Management: Primitives vs. Objects

**Memory management:** how the engine allocates memory for variables and later frees memory that is no longer needed. JavaScript does it **automatically** (unlike C/C++ where developers do it manually), which makes coding easier and reduces bugs like memory leaks.

**Memory lifecycle of every value:**
1. **Allocate** memory when the value is created.
2. **Use** it (read, write, update).
3. **Release** it when no longer needed.

**Where values are stored:**
- **Primitives** (number, string, boolean, undefined, null, symbol, BigInt) are stored in the **call stack**, in the variable environment of the execution context where they were created.
- **Objects** (object literals, arrays, functions, and so on) are stored in the **heap**.
- Variables hold a **reference** (memory address) to the object, and the reference is stored in the stack.
- Exception: engines are sophisticated, so very long strings may be stored in the heap, but this mental model is all you need.

**Walkthrough:**
- `name = 'Jonas'` goes in the global context. `calcAge` creates a new context holding its own primitives (`now`, `x`). When it returns, its context and values are popped off, and `age = 46` is stored in global.
- **Primitive copy:** `newAge = age` copies the value. Changing `newAge` to 47 leaves `age` at 46, because each variable has **its own copy**.
- **Object copy:** `location` holds a reference to the object in the heap. `newLocation = location` copies **only the reference**, so both point to the **same object**. Setting `newLocation.city = 'Lisbon'` also changes `location.city`.
- Functions are objects too, so `calcAge` is stored in the heap (hoisted, so it was there all along), and its variable holds a reference.

---

## 104. Object References in Practice (next lecture, not in screenshot)

1. **Copying with `=` doesn't copy the object.** With `const marriedJessica = jessica; marriedJessica.lastName = 'Davis';`, both objects show "Davis", because they are the same object in the heap.
2. **Why `const` objects can still change:** `const` protects the **reference** (memory address), not the contents. You can change `jessica.age = 30`, but `jessica = { ... }` gives "Assignment to constant variable". With `let` the reassignment would be allowed.
3. **Passing objects into functions:** a `marryPerson(originalPerson, newLastName)` function that changes `originalPerson.lastName` also changes the original, because only the **reference** is passed. This is the more common situation in real code.
4. **Shallow copy with the spread operator:** `const jessicaCopy = { ...jessica }` creates a new object in the heap. Changing `jessicaCopy.lastName` leaves the original alone. (He fixed his own typo, `newLastName`, along the way.)
5. **The problem:** it only copies the **first level**. A nested object or array (like `family: ['Alice', 'Bob']`) is still shared. Pushing 'Mary' and 'John' into `jessicaCopy.family` also appears in the original. This is a **shallow copy**.
6. **Deep copy (deep clone) with `structuredClone`:** `const jessicaClone = structuredClone(jessica)` copies everything, including nested objects. Changes to the clone's family array don't affect the original. It is available in modern browsers. Previously you needed an external library like **Lodash**.

He also mentioned the VS Code shortcut **Ctrl/Cmd + /** to comment out code.

---

## 105. Garbage Collection (final lecture of this section, not in screenshot)

**Releasing memory:**
- **Call stack:** simple. When an execution context pops off the stack, its variable environment (and primitives) are removed. Global variables stay forever, since the global context never goes away.
- **Heap:** complex. The engine uses **garbage collection**, which runs **automatically**. We can't trigger it or control when it happens (it depends on memory use, available memory, engine, and so on). It is like an automatic cleaning service.

**Mark-and-sweep algorithm** (used by all modern engines):
1. **Mark phase:** starting from **roots**, mark every reachable object as alive. Roots include the global execution context, other running execution contexts, **event listeners, active timers, and closures**. Objects reachable from other alive objects are also alive.
2. **Sweep phase:** objects that are **unmarked** (unreachable) are deleted and their memory reclaimed.

**Example:** when a function like `getTasks` finishes and its context pops off, the objects only it referenced become unreachable and are swept in the next run. But an object referenced from the global context (the "red" object) can **never** be collected, so globally defined objects stay forever, even if no longer needed.

**Memory leaks:** an object your app no longer needs but that is **still reachable** from a root, so it is never deleted (like forgetting to throw away old stuff). A major cause is **old, unneeded event listeners and timers** that keep referencing objects.

**How to avoid them:**
- Deactivate timers and event listeners when they are no longer needed, especially if they reference large objects.
- Avoid declaring large objects as global.

He also noted that real memory management is more complex (multiple heaps, generational garbage collection), but this overview is enough.

**Topics he said come later in the course:**
- **Closures:** in "A Closer Look at Functions"
- **Prototypal inheritance:** in the OOP section
- **Event loop in detail:** in "Asynchronous JavaScript"
- **How the DOM works behind the scenes:** in "Advanced DOM and Events"

---

## Quick Revision Table

| # | Topic | One-line takeaway |
|---|---|---|
| 94 | Engine and runtime | Engine = call stack + heap; modern JS uses JIT compilation; runtime = engine + Web APIs + callback queue + event loop |
| 95 | Execution contexts and call stack | Each function call makes a context (variable environment, scope chain, `this`); the stack tracks order |
| 96 | Scope and scope chain | Lexical scoping; lookup goes up only; call order doesn't matter |
| 97 | Scoping in practice | `let`/`const` are block-scoped, `var` is function-scoped, and inner variables can shadow outer ones |
| 98 | Hoisting and TDZ | Function declarations work early, `var` is `undefined`, and `let`/`const` are in the TDZ |
| 99 | Hoisting in practice | Avoid `var`; declare things before using them |
| 100 | `this` keyword | Depends on how the function is called |
| 101 | `this` in practice | Method = the caller, regular call = `undefined`, arrow = parent's `this` |
| 102 | Regular vs. arrow functions | Never use arrows as methods; use arrows for inner functions needing the parent's `this`; `arguments` is regular-only |
| 103 | Primitives vs. objects | Primitives live in the stack; objects live in the heap and variables hold references |
| 104 | Object references in practice | Spread gives a shallow copy; `structuredClone` gives a deep copy |
| 105 | Garbage collection | Mark-and-sweep removes unreachable objects; avoid leaks from listeners, timers, and globals |

