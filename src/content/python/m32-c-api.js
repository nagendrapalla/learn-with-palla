// Module 32, Lesson 166: Crossing into C.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m32-c-api", n: 166, module: 32,
  title: "Crossing into C: ctypes, memoryview and what an extension module is",
  subtitle: "Calling C libraries with ctypes, C types and structures, sharing memory with memoryview and the buffer protocol, and an introduction to the C API",
  intro: "CPython is written in C, and a large part of the Python world, from NumPy to database drivers, is C underneath. This lesson is an introduction to the boundary. You will call a function in the C library without writing any C, with ctypes. You will see how to share memory between Python and C code without copying, with memoryview. And you will learn what an extension module is, and what the C API gives you, so that you know when and how to reach for it.",
  objectives: ["Call a function in a shared library with ctypes, declaring argument and result types", "Describe C structures with ctypes.Structure", "Use memoryview to share and slice bytes without copying", "Explain what an extension module is and what the C API provides", "Choose between ctypes, Cython, cffi and a hand-written extension"],
  parts: [
    part("ctypes", "ctypes: calling C", 4,
      p("ctypes loads a shared library and lets you call its functions from Python. Always tell it the types: set argtypes and restype, because without them every argument is passed as an integer and the result is read as an int, which is wrong for most functions. The C types are available as ctypes.c_int, c_double, c_char_p and so on, and their sizes are the sizes of the machine."),
      code(`import ctypes
import ctypes.util

libc = ctypes.CDLL(ctypes.util.find_library("c"))
libc.abs.argtypes = [ctypes.c_int]
libc.abs.restype = ctypes.c_int
print(libc.abs(-5))

print(ctypes.sizeof(ctypes.c_int), ctypes.sizeof(ctypes.c_double))
print(ctypes.c_int(5).value, ctypes.c_uint8(300).value)`, `5
4 8
5 44`, { filename: "ctypes_demo.py", note: "The C function abs was called on the Python integer. ctypes.c_uint8(300) wrapped around to 44, as an unsigned byte does in C, because C types do not grow as Python integers do. The library lookup works on Linux and macOS, and Windows has a different name for the C runtime." }),
      code(`import ctypes

class Point(ctypes.Structure):
    _fields_ = [("x", ctypes.c_int), ("y", ctypes.c_int)]

p = Point(1, 2)
print(p.x, p.y, ctypes.sizeof(p))

raw = bytes(p)
print(len(raw), Point.from_buffer_copy(raw).y)`, `1 2 8
8 2`, { filename: "structure_demo.py", note: "A Structure has the memory layout of a C struct, two four-byte integers here, and can be turned into bytes and back. This is how Python reads binary data that was written by C programs." }),
    ),
    part("memoryview", "memoryview: sharing memory", 4,
      p("Slicing bytes copies them. A memoryview gives a window onto the same memory, and slicing a memoryview makes a new window, with no copy. If the underlying object is writable, such as a bytearray, changes through the view show in the original. This is the buffer protocol, which NumPy, image libraries, sockets and files all use to hand each other big blocks of data without copying."),
      code(`data = bytearray(b"abcdefgh")
view = memoryview(data)
window = view[2:5]
print(bytes(window), len(window))

window[0] = ord("X")
print(data)

read_only = memoryview(b"abc")
try:
    read_only[0] = 1
except TypeError:
    print("bytes is read-only")

print(view.nbytes, view.format, view.readonly)`, `b'cde' 3
bytearray(b'abXdefgh')
bytes is read-only
8 B False`, { filename: "memoryview_demo.py", note: "Changing the window changed the original bytearray, because both are views of the same memory. A memoryview of bytes is read-only. nbytes, format and readonly describe the memory." }),
    ),
    part("extension", "Extension modules and the C API", 4,
      p("An extension module is a compiled shared library that Python imports like any module, written in C, C++, Rust or another language that can follow the C API. The C API is the set of functions and types, declared in Python.h, for creating Python objects, calling Python from C, raising exceptions, and managing reference counts. The stable ABI, defined in PEP 384, is a limited subset of that API, so that a module compiled once can work with several Python versions. Writing against the raw API is detailed work: you must count references by hand, and a mistake gives a crash, not an exception."),
      table(["Cost, and fit"], ["ctypes", "No compilation. Good for calling an existing C library. You describe the types yourself, and mistakes can crash."], ["cffi", "Reads C declarations, and has a cleaner model than ctypes. A third-party package."], ["Cython", "Python-like code that compiles to C, with optional static types. Good for speeding up hot loops. A third-party package and a build step."], ["A C or C++ extension, or Rust with a binding library", "The most control and the most work. For libraries that many programs will use."], ["Existing packages such as NumPy", "Often the best answer: someone else already did it."]),
      note("When to cross the boundary", "Reach for C only after profiling shows a hot loop that no better algorithm or existing library fixes. Everything on this page adds a build step, a second language and new ways to crash."),
    ),
  ],
  mistakes: [
    t("Calling a C function without argtypes and restype", "Arguments and results are guessed as integers. Declare the types."),
    t("Passing a Python string where C wants bytes", "Use bytes, or encode, or declare c_char_p."),
    t("Keeping a pointer to memory that C has freed", "The program can crash. Copy what you need."),
    t("Copying big blocks with slicing", "Use memoryview to share without copying."),
    t("Writing a C extension for a problem a library already solves", "Look for an existing package first."),
  ],
  exercises: [
    ex("predict-sizeof", "predict", "C sizes", "What does this print?",
      `import ctypes

print(ctypes.sizeof(ctypes.c_char), ctypes.sizeof(ctypes.c_short), ctypes.sizeof(ctypes.c_double))`, "1 2 8", ["A char is a byte."],
      `import ctypes

print(ctypes.sizeof(ctypes.c_char), ctypes.sizeof(ctypes.c_short), ctypes.sizeof(ctypes.c_double))`, "These sizes hold on every common platform: one, two and eight bytes.", { filename: "e1.py" }),
    ex("predict-view", "predict", "Shared memory", "What does this print?",
      `b = bytearray(b"abc")
v = memoryview(b)
v[0] = 65
print(b)`, "bytearray(b'Abc')", ["The view and the bytearray share memory."],
      `b = bytearray(b"abc")
v = memoryview(b)
v[0] = 65
print(b)`, "Writing through the view changed the bytearray, because no copy was made.", { filename: "e2.py" }),
    ex("fix-copy", "fix", "A slice that copies", "This takes a slice of a big bytes object, which copies it, only to look at its first byte. Use a memoryview, so that no copy is made, and it still prints 98.",
      `data = bytes(range(100))
part = data[98:]
print(part[0] - 0)`, "98", ["memoryview(data)[98:] is a window, not a copy."],
      `data = bytes(range(100))
part = memoryview(data)[98:]
print(part[0] - 0)`, "The slice of the view is a new window onto the same bytes, and costs the same for any size.", { filename: "e3.py", verify: false, reason: "Both versions print the same." }),
    ex("complete-structure", "complete", "A C struct", "Replace the underscores with the ctypes class that is the base of C-like structures. It should print 8.",
      `import ctypes

class Pair(ctypes.___):
    _fields_ = [("a", ctypes.c_int), ("b", ctypes.c_int)]

print(ctypes.sizeof(Pair))`, "8", ["It is named after the thing it models."],
      `import ctypes

class Pair(ctypes.Structure):
    _fields_ = [("a", ctypes.c_int), ("b", ctypes.c_int)]

print(ctypes.sizeof(Pair))`, "Two four-byte integers make eight bytes, with no padding needed.", { filename: "e4.py" }),
    ex("build-view-sum", "build", "Sum a window without copying", "Write window_sum(data, start, stop) that returns the sum of the bytes of data from start to stop, using a memoryview, so that no copy of the slice is made. window_sum(bytes([1, 2, 3, 4, 5]), 1, 4) is 9.",
      `def window_sum(data, start, stop):
    ...

print(window_sum(bytes([1, 2, 3, 4, 5]), 1, 4))`, "9", ["memoryview(data)[start:stop], then sum."],
      `def window_sum(data, start, stop):
    """Sum the bytes in data[start:stop] without copying them."""
    return sum(memoryview(data)[start:stop])

print(window_sum(bytes([1, 2, 3, 4, 5]), 1, 4))`, "Iterating over a memoryview of bytes gives integers, and the slice is a view, so no copy of the window is made.", { filename: "e5.py", starter: `def window_sum(data, start, stop):\n    """Sum the bytes in data[start:stop] without copying them."""\n    ...`, tests: `def test_sum(self):\n    self.assertEqual(ex.window_sum(bytes([1, 2, 3, 4, 5]), 1, 4), 9)\n\ndef test_bytearray(self):\n    self.assertEqual(ex.window_sum(bytearray([10, 20, 30]), 0, 2), 30)\n\ndef test_empty_window(self):\n    self.assertEqual(ex.window_sum(b"abc", 2, 2), 0)\n\ndef test_no_copy_of_big_data(self):\n    import tracemalloc\n    data = bytes(5_000_000)\n    tracemalloc.start()\n    ex.window_sum(data, 0, 4_000_000)\n    _, peak = tracemalloc.get_traced_memory()\n    tracemalloc.stop()\n    self.assertLess(peak, 1_000_000)` }),
    ex("challenge-record", "challenge", "Read binary records with ctypes", "Define a ctypes Structure Header with fields magic (4 bytes, c_char * 4), version (c_uint16) and count (c_uint32), with _pack_ = 1 so that there is no padding. Write parse_header(data) that reads one header from the start of the bytes, and returns a tuple (magic as bytes, version, count), raising ValueError if the data is too short. The size is 10 bytes.",
      `import ctypes

class Header(ctypes.Structure):
    ...

def parse_header(data):
    ...

raw = b"DATA" + (2).to_bytes(2, "little") + (500).to_bytes(4, "little")
print(ctypes.sizeof(Header), parse_header(raw))`, "10 (b'DATA', 2, 500)", ["_pack_ = 1 goes before _fields_.", "Header.from_buffer_copy(data) reads the bytes.", "On a little-endian machine, the layout matches."],
      `import ctypes

class Header(ctypes.LittleEndianStructure):
    _pack_ = 1
    _fields_ = [("magic", ctypes.c_char * 4), ("version", ctypes.c_uint16), ("count", ctypes.c_uint32)]

def parse_header(data):
    """Read one header from the start of data, or raise ValueError."""
    if len(data) < ctypes.sizeof(Header):
        raise ValueError("data too short for a header")
    header = Header.from_buffer_copy(data)
    return header.magic, header.version, header.count

raw = b"DATA" + (2).to_bytes(2, "little") + (500).to_bytes(4, "little")
print(ctypes.sizeof(Header), parse_header(raw))`, "LittleEndianStructure fixes the byte order, so the same code works on any machine, and _pack_ = 1 removes padding, so that the layout matches the file format exactly.", { filename: "e6.py", starter: `import ctypes\n\n\nclass Header(ctypes.LittleEndianStructure):\n    """Magic (4 bytes), version (2 bytes), count (4 bytes), little-endian, no padding."""\n    ...\n\n\ndef parse_header(data):\n    """Read one header from the start of data, or raise ValueError."""\n    ...`, tests: `def test_parse(self):\n    raw = b"DATA" + (2).to_bytes(2, "little") + (500).to_bytes(4, "little")\n    self.assertEqual(ex.parse_header(raw), (b"DATA", 2, 500))\n\ndef test_size(self):\n    import ctypes\n    self.assertEqual(ctypes.sizeof(ex.Header), 10)\n\ndef test_extra_bytes_ignored(self):\n    raw = b"ABCD" + b"\\x01\\x00" + b"\\x02\\x00\\x00\\x00" + b"trailing"\n    self.assertEqual(ex.parse_header(raw), (b"ABCD", 1, 2))\n\ndef test_too_short(self):\n    with self.assertRaises(ValueError):\n        ex.parse_header(b"DATA")` }),
  ],
  takeaways: ["ctypes calls shared libraries without compiling anything, and needs argtypes and restype for every function.", "ctypes.Structure describes a C layout, and can read and write binary data.", "memoryview shares memory without copying, and is how big blocks of data move between libraries.", "An extension module is compiled code that Python imports, using the C API, with the stable ABI as a version-proof subset.", "Use an existing library first, and only then ctypes, cffi, Cython or a hand-written extension, for a measured bottleneck."],
  next: { id: "m32-review", connection: "That completes the lessons. The review checks the module with a mini project, a real-world case and a quiz." },
  references: [{ title: "ctypes: a foreign function library for Python", author: "Python Software Foundation", url: "https://docs.python.org/3/library/ctypes.html", note: "CDLL, argtypes, restype and Structure." }, { title: "Python/C API Reference Manual", author: "Python Software Foundation", url: "https://docs.python.org/3/c-api/index.html", note: "Extending and embedding Python." }, { title: "PEP 384: defining a stable ABI", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0384/", note: "The limited API." }],
});
