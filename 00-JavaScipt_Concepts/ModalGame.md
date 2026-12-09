# Modal Window Project: Full Walkthrough

## Step 0: What we're building

A **modal window** is the pop-up box you see on many websites, with a dark overlay behind it.

- Three buttons on the page. Clicking **any** of them opens the modal.
- Three ways to close it:
  1. Click the **close (X) button** inside the modal.
  2. Click **outside** the modal, on the dark overlay.
  3. Press the **Esc** key.

It is simpler than it looks, but it teaches the most important skill in DOM manipulation: **working with classes**.

## Step 1: Housekeeping (stopping the old Live Server)

The instructor still had the previous project's Live Server running, so he showed how to stop it:

- Open the terminal menu and pick the first (already running) terminal, the `node` one.
- Press **Ctrl + C** (Ctrl, not Command, even on a Mac). If that fails, click the **trash can icon** to kill the terminal.
- After this, reloading `localhost:8080` shows nothing, because the server is dead.

Then he opened a **new VS Code window** with the starter files for the modal project:

- `index.html`
- `style.css`
- `script.js`
- the Prettier configuration

`script.js` already has `'use strict';` at the top (strict mode, as before).

## Step 2: Understand the HTML and CSS first

**HTML:**
- Three buttons that open the modal.
- A modal `<div>` that **already exists** in the HTML but is hidden because it has the class `hidden`.
- An **overlay** element (the dark layer that hides the background).
- A **close button** inside the modal.

**CSS:** at the bottom of the file, the `.hidden` class only does one thing: `display: none`.

The big idea is that we do **not** create the modal with JavaScript. It is already there. We only **show** and **hide** it by removing and adding the `hidden` class.

## Step 3: Select all the elements at the top

In this project, we select everything we need **once**, at the top of the file, and store each in a variable. That is better than re-selecting the same element again and again, as in the previous project.

```js
'use strict';

const modal = document.querySelector('.modal');
const overlay = document.querySelector('.overlay');
const btnCloseModal = document.querySelector('.close-modal');
```

- The variable names match the class names so they're easy to understand.
- `btnCloseModal`: `btn` stands for button.

## Step 4: Selecting the three "show modal" buttons

The first attempt:

```js
const btnsOpenModal = document.querySelector('.show-modal');
console.log(btnsOpenModal);
```

**Two lessons came out of this:**

1. **A small mistake:** first he typed `.openmodal` and got `null` in the console. `null` means "nothing was found." The actual class is **`show-modal`**, not `open-modal`. If you get `null`, check your selector spelling against the HTML.

2. **The real limitation:** after fixing it, the console showed only **one** button, the first one. `querySelector` returns **only the first match**, even if several elements match.

**The fix is `querySelectorAll`:**

```js
const btnsOpenModal = document.querySelectorAll('.show-modal');
console.log(btnsOpenModal);
```

Now the console shows a **NodeList** containing all three buttons. A NodeList is **like an array, but not exactly an array**. For our purposes, it behaves like one (it has a `length` and you can use `[0]`, `[1]`, and so on).

To see the page, he started Live Server again: open a new terminal and type `live-server`. It opens at `127.0.0.1:8080` (which is localhost).

## Step 5: Looping over the NodeList

To do something for **every** button, we loop:

```js
for (let i = 0; i < btnsOpenModal.length; i++)
  console.log(btnsOpenModal[i].textContent);
```

- `i < btnsOpenModal.length` keeps the loop going until we've gone through all the buttons.
- `btnsOpenModal[i]` is one button **element** in each round.
- `.textContent` reads the text inside it, the same property as in the last project.
- The console printed three text contents, one per button.

**Side note:** there are no curly braces here. Just like an `if/else`, if the loop body is **only one line**, you can skip the `{ }`. That one line runs on every iteration.

This gave us a way to do something for each of several elements with the same class. Next, we make it do real work.

## Step 6: Attaching event listeners to all three buttons

Instead of logging text content, we attach a click handler to each button:

```js
for (let i = 0; i < btnsOpenModal.length; i++)
  btnsOpenModal[i].addEventListener('click', function () {
    console.log('Button clicked');
  });
```

Key points:

- `addEventListener` takes the **event name** (`'click'`) and a **function** to run when it happens.
- The function is **anonymous** (no name), and it's a **function expression**, because it's just a value passed as an argument.
- "Event handler" and "event listener" mean pretty much the same thing.
- **His own mistake:** at first he logged the text of the listener itself, which made no sense. The `console.log` has to go **inside** the handler function.
- Testing it: each click on any button printed "Button clicked", and the count went up (2, 3, 4...). So all three buttons now have their own handler, because we attached them inside the loop.

