// A small syntax highlighter for the code in lessons. No dependency: it splits a snippet into tokens
// ({ type, text }) and the page wraps each one in a <span class="tok-...">. It only has to be good enough
// to make short teaching snippets easy to read, not to parse every corner of a language.
//
// Languages: python, repl, java, jshell, javascript, sql, bash (shell commands and prompts), text (shown as it is).
// Everything the user sees is still the original text, joined back together exactly.

const PYTHON_KEYWORDS = new Set([
  "False", "None", "True", "and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del",
  "elif", "else", "except", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda", "nonlocal",
  "not", "or", "pass", "raise", "return", "try", "while", "with", "yield",
]);
// Soft keywords only count in the places they are used as keywords, so they are handled separately.
const SOFT = new Set(["match", "case"]);

const PYTHON_BUILTINS = new Set([
  "abs", "all", "any", "bool", "bytes", "callable", "chr", "dict", "dir", "divmod", "enumerate", "filter", "float",
  "format", "frozenset", "getattr", "hasattr", "hash", "help", "id", "input", "int", "isinstance", "issubclass",
  "iter", "len", "list", "map", "max", "min", "next", "object", "open", "ord", "pow", "print", "range", "repr",
  "reversed", "round", "set", "setattr", "slice", "sorted", "str", "sum", "super", "tuple", "type", "vars", "zip",
  "Exception", "ValueError", "TypeError", "KeyError", "IndexError", "NameError", "ZeroDivisionError",
  "AttributeError", "ImportError", "OSError", "FileNotFoundError", "RuntimeError", "StopIteration", "self", "cls",
]);

