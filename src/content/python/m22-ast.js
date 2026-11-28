// Module 22, Lesson 115: The abstract syntax tree.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m22-ast", n: 115, module: 22,
  title: "The abstract syntax tree: reading and rewriting programs",
  subtitle: "The ast module: parsing, walking, visiting and transforming the tree of a program",
  intro: "Before the compiler produces bytecode, your program exists as a tree. Each node stands for a piece of the program: a function definition, an assignment, an addition, a name. The ast module gives you that tree as ordinary Python objects, which you can read, search and even change. Linters, formatters, test tools and many other programs that work on Python code are built on it.",
  objectives: ["Parse text into a tree with ast.parse", "Describe the main node types, and read their fields", "Walk a tree with ast.walk, and visit chosen nodes with NodeVisitor", "Rewrite a tree with NodeTransformer, and run the result", "Turn a tree back into source with ast.unparse"],
  parts: [
    part("parse", "Parsing and reading a tree", 4,
      p("ast.parse turns source text into a Module node. Its body is a list of statement nodes, and each node has fields that hold its children: a function definition has a name, arguments and a body, an addition has a left and a right side. Every node also remembers the line where it started."),
      code(`import ast

source = """
def add(a, b):
    return a + b

x = add(1, 2)
print(x)
"""
tree = ast.parse(source)

print([type(node).__name__ for node in tree.body])
function = tree.body[0]
print(function.name, [arg.arg for arg in function.args.args], function.lineno)
print(type(function.body[0]).__name__)
print(sorted({type(node).__name__ for node in ast.walk(tree)}))`, `['FunctionDef', 'Assign', 'Expr']
add ['a', 'b'] 2
Return
['Add', 'Assign', 'BinOp', 'Call', 'Constant', 'Expr', 'FunctionDef', 'Load', 'Module', 'Name', 'Return', 'Store', 'arg', 'arguments']`, { filename: "parse_demo.py", note: "The module has three statements: the function, the assignment and the call to print, which is an Expr, a statement that is only an expression. ast.walk visits every node in the tree, and the sorted set shows which kinds there are." }),
      code(`import ast

print(ast.dump(ast.parse("1 + 2", mode="eval").body))
node = ast.parse("a.b", mode="eval").body
print(type(node).__name__, node.attr, node.value.id)`, `BinOp(left=Constant(value=1), op=Add(), right=Constant(value=2))
Attribute b a`, { filename: "dump_demo.py", note: "ast.dump prints a tree as text, and is the quickest way to see what a piece of code looks like to Python. The exact text for names changes a little between versions, so the example uses only constants." }),
    ),
    part("visit", "Visiting chosen nodes", 3,
      p("ast.walk gives every node and no context. A NodeVisitor lets you write a method for each kind of node that you care about, named visit_ and the node type. The visitor walks the tree for you, and calls generic_visit to go on into the children."),
      code(`import ast

class NameFinder(ast.NodeVisitor):
    def __init__(self):
        self.names = []

    def visit_Name(self, node):
        self.names.append(node.id)
        self.generic_visit(node)

tree = ast.parse("def add(a, b):\\n    return a + b\\n\\nx = add(1, 2)\\nprint(x)")
finder = NameFinder()
finder.visit(tree)
print(finder.names)`, "['a', 'b', 'x', 'add', 'print', 'x']", { filename: "visitor_demo.py", note: "Only names that are used or assigned are Name nodes. The parameters a and b of the function are arg nodes, and the function’s own name is a field of the FunctionDef. The two a and b that are found are the ones in the return statement." }),
      p("This is how a linter finds unused names, or a tool counts functions. It reads the program without running it."),
    ),
    part("transform", "Rewriting a tree", 4,
      p("A NodeTransformer is a visitor whose methods return a replacement node. Return the node itself to keep it, a new node to replace it, or None to delete it. After you change a tree, ast.fix_missing_locations fills in the line numbers of new nodes, and compile turns the tree into a code object that you can run."),
      code(`import ast

class DoubleNumbers(ast.NodeTransformer):
    def visit_Constant(self, node):
        if isinstance(node.value, int):
            return ast.copy_location(ast.Constant(node.value * 2), node)
        return node

tree = ast.parse("print(1 + 2)")
tree = DoubleNumbers().visit(tree)
ast.fix_missing_locations(tree)

exec(compile(tree, "<rewritten>", "exec"))
print(ast.unparse(tree))
print(ast.unparse(ast.parse("x=1+2*3")))`, `6
print(2 + 4)
x = 1 + 2 * 3`, { filename: "transform_demo.py", note: "The program 1 + 2 became 2 + 4 before it ran. ast.unparse turns a tree back into source text, with the layout of a formatter, and not that of the original." }),
      warn("Changing code is powerful and hard to read", "Tools that rewrite trees, such as test frameworks that show better assertion messages, use this carefully. In your own code, prefer ordinary functions and decorators, and keep tree rewriting for tools that must see a program’s structure."),
    ),
  ],
  mistakes: [
    t("Forgetting generic_visit", "A visit_ method that does not call it stops the visitor going into the children of that node."),
    t("Not fixing locations after a transform", "New nodes have no line numbers, and compile raises an error. Call ast.copy_location and ast.fix_missing_locations."),
    t("Comparing dump text between Python versions", "The text of a dump changes, for instance in how a Name’s context is shown. Compare node types and fields."),
    t("Parsing text and expecting it to run", "A tree is only a description. Use compile and exec to run one."),
    t("Using regular expressions to read Python code", "Patterns cannot follow nested structure. The tree can."),
  ],
  exercises: [
    ex("predict-walk", "predict", "How many nodes of a kind?", "What does this print?",
      `import ast

tree = ast.parse("a + b + c")
kinds = [type(node).__name__ for node in ast.walk(tree)]
print(kinds.count("Name"), kinds.count("BinOp"))`, "3 2", ["a + b + c is (a + b) + c, so there are two additions."],
      `import ast

tree = ast.parse("a + b + c")
kinds = [type(node).__name__ for node in ast.walk(tree)]
print(kinds.count("Name"), kinds.count("BinOp"))`, "Three names, and two BinOp nodes, one inside the other.", { filename: "e1.py" }),
    ex("predict-unparse", "predict", "Back to text", "What does this print?",
      `import ast

print(ast.unparse(ast.parse("x   =   (1+2)")))`, "x = 1 + 2", ["unparse writes the tree in a standard layout."],
      `import ast

print(ast.unparse(ast.parse("x   =   (1+2)")))`, "The extra spaces and the brackets were not part of the tree, so they are gone.", { filename: "e2.py" }),
    ex("fix-visitor", "fix", "A visitor that stops early", "This should count every function definition, including a nested one, so that it prints 2. It prints 1. Fix it.",
      `import ast

class Counter(ast.NodeVisitor):
    count = 0

    def visit_FunctionDef(self, node):
        self.count += 1

counter = Counter()
counter.visit(ast.parse("def outer():\\n    def inner():\\n        pass"))
print(counter.count)`, "2", ["The visitor must go into the children."],
      `import ast

class Counter(ast.NodeVisitor):
    count = 0

    def visit_FunctionDef(self, node):
        self.count += 1
        self.generic_visit(node)

counter = Counter()
counter.visit(ast.parse("def outer():\\n    def inner():\\n        pass"))
print(counter.count)`, "generic_visit continues into the body, where the inner function is.", { filename: "e3.py", verify: false, reason: "The starting code prints 1 on purpose." }),
    ex("complete-parse", "complete", "Parse one expression", "Replace the underscores with the function that turns text into a tree. It should print BinOp.",
      `import ast

node = ast.___("3 * 4", mode="eval").body
print(type(node).__name__)`, "BinOp", ["It is the first function in the lesson."],
      `import ast

node = ast.parse("3 * 4", mode="eval").body
print(type(node).__name__)`, "mode=\"eval\" gives an Expression node, and its body is the expression.", { filename: "e4.py" }),
    ex("build-functions", "build", "List the functions", "Write function_names(source) that returns the sorted names of all functions defined anywhere in the text, including methods and nested functions. function_names(\"def b(): pass\\nclass C:\\n    def a(self): pass\") is ['a', 'b'].",
      `import ast

def function_names(source):
    ...

print(function_names("def b(): pass\\nclass C:\\n    def a(self): pass"))`, "['a', 'b']", ["ast.walk reaches every node, whatever its depth.", "Test for FunctionDef."],
      `import ast

def function_names(source):
    """Return the sorted names of every function defined in source."""
    tree = ast.parse(source)
    return sorted(node.name for node in ast.walk(tree) if isinstance(node, ast.FunctionDef))

print(function_names("def b(): pass\\nclass C:\\n    def a(self): pass"))`, "Methods are FunctionDef nodes inside a ClassDef, so walking finds them as well. async functions are a separate type, AsyncFunctionDef.", { filename: "e5.py", starter: `import ast\n\n\ndef function_names(source):\n    """Return the sorted names of every function defined in source."""\n    ...`, tests: `def test_names(self):\n    self.assertEqual(ex.function_names("def b(): pass\\nclass C:\\n    def a(self): pass"), ["a", "b"])\n\ndef test_nested(self):\n    self.assertEqual(ex.function_names("def outer():\\n    def inner(): pass"), ["inner", "outer"])\n\ndef test_none(self):\n    self.assertEqual(ex.function_names("x = 1"), [])` }),
    ex("challenge-no-print", "challenge", "Remove the print calls", "Write remove_prints(source) that returns the source text with every statement that is a bare call to print removed, using a NodeTransformer. A function that would be left empty gets pass. remove_prints(\"print('a')\\nx = 1\") is x = 1.",
      `import ast

def remove_prints(source):
    ...

print(remove_prints("print('a')\\nx = 1\\nprint(x)"))`, "x = 1", ["An Expr node whose value is a Call of the name print is the statement to delete.", "Returning None from visit_Expr removes the node."],
      `import ast

class RemovePrints(ast.NodeTransformer):
    def visit_Expr(self, node):
        call = node.value
        if isinstance(call, ast.Call) and isinstance(call.func, ast.Name) and call.func.id == "print":
            return None
        return node

def remove_prints(source):
    """Return source without its bare calls to print."""
    tree = RemovePrints().visit(ast.parse(source))
    for node in ast.walk(tree):
        body = getattr(node, "body", None)
        if isinstance(body, list) and not body:
            body.append(ast.Pass())
    return ast.unparse(ast.fix_missing_locations(tree))

print(remove_prints("print('a')\\nx = 1\\nprint(x)"))`, "A transformer that returns None deletes a node. A body that becomes empty must be given a pass, or the result would not be valid Python.", { filename: "e6.py", starter: `import ast\n\n\ndef remove_prints(source):\n    """Return source without its bare calls to print."""\n    ...`, tests: `def test_removes(self):\n    self.assertEqual(ex.remove_prints("print('a')\\nx = 1\\nprint(x)"), "x = 1")\n\ndef test_keeps_other_calls(self):\n    self.assertEqual(ex.remove_prints("len('a')"), "len('a')")\n\ndef test_empty_function_gets_pass(self):\n    self.assertEqual(ex.remove_prints("def f():\\n    print(1)"), "def f():\\n    pass")` }),
  ],
  takeaways: ["ast.parse turns source into a tree of node objects, each with fields for its children and a line number.", "ast.walk visits every node, and a NodeVisitor has a visit_Type method for each kind that you care about.", "A NodeTransformer returns a replacement for a node, and None removes it. Fix the locations, then compile and run.", "ast.unparse turns a tree back into source, with standard layout.", "Tools that read code, such as linters, read the tree and do not run the program."],
  next: { id: "m22-bytecode", connection: "The tree becomes bytecode in a code object. Next you open one and look at the instructions inside." },
  references: [{ title: "ast: abstract syntax trees", author: "Python Software Foundation", url: "https://docs.python.org/3/library/ast.html", note: "Every node type, NodeVisitor, NodeTransformer and unparse." }],
});