## Step 7: Showing the modal by removing the `hidden` class

First, he proved the idea by **deleting `hidden` directly in the HTML** and saving. The modal appeared. That is exactly what we'll now do with JavaScript.

```js
modal.classList.remove('hidden');
```

- `modal` is the element we stored earlier.
- `.classList` is a property that has methods for working with classes.
- `.remove('hidden')` removes that class.

**Two tips:**
- You can remove **multiple classes** at once, separated by commas: `classList.remove('hidden', 'other')`.
- **Do not use the dot** inside `classList` methods. Write `'hidden'`, **not** `'.hidden'`. The dot is only for **selectors** (like `querySelector('.hidden')`). Here we are not selecting anything, just passing a class name as a string. (The instructor admits he used to make this mistake himself.)

When he clicked, the modal opened and the inspector showed that the `hidden` class was gone from the modal element. But the overlay was still hidden, so we remove the class from it too:

```js
overlay.classList.remove('hidden');
```

Now both the modal and the overlay appear.

## Step 8: Why use classes instead of setting styles directly?

The instructor compared two ways of doing the same thing.

**With a class (what we do):**
```js
modal.classList.remove('hidden');
```

**By setting styles directly (the old way):**
```js
modal.style.display = 'block';
```

Both work here, but the class way is much better:

- With direct styles, you must remember the **exact property name and value**.
- `hidden` has only one style (`display: none`). Imagine a class with **10 properties**. You'd have to write all 10 in JavaScript and change each value.
- A **class is like a container** holding many CSS properties. Adding or removing the class turns all those styles **on or off at once**.

**Rule of thumb:** if you need to change styles, put them in a CSS class and add or remove the class from JavaScript. This is the main way styles are changed on real websites.

## Step 9: Closing the modal with the close button

We do the opposite: **add** the `hidden` class back.

```js
btnCloseModal.addEventListener('click', function () {
  modal.classList.add('hidden');
  overlay.classList.add('hidden');
});
```

Notes:
- We're only **defining** the function. **JavaScript** calls it later, when a click happens on that button.
- Tested: it closes properly, and it works after opening via any of the three buttons.

## Step 10: Closing by clicking the overlay

Clicking outside the modal should also close it. The overlay covers the outside area, so we listen for clicks on the overlay.

First, just to test, he **copy-pasted** the same code:

```js
overlay.addEventListener('click', function () {
  modal.classList.add('hidden');
  overlay.classList.add('hidden');
});
```

It worked, but he said clearly this is **not a good idea**: we now have the **same code in two places**. We want the same function to run no matter whether you click the close button or the overlay.

## Step 11: Refactoring (the DRY principle)

**Refactoring** means restructuring your code **without changing what it does**. Here we move the repeated code into one **named function**.

```js
const closeModal = function () {
  modal.classList.add('hidden');
  overlay.classList.add('hidden');
};

btnCloseModal.addEventListener('click', closeModal);
overlay.addEventListener('click', closeModal);
```

