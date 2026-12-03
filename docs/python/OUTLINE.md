# Complete Python Programming: curriculum outline

<p align="center">
  <strong>Curriculum outline for the python course.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/type-outline-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/course-python-7c3aed?style=flat-square" />
</p>

---

The author's outline (34 modules, 3 levels, pure Python). It is the source for the course roadmap
(`src/data/courses/python.json`) and for every module brief. Topics are grouped into lessons of 3 to 5
topics when a module is written. Frameworks (Django, Flask, FastAPI and so on) are separate courses.

## 📶 Level 1: Beginner Python
Objective: build strong Python fundamentals and enable learners to write Python programs independently.

### Module 1: Introduction to Python
What is Python?; History and evolution of Python; Features of Python; Why Python?; Python applications and use cases; Python implementations (CPython, PyPy and others); Installing Python; Setting up a Python development environment; Python IDEs and editors; Python interpreter; Interactive mode vs script mode; Running Python programs; Python execution process; Python syntax and indentation; Comments and documentation basics; Keywords and identifiers; PEP 8 introduction; Writing your first Python program

### Module 2: Variables and Data Types
Introduction to variables; Variable declaration and assignment; Dynamic typing; Variable naming conventions; Constants; Built-in data types; Integer; Float; Complex numbers; Boolean; String; None type; type() function; isinstance() function; Type conversion; Implicit type conversion; Explicit type conversion; Mutable vs immutable objects; Object identity; id() function

### Module 3: Operators and Expressions
Introduction to operators; Arithmetic operators; Comparison operators; Logical operators; Assignment operators; Compound assignment operators; Bitwise operators; Membership operators; Identity operators; Operator precedence; Operator associativity; Short-circuit evaluation; Expressions and statements

### Module 4: Conditional Statements and Loops
Introduction to decision making; if statement; if-else statement; if-elif-else statement; Nested conditional statements; Conditional expressions; match-case statement; Introduction to loops; for loop; while loop; range() function; break statement; continue statement; pass statement; Loop else clause; Nested loops; Infinite loops; Pattern-based programming exercises

### Module 5: Python Data Structures
Strings: Introduction to strings; String creation; String indexing; String slicing; String immutability; String concatenation; String repetition; String methods; String formatting; f-strings
Lists: Introduction to lists; Creating lists; List indexing and slicing; Updating list elements; Adding and removing elements; List methods; Sorting lists; Nested lists
Tuples: Introduction to tuples; Tuple creation; Tuple indexing and slicing; Tuple packing and unpacking; Tuple methods
Sets: Introduction to sets; Set creation; Adding and removing elements; Union; Intersection; Difference; Symmetric difference; Frozen sets
Dictionaries: Introduction to dictionaries; Creating dictionaries; Accessing dictionary values; Adding and updating entries; Removing dictionary entries; Dictionary methods; Nested dictionaries
Additional concepts: Basic list comprehensions; Mutable vs immutable data structures; Introduction to collection selection

### Module 6: Functions Fundamentals
Introduction to functions; Advantages of functions; Defining functions; Calling functions; Function parameters and arguments; Positional arguments; Keyword arguments; Default arguments; Return statements; Returning multiple values; Local variables; Global variables; Function scope fundamentals; Lambda functions introduction; Built-in functions; Function documentation; Basic recursive functions

### Module 7: Exception Handling Basics
Introduction to exception handling; Errors vs exceptions; Syntax errors; Runtime errors; Exception hierarchy introduction; try block; except block; else block; finally block; Multiple exception handling; raise statement; Custom exceptions; Common Python exceptions; Exception handling best practices

### Module 8: Modules and Packages
Introduction to modules; Creating Python modules; import statement; from import statement; Import aliases; Built-in modules; User-defined modules; Introduction to packages; Creating Python packages; __init__.py; Absolute imports; Relative imports; __name__ variable; __main__; Python standard library introduction; pip package manager; Installing Python packages; Virtual environments; Creating venv; Activating and deactivating virtual environments; requirements.txt

### Module 9: File Handling
Introduction to file handling; File creation; Opening and closing files; File modes; Reading files; Writing files; Appending files; with statement; Text files; Binary files; File paths; File position and pointers; CSV file handling; JSON file handling; File handling exceptions; Basic directory operations

### Module 10: Beginner Python Projects
Projects: Calculator application; Number guessing game; Student management system; Contact book application; To-do list application; Expense tracker; File organizer; Basic quiz application

Beginner completion criteria: write Python programs independently; understand Python syntax and data types; use conditional statements and loops; work with lists, tuples, sets and dictionaries; create reusable functions; handle exceptions; organize code into modules; read and write files; build small standalone applications.

## 📶 Level 2: Intermediate Python
Objective: develop professional Python programming skills, understand advanced language features and build maintainable applications.

### Module 11: Advanced Functions
Advanced function parameters; Positional arguments; Keyword arguments; Default arguments; Variable-length arguments; *args; **kwargs; Keyword-only arguments; Positional-only arguments; Variable scope; LEGB rule; global keyword; nonlocal keyword; Nested functions; First-class functions; Higher-order functions; Closures; Lambda expressions; Function annotations; Type hints introduction; Recursive functions; Function composition; Partial functions

