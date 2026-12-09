# JavaScript Concepts in Simple Words

## 1. The DOM (Document Object Model)

- The **DOM** is a tree-like copy of your HTML page that the browser builds automatically when the page loads. Every HTML element becomes an object (a "node") in this tree.
- It works like a family tree: **parent, child, and sibling** elements.
- The **`document`** object sits at the top and is the entry point. You need it to select elements (e.g. `document.querySelector()`).
- Text and comments are nodes too. Whatever is in the HTML is also in the DOM.
- **Important:** The DOM is *not* part of JavaScript itself. It belongs to the **Web APIs**, which are libraries the browser gives JavaScript for free (DOM, timers, fetch, etc.). Browsers follow an official DOM specification, so it works the same everywhere.

## 2. JavaScript Overview (the "big sentence" unpacked)

| Term | Simple meaning |
|---|---|
| **High-level** | You don't manage memory or hardware yourself. Easier, but a bit slower than languages like C. |
| **Garbage-collected** | The engine automatically cleans up unused objects from memory. |
| **Interpreted / JIT compiled** | Your code is converted into machine code (0s and 1s) so the computer can run it. |
| **Multi-paradigm** | You can code in different styles: procedural, object-oriented, or functional. |
| **Prototype-based OOP** | Objects inherit methods from a "blueprint" (prototype). That's why arrays can use `.push()`. |
| **First-class functions** | Functions are treated like normal values. You can pass them into or return them from other functions. |
| **Dynamic (dynamically typed)** | You don't declare variable types. Types are figured out at runtime and can change. (TypeScript adds types.) |
| **Single-threaded** | It can only do one thing at a time. |
| **Non-blocking event loop** | Long tasks (like fetching data) run in the background and return when done, so the page doesn't freeze. |

## 3. JavaScript Engine and Runtime

**Engine** = a program that runs JavaScript code (e.g. Google's **V8**, used in Chrome and Node.js). It has two parts:
- **Call stack:** where your code actually runs.
- **Heap:** memory storage for objects.

**Compilation vs. interpretation:**
- *Compilation:* the whole code is converted to machine code first, then run later.
- *Interpretation:* the code is converted and run line by line, at the same time. Slow.
- *Just-in-time (JIT) compilation:* modern JavaScript uses this. The whole code is compiled and run immediately, which is much faster.

**How the engine processes code:**
1. **Parse:** read the code and build an **AST** (abstract syntax tree). It also checks for syntax errors. (The AST has nothing to do with the DOM tree.)
2. **Compile** to machine code and **execute** right away.
3. **Optimise:** a rough version runs first for speed, then gets improved in the background without stopping the program.

**JavaScript runtime** = a "box" with everything needed to run JavaScript. In the browser it contains:
- the **engine**
- **Web APIs** (DOM, timers, console, etc.)
- the **callback queue:** a waiting line of callback functions (like click handlers)
- the **event loop:** moves callbacks from the queue to the call stack when the stack is empty

Node.js is a runtime too, but it has C++ bindings and a thread pool instead of Web APIs.

## 4. Building the Modal Window (DOM Manipulation in Practice)

**Selecting elements**
- Select everything you need at the top of the file and store it in variables, so you can reuse them.
- `querySelector('.class')` selects only the **first** match.
- `querySelectorAll('.class')` selects **all** matches and returns a **NodeList** (array-like), which you can loop through.

**Event listeners**
- `element.addEventListener('click', function)` runs a function when the event happens.
- Pass the function **without parentheses** (`closeModal`, not `closeModal()`). You are telling JavaScript to call it later, not now.

**Working with classes** (the main way to change how a page looks)
- `element.classList.remove('hidden')` removes a class (shows the element).
- `element.classList.add('hidden')` adds a class (hides the element).
- `element.classList.contains('hidden')` checks if the class is present.
- Don't use the dot (`.`) in these methods, only in selectors.
- **Why use classes?** A class bundles many CSS styles together. Adding or removing one class switches them all on or off, which is easier than setting each style in JavaScript.

**Refactoring (DRY principle)**
- Don't repeat code. Put shared code into a named function (`openModal`, `closeModal`) and reuse it in several event listeners. This makes code cleaner and more readable.

**Keyboard events**
- Keyboard events are **global**, so you listen on the whole `document`.
- Three types: `keydown` (key pressed, most commonly used), `keypress` (fires continuously while held), `keyup` (key released).
- When an event happens, JavaScript creates an **event object** and passes it to your handler function. Name it with a parameter, usually `e`.
- `e.key` tells you which key was pressed (e.g. `'Escape'`).
- Example logic: *if the key is Escape AND the modal is not hidden, close it.*

```js
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    closeModal();
  }
});
```

## Key Takeaways

1. The **DOM** connects HTML and JavaScript, but it comes from the browser, not the language itself.
2. JavaScript is flexible: high-level, dynamic, single-threaded, and uses JIT compilation for speed.
3. The **event loop** lets a single-threaded language handle long tasks without freezing.
4. Changing **classes** is the standard way to change the look of elements.
5. Reuse functions instead of copying code.
6. The **event object** gives details about what happened (like which key was pressed).