- `closeModal` is a variable holding a function value (a function expression).
- We write `closeModal` **without parentheses**. If we wrote `closeModal()`, the function would run **immediately** when JavaScript reads that line, which is not what we want. We want it to run **only when the click happens**.
- Benefits: the code is more **DRY** (Don't Repeat Yourself), more **readable**, and more **expressive and declarative**. Reading `btnCloseModal.addEventListener('click', closeModal)` tells you exactly what happens: *when this button is clicked, close the modal*.

He then did the same for the opening code:

```js
const openModal = function () {
  modal.classList.remove('hidden');
  overlay.classList.remove('hidden');
};

for (let i = 0; i < btnsOpenModal.length; i++)
  btnsOpenModal[i].addEventListener('click', openModal);
```

He also deleted the leftover `console.log`. After refactoring, everything still worked the same, which is the point of refactoring.

**Takeaway:** if the same function is needed in several event listeners, define it **once** as a separate function and pass it to each `addEventListener`.

## Step 12: Closing with the Esc key (keyboard events)

This was the third way to close the modal, and a good chance to learn keyboard events.

### 12.1 Where to listen
Keyboard events are **global events**. They don't happen on one specific element. So we listen on the whole **`document`**:

```js
document.addEventListener('keydown', function () {
  console.log('A key was pressed');
});
```

The `document` is a big object with many methods, including `addEventListener`. Listening there means we catch events **anywhere** on the page.

### 12.2 The three keyboard events

| Event | When it fires |
|---|---|
| `keydown` | As soon as you **press** a key down. **The one we usually use.** |
| `keypress` | Fires **continuously** while you keep holding the key |
| `keyup` | When you **lift your finger** off the key |

We use `keydown`. At this point, pressing **any** key (Q, P, Enter, Esc...) printed the same message. That's not what we want, since we only want Esc.

### 12.3 The event object
How do we know **which** key was pressed? JavaScript creates an **event object** every time an event happens. It contains all the information about that event. We can access it by giving our handler function a **parameter**:

```js
document.addEventListener('keydown', function (e) {
  console.log(e);
});
```

- `e` stands for "event." You could call it `event`, `x`, or anything, but `e` is the common choice.
- We don't call this function ourselves. We only **define** it. JavaScript calls it when a `keydown` happens and passes the event object in as the argument.
- Until now we had never looked at the event object. We only listened and reacted.

Logging it showed a **KeyboardEvent**, which looks like the objects we've built ourselves (properties and values). The important property is **`key`**:

- Press Enter, and `key` is `'Enter'`.
- Press Esc, and `key` is `'Escape'`.
- Space, Q, Z, Control, Shift each have their own value.

So we log just `e.key` (dot plus property name, as with any object).

### 12.4 Checking for Escape

```js
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    console.log('Esc was pressed');
  }
});
```

Now other keys do nothing here, and the message appears only for Escape.

### 12.5 Only close if the modal is visible
We want to close the modal only if it's **currently open**. The modal is hidden when it **has** the `hidden` class. So it's visible when it **does not contain** `hidden`.

Here the third class method comes in: **`classList.contains()`**, which checks if an element has a class.

```js
if (e.key === 'Escape') {
  if (!modal.classList.contains('hidden')) {
    closeModal();
  }
}
```

- `!` (**not**) flips the true/false value. Read it as: *"if the modal does NOT contain the hidden class, close it."*
- This time we **do** write `closeModal()` **with parentheses**. We are inside the handler and want to run it right now, when this line is reached. (Earlier we didn't call it because JavaScript was supposed to call it later.)

He tested: with the modal open, pressing Enter did nothing, and pressing Escape closed it.

### 12.6 Combine the two `if` statements
Since both conditions must be true, merge them with `&&` (AND):

```js
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    closeModal();
  }
});
```

It reads: *if the pressed key is Escape **and** the modal is not hidden, close the modal.* Same behavior, cleaner code.

## The Final Code

```js
'use strict';

// 1. Select elements once
const modal = document.querySelector('.modal');
const overlay = document.querySelector('.overlay');
const btnCloseModal = document.querySelector('.close-modal');
const btnsOpenModal = document.querySelectorAll('.show-modal');

// 2. Reusable functions
const openModal = function () {
  modal.classList.remove('hidden');
  overlay.classList.remove('hidden');
};

const closeModal = function () {
  modal.classList.add('hidden');
  overlay.classList.add('hidden');
};

// 3. Open: loop over all three buttons
for (let i = 0; i < btnsOpenModal.length; i++)
  btnsOpenModal[i].addEventListener('click', openModal);

// 4. Close: button and overlay
btnCloseModal.addEventListener('click', closeModal);
overlay.addEventListener('click', closeModal);

// 5. Close: Escape key
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    closeModal();
  }
});
```

## Everything You Learned in This Project

1. **`querySelector`** returns only the first match. **`querySelectorAll`** returns all matches as a NodeList.
2. You can **loop over a NodeList** like an array.
3. A one-line loop or `if` body doesn't need curly braces.
4. **`addEventListener`** attaches a handler. Pass the function **without `()`**, so JavaScript calls it later.
5. **`classList.add / remove / contains`** are the three class methods. No dot in the class name.
6. **Classes beat inline styles**, because one class bundles many CSS properties.
7. **Refactoring and DRY:** put repeated code into one named function and reuse it.
8. **Keyboard events** are global, so use `document`. Use `keydown`.
9. The **event object** (`e`) is passed automatically to your handler, and `e.key` tells you which key was pressed.
10. Use **`!`** to negate and **`&&`** to require several conditions.
11. A `null` result from a selector usually means a typo in the class name.

The instructor's next project is a practice project that reinforces all of this, so it's a good idea to try rebuilding this modal from scratch without looking.