const PY_RULES = [
  ["comment", /#[^\n]*/y],
  ["string", /[rRbBuUfF]{0,2}("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))/y],
  ["string", /[rRbBuUfF]{0,2}"(?:\\.|[^"\\\n])*(?:"|$)/y],
  ["string", /[rRbBuUfF]{0,2}'(?:\\.|[^'\\\n])*(?:'|$)/y],
  ["number", /0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?[jJ]?/y],
  ["decorator", /@[A-Za-z_][\w.]*/y],
  ["word", /[A-Za-z_]\w*/y],
  ["op", /[-+*/%=<>!&|^~:.,;()[\]{}]+/y],
  ["space", /\s+/y],
];

function pythonTokens(code) {
  const tokens = [];
  let i = 0;
  let previousWord = "";
  while (i < code.length) {
    let matched = false;
    for (const [type, rule] of PY_RULES) {
      rule.lastIndex = i;
      const m = rule.exec(code);
      if (!m) continue;
      let kind = type;
      const text = m[0];
      if (type === "word") {
        if (PYTHON_KEYWORDS.has(text)) kind = "keyword";
        else if (previousWord === "def" || previousWord === "class") kind = previousWord === "def" ? "function" : "class";
        else if (SOFT.has(text) && startsStatement(code, i, text)) kind = "keyword";
        else if (PYTHON_BUILTINS.has(text)) kind = "builtin";
        else kind = "plain";
        previousWord = text;
      } else if (type !== "space") {
        previousWord = "";
      }
      tokens.push({ type: kind, text });
      i += text.length;
      matched = true;
      break;
    }
    if (!matched) {
      tokens.push({ type: "plain", text: code[i] });
      i += 1;
    }
  }
  return tokens;
}

// "match" and "case" are keywords only at the start of a line, with a colon in it ("match" ends its line with one).
function startsStatement(code, index, word) {
  const lineStart = code.lastIndexOf("\n", index - 1) + 1;
  if (code.slice(lineStart, index).trim() !== "") return false;
  const lineEnd = code.indexOf("\n", index);
  const line = code.slice(index, lineEnd < 0 ? code.length : lineEnd).trimEnd();
  return word === "match" ? line.endsWith(":") : line.includes(":");
}

const JAVA_KEYWORDS = new Set([
  "abstract", "assert", "boolean", "break", "byte", "case", "catch", "char", "class", "const", "continue",
  "default", "do", "double", "else", "enum", "extends", "final", "finally", "float", "for", "goto", "if",
  "implements", "import", "instanceof", "int", "interface", "long", "native", "new", "package", "private",
  "protected", "public", "return", "short", "static", "strictfp", "super", "switch", "synchronized", "this",
  "throw", "throws", "transient", "try", "void", "volatile", "while", "true", "false", "null",
]);
const JAVA_CONTEXTUAL = new Set([
  "var", "yield", "record", "sealed", "permits", "when", "module", "requires", "exports", "opens",
  "uses", "provides", "to", "with", "transitive", "open",
]);
const JAVA_BUILTINS = new Set([
  "String", "Object", "System", "Math", "StrictMath", "Integer", "Long", "Double", "Float", "Boolean",
  "Character", "Byte", "Short", "Void", "Class", "Thread", "Runnable", "Callable", "Throwable", "Exception",
  "RuntimeException", "Error", "List", "ArrayList", "LinkedList", "Set", "HashSet", "LinkedHashSet",
  "TreeSet", "Map", "HashMap", "LinkedHashMap", "TreeMap", "ConcurrentHashMap", "Queue", "Deque",
  "ArrayDeque", "PriorityQueue", "Optional", "Stream", "Collectors", "Arrays", "Collections", "Objects",
  "Path", "Paths", "Files", "BigDecimal", "BigInteger", "LocalDate", "LocalTime", "LocalDateTime",
  "Instant", "ZonedDateTime", "OffsetDateTime", "Duration", "Period", "DateTimeFormatter", "Clock",
  "CompletableFuture", "ExecutorService", "Executors", "ScopedValue", "AutoCloseable", "StringBuilder",
  "StringBuffer", "Scanner", "Pattern", "Matcher", "HttpClient", "HttpRequest", "HttpResponse",
  "Connection", "PreparedStatement", "ResultSet", "DriverManager", "SQLException", "IOException",
  "IllegalArgumentException", "IllegalStateException", "NullPointerException", "Override", "Deprecated",
  "SuppressWarnings", "FunctionalInterface", "SafeVarargs", "IO",
]);

const JAVA_RULES = [
  ["comment", /\/\/[^\n]*/y],
  ["comment", /\/\*[\s\S]*?(?:\*\/|$)/y],
  ["string", /"""[\s\S]*?(?:"""|$)/y],
  ["string", /"(?:\\.|[^"\\\n])*(?:"|$)/y],
  ["string", /'(?:\\.|[^'\\\n])*(?:'|$)/y],
  ["number", /0[xX][0-9a-fA-F_]+(?:\.[0-9a-fA-F_]+)?(?:[pP][+-]?\d+)?[fFdDlL]?|0[bB][01_]+[lL]?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?[fFdDlL]?/y],
  ["decorator", /@[A-Za-z_][\w.]*/y],
  ["word", /[A-Za-z_$][\w$]*/y],
  ["op", /[-+*/%=<>!&|^~?:.,;()[\]{}]+/y],
  ["space", /\s+/y],
];

function javaTokens(code) {
  const tokens = [];
  let i = 0;
  let previousWord = "";
  while (i < code.length) {
    let matched = false;
    for (const [type, rule] of JAVA_RULES) {
      rule.lastIndex = i;
      const m = rule.exec(code);
      if (!m) continue;
      let kind = type;
      const text = m[0];
      if (type === "word") {
        if (JAVA_KEYWORDS.has(text)) kind = "keyword";
        else if (previousWord === "class" || previousWord === "interface" || previousWord === "enum" || previousWord === "record") kind = "class";
        else if (JAVA_CONTEXTUAL.has(text) && isJavaContextual(code, i, text, previousWord)) kind = "keyword";
        else if (JAVA_BUILTINS.has(text)) kind = "builtin";
        else if (code[i + text.length] === "(") kind = "function";
        else kind = "plain";
        previousWord = text;
      } else if (type !== "space") {
        previousWord = "";
      }
      tokens.push({ type: kind, text });
      i += text.length;
      matched = true;
      break;
    }
    if (!matched) {
      tokens.push({ type: "plain", text: code[i] });
      i += 1;
    }
  }
  return tokens;
}

function isJavaContextual(code, index, word, previousWord) {
  if (word === "var") return /^\s+[A-Za-z_$]/.test(code.slice(index + 3));
  if (word === "yield") {
    const lineStart = code.lastIndexOf("\n", index - 1) + 1;
    return code.slice(lineStart, index).trim() === "";
  }
  if (word === "record" || word === "sealed" || word === "permits" || word === "module" || word === "open") return true;
  if (word === "when") return previousWord === "" || /\)\s*$/.test(code.slice(Math.max(0, index - 40), index));
  const lineStart = code.lastIndexOf("\n", index - 1) + 1;
  return code.slice(lineStart, index).trim() === "" || ["requires", "exports", "opens", "uses", "provides"].includes(previousWord);
}

// Shell snippets: comments, the prompt, the command name, flags, strings and variables.
function bashTokens(code) {
  const tokens = [];
  code.split(/(\n)/).forEach((line) => {
    if (line === "\n") return tokens.push({ type: "space", text: line });
    const comment = line.indexOf(" #") >= 0 ? line.indexOf(" #") + 1 : line.startsWith("#") ? 0 : -1;
    const body = comment >= 0 ? line.slice(0, comment) : line;
    const prompt = body.match(/^(\s*)(\$|>|PS [^>]*>|[A-Z]:\\[^>]*>|>>>)(\s)/);
    let rest = body;
    if (prompt) {
      tokens.push({ type: "plain", text: prompt[1] }, { type: "prompt", text: prompt[2] }, { type: "plain", text: prompt[3] });
      rest = body.slice(prompt[0].length);
    }
    let first = true;
    rest.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) return tokens.push({ type: "space", text: part });
      let type = "plain";
      if (/^["'].*["']?$/.test(part) || part.startsWith('"') || part.startsWith("'")) type = "string";
      else if (/^--?[A-Za-z][\w-]*/.test(part)) type = "flag";
      else if (/^\$\w+|^%\w+%|^\$env:\w+/i.test(part)) type = "variable";
      else if (first) type = "command";
      tokens.push({ type, text: part });
      first = false;
    });
    if (comment >= 0) tokens.push({ type: "comment", text: line.slice(comment) });
  });
  return tokens;
}