### Module 12: Object-Oriented Programming
Introduction to OOP; Classes and objects; Class definition; Object creation; Instance variables; Class variables; Instance methods; Class methods; Static methods; Constructors; __init__ method; self keyword; Object initialization; Inheritance; Single inheritance; Multiple inheritance; Multilevel inheritance; Hierarchical inheritance; Method overriding; Polymorphism; Encapsulation; Abstraction; Abstract base classes; super() function; Method resolution order (MRO); Composition vs inheritance; Properties; Getters and setters; isinstance(); issubclass()

### Module 13: Advanced Collections and Comprehensions
Advanced list comprehensions; Dictionary comprehensions; Set comprehensions; Nested comprehensions; Conditional comprehensions; Extended unpacking; Iterable unpacking; Shallow copy; Deep copy; copy module; Mutable object references; Hashable objects; Introduction to the collections module; Counter; defaultdict; OrderedDict; deque; namedtuple; ChainMap; Collection selection and performance

### Module 14: Iterators and Generators
Introduction to iterables; Iterable vs iterator; Iterator protocol; iter() function; next() function; Custom iterators; Iterator classes; Generator functions; yield keyword; yield from; Generator expressions; Lazy evaluation; Infinite generators; Generator pipelines; Generator send(); Generator throw(); Generator close(); Generator state; Memory-efficient iteration; Iterators vs generators

### Module 15: Decorators and Context Managers
Decorators: Introduction to decorators; Functions as objects; Function decorators; Nested decorators; Decorator chaining; Decorators with arguments; functools.wraps; Class decorators; Practical decorator examples; Decorator best practices
Context managers: Introduction to context managers; with statement internals; __enter__(); __exit__(); Creating custom context managers; contextlib module; contextmanager decorator; Resource management

### Module 16: Functional Programming
Introduction to functional programming; Pure functions; Immutability; First-class functions; Higher-order functions; Lambda expressions; map(); filter(); reduce(); zip(); enumerate(); any(); all(); Function composition; functools module; itertools module; operator module; Partial functions; Memoization; Caching with lru_cache; Functional vs object-oriented programming

### Module 17: Advanced Exception Handling
Complete exception hierarchy; Custom exception classes; Exception propagation; Exception chaining; raise from; Traceback objects; traceback module; Assertions; Exception handling best practices; Suppressing exceptions; Exception groups introduction; Resource cleanup; Exception handling in context managers

### Module 18: Python Standard Library
os module; sys module; pathlib module; shutil module; datetime module; time module; calendar module; math module; random module; secrets module; statistics module; collections module; itertools module; functools module; operator module; enum module; dataclasses module; json module; csv module; re module; logging module; argparse module; subprocess module; tempfile module; uuid module

### Module 19: Type Hints and Modern Python
Introduction to type annotations; typing module; Optional types; Union types; Any; Literal; TypedDict; Callable; Generic types; TypeVar; Protocol; Type aliases; Static type checking; mypy concepts; Pyright concepts; Structural pattern matching; match-case advanced usage; Walrus operator; Dataclasses; Positional-only parameters; Keyword-only parameters; Modern Python syntax

### Module 20: Testing and Debugging
Introduction to testing; Debugging fundamentals; print-based debugging; Python debugger; pdb module; Breakpoints; Logging fundamentals; Logging levels; Logging configuration; unittest module; Test cases; Test fixtures; Assertions; Test discovery; Mocking fundamentals; doctest; Code coverage concepts; Debugging common application issues; Testing best practices

### Module 21: Intermediate Python Projects
Projects: REST API client using standard libraries; Inventory management application; Library management system; Banking application; Log analysis tool; Multi-file data processing application; CLI task management tool; File synchronization utility

Intermediate completion criteria: build modular applications; apply object-oriented programming; implement decorators and generators; understand iterators and lazy evaluation; use Python's standard library effectively; apply type hints; write unit tests; debug application issues; develop maintainable Python applications.

## 📶 Level 3: Advanced Python
Objective: develop deep technical knowledge of Python internals, memory management, concurrency, asynchronous programming and performance engineering.

### Module 22: Python Internals and Execution Model
Python execution architecture; CPython architecture; Python source code compilation; Abstract syntax tree (AST); ast module; Python bytecode; dis module; Code objects; Frame objects; Python virtual machine; Interpreter execution; Function call stack; Global and local namespaces; Name resolution; Attribute lookup; Python object model; Execution frames; Import system fundamentals; Python evaluation model; Bytecode inspection

### Module 23: Memory Management and Garbage Collection
Python memory model; Object allocation; Object references; Reference counting; Garbage collection; Cyclic garbage collection; Generational garbage collection; Python memory manager; Pymalloc; Memory allocation internals; Memory fragmentation; Object lifecycle; Weak references; Object interning; Small integer caching; String interning; Memory leaks; gc module; tracemalloc module; Memory profiling; Memory management best practices

