import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m28-event-model",
  n: 104,
  module: 28,
  title: "The event model: addEventListener and the Event object",
  subtitle: "addEventListener, removeEventListener, event types and the Event object properties.",
  intro:
    "Every user interaction—click, input, submit, keydown, pointerdown—dispatches an Event object to registered listeners. Unlike inline HTML attributes (onclick='...') or single-slot properties (btn.onclick = ...), addEventListener allows multiple independent handlers and clean options.",
  objectives: [
    "Register and remove listeners cleanly with addEventListener / removeEventListener",
    "Inspect key Event properties: type, target, currentTarget, key, and defaultPrevented",
    "Explain why removeEventListener requires the exact same function reference",
  ],
  parts: [
    part(
      "01",
      "addEventListener and the Event object",
      3,
      p(
        "`target.addEventListener(type, handler, options)` registers `handler` without overwriting other listeners for the same event. When the event fires, the browser passes an `Event` (or `MouseEvent`/`KeyboardEvent`) object as the first argument."
      ),
      code(
        `const btn = document.querySelector("#save-btn");

function onSave(event) {
  console.log(event.type);          // "click"
  console.log(event.target);        // deepest element clicked (e.g. <span> inside <button>)
  console.log(event.currentTarget); // #save-btn (where listener is attached)
}

btn.addEventListener("click", onSave);`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      ),
      note(
        "target vs currentTarget",
        "If a <button> contains an <svg> icon and the user clicks the icon, event.target is the <svg>, while event.currentTarget is the <button>."
      )
    ),
    part(
      "02",
      "Removing listeners cleanly",
      2,
      p(
        "`removeEventListener(type, handler)` only works if you pass the **exact same function reference** you passed to `addEventListener`. Passing an anonymous arrow function twice creates two different functions and never removes the listener."
      ),
      warn(
        "Don't pass inline arrow functions if you plan to removeEventListener",
        "Either store the named handler function in a variable or pass `{ signal: controller.signal }` to remove listeners via AbortController."
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling removeEventListener with a new inline function",
      body: "btn.removeEventListener('click', () => handle()) does nothing because it creates a brand-new function identity.",
    },
    {
      title: "Using `this` inside an arrow-function event listener",
      body: "Regular function listeners bind `this` to event.currentTarget; arrow functions inherit `this` from the enclosing scope. Prefer `event.currentTarget` so both work identically.",
    },
  ],
  exercises: [
    ex(
      "m28-e1",
      "code",
      "Submit handler with validation",
      "Write `attachFormHandler(form, onValidSubmit)` that listens for `'submit'`, calls `event.preventDefault()`, reads `form.elements.email.value.trim()`, and calls `onValidSubmit(email)` only when `email.includes('@')`.",
      `function attachFormHandler(form, onValidSubmit) {
  // prevent default form navigation and validate email
}`,
      undefined,
      [
        "Call `event.preventDefault()` at the start of the `'submit'` handler.",
        "Read `const email = form.elements.email.value.trim();` and check `if (email.includes('@')) onValidSubmit(email)`.",
      ],
      `function attachFormHandler(form, onValidSubmit) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = form.elements.email.value.trim();
    if (email.includes("@")) {
      onValidSubmit(email);
    }
  });
}`,
      "Calling event.preventDefault() stops the browser from reloading the page on form submission.",
      { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "addEventListener supports multiple handlers and options without overwriting existing ones.",
    "event.target is the clicked origin; event.currentTarget is the element running the handler.",
    "Prefer event.currentTarget over `this` so arrow and regular handlers behave consistently.",
  ],
  next: {
    id: "m28-bubbling-and-delegation",
    title: "Event bubbling, capturing and delegation",
    why: "Next, trace how events travel down and up the DOM tree and use delegation for dynamic lists.",
  },
});