// A Python session as typed at the prompt: lines starting with >>> or ... are code, other lines are output.
function replTokens(code) {
  const tokens = [];
  code.split(/(\n)/).forEach((line) => {
    if (line === "\n") return tokens.push({ type: "space", text: line });
    const m = line.match(/^(>>> |\.\.\. |>>>$|\.\.\.$)/);
    if (m) {
      tokens.push({ type: "prompt", text: m[1] });
      pythonTokens(line.slice(m[1].length)).forEach((t) => tokens.push(t));
    } else if (line) tokens.push({ type: "output", text: line });
  });
  return tokens;
}

// A JShell session: lines starting with jshell> or ...> are code, other lines are output.
function jshellTokens(code) {
  const tokens = [];
  code.split(/(\n)/).forEach((line) => {
    if (line === "\n") return tokens.push({ type: "space", text: line });
    const m = line.match(/^(jshell> |\s*\.\.\.> |jshell>$|\s*\.\.\.>$)/);
    if (m) {
      tokens.push({ type: "prompt", text: m[1] });
      javaTokens(line.slice(m[1].length)).forEach((t) => tokens.push(t));
    } else if (line) tokens.push({ type: "output", text: line });
  });
  return tokens;
}

// The text to copy: what you would type, without prompts, and without the output of a session.
export function copyableText(code, language = "python") {
  if (language === "repl") {
    return code.split("\n").filter((line) => /^(>>> |\.\.\. )/.test(line) || line === ">>>" || line === "...").map((line) => line.slice(4)).join("\n");
  }
  if (language === "jshell") {
    return code
      .split("\n")
      .filter((line) => /^(jshell> |\s*\.\.\.> )/.test(line) || line === "jshell>" || /^\s*\.\.\.>$/.test(line))
      .map((line) => line.replace(/^(jshell> |\s*\.\.\.> |jshell>$|\s*\.\.\.>$)/, ""))
      .join("\n");
  }
  if (language === "bash" || language === "shell" || language === "powershell" || language === "cmd") {
    return code.split("\n").map((line) => line.replace(/^(\s*)(\$ |> |PS [^>]*> |[A-Z]:\\[^>]*> )/, "$1")).join("\n");
  }
  return code;
}

const JS_KEYWORDS = new Set([
  "await", "break", "case", "catch", "class", "const", "continue", "debugger", "default", "delete",
  "do", "else", "export", "extends", "false", "finally", "for", "function", "if", "import", "in",
  "instanceof", "let", "new", "null", "of", "return", "static", "super", "switch", "this", "throw",
  "true", "try", "typeof", "undefined", "using", "var", "void", "while", "with", "yield", "async",
]);

