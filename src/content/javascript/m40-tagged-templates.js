import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m40-tagged-templates",
  n: 154,
  module: 40,
  title: "Tagged template literals and String.raw",
  subtitle: "Tag function signature, String.raw, cooked vs raw strings and practical tag patterns.",
  intro:
    "When you place a function name before a backtick template—``tag`hello ${name}` ``—JavaScript does not concatenate the string first. Instead, it passes the frozen array of static literal pieces and the evaluated expressions separately, letting you sanitize, escape, or transform interpolated values.",
  objectives: [
    "Write tagged template functions `(strings, ...values)`",
    "Distinguish cooked `strings[i]` from `strings.raw[i]` and use `String.raw`",
    "Build safe escaping tags (HTML escaping or parameterized query builders)",
  ],
  parts: [
    part(
      "01",
      "Tag function signature and String.raw",
      3,
      p(
        "A tag function receives `(strings, ...values)` where `strings` has `values.length + 1` elements and a `.raw` array containing the unescaped source text (preserving `\\n`, `\\d`, etc.). `String.raw` is a built-in tag ideal for regex patterns and Windows file paths."
      ),
      code(
        `const winPath = String.raw\`C:\\Users\\ada\\notes.txt\`;
console.log(winPath);

function htmlEscape(strings, ...values) {
  const esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  return strings.reduce(
    (out, str, i) => out + str + (i < values.length ? esc(values[i]) : ""),
    ""
  );
}

const user = "<script>alert(1)</script>";
console.log(htmlEscape\`<p>Hello \${user}</p>\`);`,
        `C:\\Users\\ada\\notes.txt
<p>Hello &lt;script&gt;alert(1)&lt;/script&gt;</p>`
      ),
      note(
        "Tagged templates are cached per call site",
        "The `strings` array passed to a tag function is frozen and cached per template literal site in the source code—allowing libraries like `lit-html` to cache parsed DOM templates with a WeakMap."
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming values.length equals strings.length",
      body: "There is always one more static string piece than interpolated value (`strings.length === values.length + 1`).",
    },
    {
      title: "Forgetting that invalid escapes like `\\u` are undefined in cooked `strings`",
      body: "Since ES2018, invalid escape sequences inside tagged templates produce `undefined` in `strings[i]` while still appearing verbatim in `strings.raw[i]`.",
    },
  ],
  exercises: [
    ex(
      "m40-e2",
      "code",
      "Parameterized SQL tagged template",
      "Write a tag function `sql(strings, ...values)` returning `{ text, params }` where each `${val}` is replaced by `$1`, `$2`, ... and `params` is `[...values]`.",
      `function sql(strings, ...values) {
  // return { text, params } with $1, $2 placeholders
}`,
      `SELECT * FROM users WHERE id = $1 AND active = $2 [ 42, true ]`,
      [
        "Build `text` by joining `strings[i]` with `` `$${i + 1}` `` for `i < values.length`.",
        "Return `{ text, params: values }`.",
      ],
      `export function sql(strings, ...values) {
  let text = "";
  for (let i = 0; i < strings.length; i++) {
    text += strings[i];
    if (i < values.length) text += \`$\${i + 1}\`;
  }
  return { text, params: values };
}

const q = sql\`SELECT * FROM users WHERE id = \${42} AND active = \${true}\`;
console.log(q.text, q.params);`,
      "Separating static SQL structure from user values eliminates SQL injection by construction.",
      {
        starter: `export function sql(strings, ...values) {
  // TODO
}`,
        packCode: `export function sql(strings, ...values) {
  let text = "";
  for (let i = 0; i < strings.length; i++) {
    text += strings[i];
    if (i < values.length) text += \`$\${i + 1}\`;
  }
  return { text, params: values };
}`,
        tests: `const q = ex.sql\`WHERE a = \${10} AND b = \${"x"}\`;
assert.equal(q.text, "WHERE a = $1 AND b = $2");
assert.deepEqual(q.params, [10, "x"]);`,
      }
    ),
  ],
  takeaways: [
    "Tag functions receive `(strings, ...values)` with `strings.length === values.length + 1`.",
    "`strings.raw` preserves raw backslashes; `String.raw` is built in.",
    "Tagged templates are ideal for XSS-safe HTML and parameterized SQL builders.",
  ],
  next: {
    id: "m40-advanced-regex",
    title: "Advanced regex: named captures, lookbehind and Unicode",
    why: "Next, master modern JavaScript RegExp features: named groups, lookbehind, `/v`, `/d`, and `matchAll`.",
  },
});