### Module 24: Advanced Object-Oriented Python
Python data model; Magic methods; Special methods; Operator overloading; __str__; __repr__; __eq__; __hash__; __len__; __call__; __iter__; Descriptors; Descriptor protocol; Property internals; Metaclasses; Custom metaclasses; Dynamic class creation; __new__ vs __init__; MRO internals; Attribute resolution; __slots__; Dynamic attributes; __getattr__; __getattribute__; Abstract base class internals; Dataclass internals

### Module 25: Multithreading and Concurrency
Concurrency vs parallelism; Process vs thread; Thread lifecycle; threading module; Creating threads; Thread synchronization; Locks; RLocks; Semaphores; Events; Conditions; Barriers; Race conditions; Deadlocks; Thread safety; Thread communication; ThreadPoolExecutor; Future objects; Global interpreter lock (GIL); Free-threaded Python; Thread scheduling; Context switching; Thread performance; Concurrency best practices

### Module 26: Multiprocessing and Parallel Computing
Introduction to multiprocessing; Multiprocessing architecture; multiprocessing module; Process creation; Process lifecycle; Process communication; Queues; Pipes; Shared memory; Process synchronization; Process pools; ProcessPoolExecutor; CPU-bound workloads; I/O-bound workloads; Parallel execution; Multiprocessing performance; Serialization overhead; Process start methods; Shared memory performance; Threading vs multiprocessing

### Module 27: Asynchronous Programming
Introduction to asynchronous programming; Synchronous vs asynchronous programming; Blocking vs non-blocking I/O; Coroutines; async keyword; await keyword; Event loop; asyncio architecture; Tasks; Futures; asyncio.gather(); asyncio.create_task(); asyncio.wait(); TaskGroup; Async iterators; Async generators; Async context managers; Cancellation; Timeouts; Async locks; Async queues; Semaphores; Backpressure; Event loop internals; Async vs threads vs multiprocessing; Async programming best practices

### Module 28: Advanced File Handling and Serialization
Advanced pathlib; File descriptors; Buffered I/O; Memory-mapped files; mmap module; Serialization fundamentals; Pickle internals; Pickle security risks; JSON serialization; Custom serialization; Object persistence; File locking concepts; Temporary file handling; Efficient file processing; Large file processing

### Module 29: Networking and System Programming
Networking fundamentals; Socket programming; TCP communication; UDP communication; Client-server architecture; HTTP fundamentals; urllib module; http.client module; Network timeouts; Network error handling; subprocess internals; Process management; Signals; Environment variables; Operating system interactions; Inter-process communication (IPC); System-level programming

### Module 30: Advanced Security
Cryptographic fundamentals; hashlib module; HMAC; secrets module; Secure random generation; Password hashing concepts; Secure token generation; Encoding vs encryption; Base64; Safe deserialization; Pickle vulnerabilities; Input validation; Subprocess security; File permissions; Dependency security; Common Python security vulnerabilities; Secure coding practices

### Module 31: Python Performance Optimization
Python performance fundamentals; Algorithm complexity; Time complexity; Space complexity; Profiling; cProfile; timeit; tracemalloc; Memory profiling; CPU profiling; Caching; Memoization; Generator optimization; Data structure optimization; String optimization; Vectorization concepts; CPython performance; PyPy overview; C extensions introduction; Performance benchmarking; Performance bottleneck identification; Optimization best practices

### Module 32: Advanced Python Language Features
Advanced type hints; Generic programming; ParamSpec; TypeVarTuple; Protocol; Advanced decorators; Metaprogramming; AST transformations; Annotation evaluation; Import system internals; Import hooks; Custom importers; Python descriptors; Dynamic code generation; Foreign function interface concepts; Python C API introduction

### Module 33: Python Version Evolution
Python 3.x release history; Python 3.0 features; Python 3.5 features; Python 3.6 features; Python 3.7 features; Python 3.8 features; Python 3.9 features; Python 3.10 features; Python 3.11 features; Python 3.12 features; Python 3.13 features; Python 3.14 features; Latest stable Python releases; Language enhancements; Standard library changes; Interpreter improvements; Performance improvements; Deprecations; Removed features; Python Enhancement Proposals (PEPs); Feature finalization and release status

### Module 34: Advanced Python Projects
Projects: Concurrent web crawler; Async file processing engine; Multithreaded log processor; Custom caching engine; In-memory key-value store; Task scheduling system; Memory profiling utility; Custom iterator and generator library; Event-driven application; High-performance data processing tool

Advanced completion criteria: understand Python execution internals; explain CPython architecture; understand memory allocation and garbage collection; work with advanced object-oriented Python; build concurrent and asynchronous applications; understand the GIL and free-threaded Python; diagnose performance bottlenecks; optimize memory and CPU usage; understand Python version evolution; build advanced Python applications.

## Course completion projects
Student management system; Banking application; Inventory management system; File processing utility; Concurrent web crawler; Asynchronous processing engine; Custom caching system; High-performance data processing application.