const JS_BUILTINS = new Set([
  "Array", "ArrayBuffer", "Atomics", "BigInt", "Boolean", "console", "DataView", "Date", "Error",
  "EvalError", "FinalizationRegistry", "Float64Array", "Function", "globalThis", "Int8Array", "Intl",
  "Iterator", "JSON", "Map", "Math", "Number", "Object", "Promise", "Proxy", "RangeError",
  "ReferenceError", "Reflect", "RegExp", "Set", "SharedArrayBuffer", "String", "Symbol",
  "SyntaxError", "TypeError", "URIError", "WeakMap", "WeakRef", "WeakSet", "window", "document",
  "fetch", "AbortController", "AbortSignal", "setTimeout", "clearTimeout", "setInterval",
  "queueMicrotask", "structuredClone", "parseInt", "parseFloat", "isNaN", "isFinite",
]);

const JS_RULES = [
  ["comment", /\/\/[^\n]*/y],
  ["comment", /\/\*[\s\S]*?(?:\*\/|$)/y],
  ["string", /`(?:\\.|[^`\\])*`/y],
  ["string", /"(?:\\.|[^"\\\n])*(?:"|$)/y],
  ["string", /'(?:\\.|[^'\\\n])*(?:'|$)/y],
  ["number", /0[xX][0-9a-fA-F_]+n?|0[bB][01_]+n?|0[oO][0-7_]+n?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?/y],
  ["decorator", /@[A-Za-z_][\w.]*/y],
  ["word", /#?[A-Za-z_$][\w$]*/y],
  ["op", /[-+*/%=<>!&|^~?:.,;()[\]{}]+/y],
  ["space", /\s+/y],
];

function jsTokens(code) {
  const tokens = [];
  let i = 0;
  let previousWord = "";
  while (i < code.length) {
    let matched = false;
    for (const [type, rule] of JS_RULES) {
      rule.lastIndex = i;
      const m = rule.exec(code);
      if (!m) continue;
      let kind = type;
      const text = m[0];
      if (type === "word") {
        if (JS_KEYWORDS.has(text)) kind = "keyword";
        else if (previousWord === "class" || previousWord === "extends") kind = "class";
        else if (JS_BUILTINS.has(text)) kind = "builtin";
        else if (code[i + text.length] === "(") kind = "function";
        else kind = "plain";
        previousWord = text;
      } else if (type !== "space") {
        previousWord = "";
      }
      tokens.push({ type: kind, text });
      i += text.length;
      matched = true;
      break;
    }
    if (!matched) {
      tokens.push({ type: "plain", text: code[i] });
      i += 1;
    }
  }
  return tokens;
}

const SQL_KEYWORDS = new Set([
  "SELECT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "IS", "NULL", "AS", "ON", "USING",
  "JOIN", "INNER", "LEFT", "RIGHT", "FULL", "OUTER", "CROSS", "NATURAL", "GROUP", "BY",
  "HAVING", "ORDER", "ASC", "DESC", "NULLS", "FIRST", "LAST", "LIMIT", "OFFSET", "FETCH",
  "NEXT", "ROW", "ROWS", "ONLY", "TIES", "WITH", "RECURSIVE", "DISTINCT", "ALL", "ANY",
  "SOME", "EXISTS", "BETWEEN", "LIKE", "ILIKE", "SIMILAR", "TO", "ESCAPE", "CASE", "WHEN",
  "THEN", "ELSE", "END", "FILTER", "OVER", "PARTITION", "RANGE", "GROUPS", "UNBOUNDED",
  "PRECEDING", "FOLLOWING", "CURRENT", "EXCLUDE", "UNION", "INTERSECT", "EXCEPT", "MINUS",
  "VALUES", "INTO", "CREATE", "TABLE", "VIEW", "INDEX", "UNIQUE", "PRIMARY", "KEY",
  "FOREIGN", "REFERENCES", "CONSTRAINT", "CHECK", "DEFAULT", "INSERT", "UPDATE", "SET",
  "DELETE", "DROP", "ALTER", "TRUNCATE", "BEGIN", "COMMIT", "ROLLBACK", "EXPLAIN",
  "ANALYZE", "PLAN", "FOR", "CAST", "TRUE", "FALSE", "ROLLUP", "CUBE", "GROUPING", "SETS",
  "RETURNING", "CYCLE", "SEARCH", "BREADTH", "DEPTH", "CONNECT", "PRIOR", "START", "LEVEL",
  "WITHIN", "IF", "REPLACE", "TEMPORARY", "TEMP", "GENERATED", "ALWAYS", "IDENTITY",
  "CASCADE", "MATERIALIZED", "CONCURRENTLY",
]);

const SQL_BUILTINS = new Set([
  "COUNT", "SUM", "AVG", "MIN", "MAX", "ROW_NUMBER", "RANK", "DENSE_RANK", "NTILE",
  "LAG", "LEAD", "FIRST_VALUE", "LAST_VALUE", "NTH_VALUE", "PERCENT_RANK", "CUME_DIST",
  "STRING_AGG", "GROUP_CONCAT", "LISTAGG", "ARRAY_AGG", "COALESCE", "NULLIF", "NVL",
  "GREATEST", "LEAST", "LOWER", "UPPER", "INITCAP", "TRIM", "LTRIM", "RTRIM",
  "SUBSTRING", "SUBSTR", "SPLIT_PART", "SUBSTRING_INDEX", "INSTR", "POSITION", "LENGTH",
  "CHAR_LENGTH", "REPLACE", "CONCAT", "CONCAT_WS", "REGEXP_REPLACE", "REGEXP_SUBSTR",
  "ROUND", "FLOOR", "CEIL", "CEILING", "ABS", "MOD", "POWER", "SQRT", "EXTRACT",
  "DATE_TRUNC", "DATE_FORMAT", "STR_TO_DATE", "DATEDIFF", "DATE_ADD", "DATE_SUB",
  "TIMESTAMPDIFF", "TRUNC", "TO_DATE", "TO_CHAR", "TO_NUMBER", "MONTHS_BETWEEN",
  "ADD_MONTHS", "GENERATE_SERIES", "NOW", "CURRENT_DATE", "CURRENT_TIMESTAMP",
  "SYSDATE", "SYSTIMESTAMP", "INTERVAL", "DATE", "TIMESTAMP", "INT", "INTEGER",
  "BIGINT", "SMALLINT", "NUMERIC", "DECIMAL", "NUMBER", "FLOAT", "DOUBLE", "REAL",
  "BOOLEAN", "BOOL", "VARCHAR", "VARCHAR2", "CHAR", "TEXT", "NVARCHAR", "DUAL",
  "DBMS_XPLAN", "DISPLAY",
]);

const SQL_RULES = [
  ["comment", /--[^\n]*/y],
  ["comment", /\/\*[\s\S]*?(?:\*\/|$)/y],
  ["string", /'(?:''|[^'])*(?:'|$)/y],
  ["string", /"(?:""|[^"])*(?:"|$)/y],
  ["number", /(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?/y],
  ["word", /[A-Za-z_][\w$]*/y],
  ["op", /[-+*/%=<>!&|^~:.,;()[\]{}]+/y],
  ["space", /\s+/y],
];

function sqlTokens(code) {
  const tokens = [];
  let i = 0;
  while (i < code.length) {
    let matched = false;
    for (const [type, rule] of SQL_RULES) {
      rule.lastIndex = i;
      const m = rule.exec(code);
      if (!m) continue;
      let kind = type;
      const text = m[0];
      if (type === "word") {
        const upper = text.toUpperCase();
        const next = code[i + text.length];
        // Prefer function/builtin when the word is followed by '(' (e.g. REPLACE(), COUNT()).
        if (next === "(" && (SQL_BUILTINS.has(upper) || SQL_KEYWORDS.has(upper))) kind = SQL_BUILTINS.has(upper) ? "builtin" : "function";
        else if (SQL_KEYWORDS.has(upper)) kind = "keyword";
        else if (SQL_BUILTINS.has(upper)) kind = "builtin";
        else if (next === "(") kind = "function";
        else kind = "plain";
      }
      tokens.push({ type: kind, text });
      i += text.length;
      matched = true;
      break;
    }
    if (!matched) {
      tokens.push({ type: "plain", text: code[i] });
      i += 1;
    }
  }
  return tokens;
}

export function highlight(code, language = "python") {
  if (language === "python") return pythonTokens(code);
  if (language === "repl") return replTokens(code);
  if (language === "java") return javaTokens(code);
  if (language === "jshell") return jshellTokens(code);
  if (language === "javascript" || language === "js") return jsTokens(code);
  if (language === "sql") return sqlTokens(code);
  if (language === "bash" || language === "shell" || language === "powershell" || language === "cmd") return bashTokens(code);
  return [{ type: "plain", text: code }];
}
