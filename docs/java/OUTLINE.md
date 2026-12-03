# Complete Core Java: curriculum outline

<p align="center">
  <strong>Curriculum outline for the java course.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/type-outline-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/course-java-7c3aed?style=flat-square" />
</p>

---

The author's outline (32 modules, 3 levels, pure Core Java). It is the source for the course roadmap
(`src/data/courses/java.json`) and for every module brief. Topics are grouped into lessons of 3 to 5
topics when a module is written. Design patterns, SOLID principles, Maven, Gradle, Spring, Spring Boot,
Spring Security, Hibernate, JPA, microservices and enterprise application architecture are excluded and
belong to separate courses. Core JDBC is included.

## 📶 Level 1: Beginner Java
Objective: build strong Core Java fundamentals, stack-and-heap intuition and object-oriented programming skills so learners can write, compile and run standalone Java programs independently.

### Module 1: Introduction to Java and JVM Architecture
What is Java?; History and evolution of Java; Features of Java; Java architecture and bytecode; JDK, JRE and JVM; Installing the JDK (Java 21 LTS); Setting up a Java development environment; Java IDEs and editors; JShell interactive prompt; Compiling with javac and running with java; Single-file source-code execution; Anatomy of main; Java syntax and code blocks; Comments and Javadoc basics; Keywords, contextual keywords and identifiers; Java naming and style conventions; First complete Java program; Common compiler vs runtime errors

### Module 2: Variables, Primitive Data Types and Type Conversion
Introduction to variables; Variable declaration and assignment; Variable scope and definite assignment; Final constants; Local-variable type inference with var; Primitive data types overview; byte and short; int and long; float and double (IEEE 754); char and Unicode escapes; boolean; Numeric literals and underscores; Implicit widening conversion; Explicit narrowing casting; Numeric promotion in expressions; Overflow and precision loss; Floating-point special values (NaN and Infinity)

### Module 3: Operators and Expressions
Introduction to operators; Arithmetic operators and integer division; Unary and increment/decrement operators; Assignment and compound assignment operators; Relational operators; Logical operators; Short-circuit evaluation; Bitwise operators; Bit-shift operators (<<, >>, >>>); Ternary conditional operator; Operator precedence and associativity; Expressions vs statements; Operator traps and type promotion

### Module 4: Conditional Statements and Loops
Introduction to decision making; if statement; if-else statement; if-else-if ladder; Nested conditional statements; Classic switch statement and fall-through; Modern switch expressions and yield; Introduction to loops; for loop; Enhanced for-each loop; while loop; do-while loop; break and continue statements; Labeled jumps; Nested loops; Infinite loops and sentinel control; Pattern-based programming exercises

### Module 5: Arrays
Introduction to arrays; Array declaration, allocation and initialization; Array memory layout (stack reference and heap object); Accessing elements and ArrayIndexOutOfBoundsException; Iterating arrays (index loop vs for-each); Common array algorithms (search, min/max, reverse); Multidimensional arrays; Jagged arrays; java.util.Arrays utility methods; Sorting and binarySearch; Copying arrays (shallow vs deep copy); Variable-length arguments (varargs); Command-line arguments (String[] args); Arrays vs dynamic structures preview

### Module 6: Classes, Objects and Constructors
Procedural vs object-oriented programming; Classes and objects; Fields and default initialization; Reference variables, null and aliasing; Defining and calling methods; Pass-by-value semantics (primitives and object references); The this reference; Constructors and default constructors; Constructor overloading and chaining with this(...); Method overloading and resolution order; The static keyword (fields, methods and blocks); Class initialization order; Immutable data carriers with record; Compact constructors; Object lifecycle and garbage collection eligibility; Why finalize() is deprecated for removal; Organizing multi-class programs

### Module 7: Encapsulation, Inheritance, Polymorphism, Abstraction and Interfaces
Packages and imports; Access modifiers (private, default, protected, public); Encapsulation and class invariants; Defensive copying; Inheritance with extends; Single class inheritance and the diamond problem; The super keyword and constructor chaining; Method overriding and @Override; Method hiding vs overriding; final classes and methods; The Object class (toString, equals, hashCode, getClass); Upcasting and downcasting; Runtime polymorphism and dynamic dispatch; instanceof and pattern matching for instanceof; Abstract classes and abstract methods; Interfaces and multiple implementation; Default, static and private interface methods; Resolving default method conflicts; Sealed classes and interfaces (sealed, permits); Composition vs inheritance; Fragile base class problem; Designing clean type hierarchies

### Module 8: String Handling, Wrapper Classes and Core Utility Classes
String immutability and why String is final; The String Pool and interning; == vs equals() for Strings; Essential String methods; Text blocks ("""..."""); String formatting (String.format and formatted); Compact Strings internal layout (byte[] + coder); StringBuilder and StringBuffer; Concatenation performance and invokedynamic; Wrapper classes overview; Parsing strings to primitives; Autoboxing and unboxing; Wrapper caching (-128 to 127) and unboxing NullPointerException; Math and StrictMath; BigDecimal and BigInteger for exact arithmetic; Random, ThreadLocalRandom and SecureRandom; Scanner and Console input; java.util.Objects utilities; Type-safe enums; Enum fields, constructors and methods; Utility class design patterns

### Module 9: Exception Handling Fundamentals
Introduction to exception handling; The Throwable hierarchy (Error vs Exception); Checked exceptions vs unchecked RuntimeExceptions; try and catch blocks; Multi-catch and catch ordering; The finally block and return-in-finally trap; The throw and throws keywords; Exception propagation across the call stack; try-with-resources and AutoCloseable; Suppressed exceptions; Custom exception classes; Exception chaining and reading stack traces; Overriding rules with checked exceptions; Exception handling best practices

### Module 10: Beginner Java Projects
Projects: Safe CLI calculator; Number guessing and scoring game; Student record and grade manager; Console contact book; To-do task manager; Personal expense tracker; Text-based quiz engine; Simple bank account simulator

Beginner completion criteria: install JDK 21 LTS and compile/run programs via javac/java and jshell; use primitive types, operators, loops and arrays safely; design classes, constructors, encapsulation, inheritance, polymorphism and interfaces; work with immutable Strings, wrappers, BigDecimal and enums; handle checked and unchecked exceptions with try-with-resources; build standalone console applications without external libraries.

## 📶 Level 2: Intermediate Java
Objective: develop professional Core Java engineering skills using Generics, Collections, Lambdas, Streams, java.time, NIO.2, Regex, Reflection, Networking, JDBC and plain-Java testing.

### Module 11: Generics and Type Safety
Why generics exist; Generic classes and interfaces; Generic methods; Diamond operator and type inference; Bounded type parameters (extends); Multiple bounds; Invariance of generic types; Unbounded wildcards (?); Upper-bounded wildcards (? extends T); Lower-bounded wildcards (? super T); PECS (Producer Extends, Consumer Super); Wildcard capture helper pattern; Type erasure and synthetic bridge methods; Generic restrictions (no new T[], primitives or instanceof); Heap pollution and @SafeVarargs

### Module 12: Collections Framework — Lists, Sets, Queues and Maps
Collections Framework architecture; Iterable and Iterator; Fail-fast ConcurrentModificationException; SequencedCollection, SequencedSet and SequencedMap (Java 21); ArrayList vs LinkedList; Legacy Vector and Stack (and modern replacements); HashSet and LinkedHashSet; TreeSet and NavigableSet; EnumSet; Queue and Deque contracts; ArrayDeque; PriorityQueue; HashMap basics and null rules; LinkedHashMap (insertion and access order); TreeMap and NavigableMap; EnumMap; Map convenience methods (computeIfAbsent, merge); Unmodifiable factory methods (List.of, Set.of, Map.of); Unmodifiable views vs defensive copies (List.copyOf); The Collections utility class; The equals() and hashCode() contract (and mutable key traps); Comparable vs Comparator; Composing Comparators safely

### Module 13: Functional Programming — Lambdas, Functional Interfaces and Method References
Behavior parameterization; Functional interfaces and @FunctionalInterface; Anonymous inner classes vs lambdas (and this binding); Lambda syntax and target typing; var in lambda parameters; Variable capture and effectively final locals; Predicate, Function, Consumer and Supplier; UnaryOperator, BinaryOperator and Bi-variants; Primitive functional interfaces (avoiding boxing); Functional composition (andThen, compose, and, or, negate); Static and bound instance method references; Unbound instance and constructor references; invokedynamic and LambdaMetafactory basics

### Module 14: Stream API, Collectors and Optional
External vs internal iteration; Stream lifecycle and single-use rule; Creating streams (collections, arrays, iterate, generate, ofNullable); Lazy intermediate operations (filter, map, flatMap, mapMulti); distinct, sorted, peek, limit and skip; Ordered short-circuiting (takeWhile and dropWhile); Terminal operations (forEach, toArray, toList, min, max, count); Matching and finding (findFirst, findAny, anyMatch, allMatch); Reduction with reduce; Primitive streams (IntStream, LongStream, DoubleStream); Collectors: toList, toSet, toCollection and toMap; Collectors: joining and summary statistics; Collectors: groupingBy, partitioningBy and downstream collectors; Collectors.teeing; Stream Gatherers (Java 24); Parallel streams and when they hurt performance; Creating and consuming Optional; Optional transformations and orElse vs orElseGet; Optional anti-patterns

### Module 15: Java 8+ Date and Time API
Problems with legacy Date, Calendar and SimpleDateFormat; Immutability and ISO-8601 model; Instant (machine time); LocalDate, LocalTime and LocalDateTime; ZoneId, ZoneOffset and ZonedDateTime; OffsetDateTime; Daylight Saving Time pitfalls; Duration vs Period; TemporalAdjusters and ChronoUnit; Formatting and parsing with DateTimeFormatter; Handling DateTimeParseException; Testable time with Clock; Interoperating with legacy java.util.Date and java.sql types

### Module 16: Java I/O, NIO.2 and Serialization
Byte streams (InputStream and OutputStream); Character streams (Reader and Writer); Buffered streams and flushing; Character encodings and UTF-8 by default (Java 18); Decorator design of java.io; Path and Path.of; Files utility (readString, writeString, copy, move, mismatch); Streaming large files with Files.lines; Directory walking (Files.walk, Files.find, FileVisitor); File attributes and WatchService; NIO Channels and FileChannel; ByteBuffer internals (capacity, position, limit, flip, clear, compact); Heap vs direct off-heap buffers and MappedByteBuffer; Object serialization (Serializable and ObjectOutputStream); serialVersionUID and transient fields; Custom serialization (writeObject, readObject, Externalizable); Deserialization security vulnerabilities; ObjectInputFilter allowlists; Choosing safer serialization formats

### Module 17: Regular Expressions, Annotations and Reflection
Pattern and Matcher lifecycle; Character classes, quantifiers and anchors; Capturing, named and non-capturing groups; Lookaround assertions; find() vs matches() vs replaceAll(); Catastrophic backtracking (ReDoS) and pre-compiling Pattern; Built-in annotations (@Override, @Deprecated, @SuppressWarnings); Meta-annotations (@Target, @Retention, @Inherited, @Repeatable); Writing custom annotations; Reflection basics (Class, Field, Method, Constructor); Inspecting annotations and generic metadata at runtime; Dynamic invocation and setAccessible; Strong encapsulation and --add-opens; Final field mutation warnings (Java 26+); Reflection performance and security trade-offs; MethodHandles overview

### Module 18: Core Java Networking
Networking basics (IP, TCP vs UDP, ports, DNS with InetAddress); URI vs URL (and deprecated URL constructors); TCP ServerSocket and Socket; Handling multiple clients concurrently; Socket connect and read timeouts; UDP DatagramSocket and DatagramPacket; Modern HttpClient API overview; Building HttpRequest and handling HttpResponse; Synchronous send() vs async sendAsync() with CompletableFuture; HTTP/2, WebSocket and HTTP/3 support; Simple Web Server (jwebserver); Networking error handling and retries

### Module 19: JDBC — Core Database Connectivity
JDBC architecture and driver types; DriverManager, JDBC URLs and ServiceLoader discovery; Connection lifecycle and try-with-resources; Statement vs PreparedStatement; Preventing SQL injection completely; Parameter binding and CallableStatement; Navigating ResultSet and metadata; Handling SQL NULL and java.time mappings; Transaction management (setAutoCommit, commit, rollback); Savepoints and isolation levels; Batch processing (addBatch and executeBatch); SQLException chaining and SQLState; DataSource and connection pooling concepts; Structuring clean DAO-style JDBC helpers

### Module 20: Debugging, Logging and Plain-Java Testing
Reading complex and chained stack traces; Java assert keyword (-ea/-da) and invariants; Command-line debugging with jdb; Breakpoints, watches and conditional stepping in IDEs; Why System.out.println fails in production; java.util.logging (Logger, Level, Handler, Formatter); Platform Logging API (System.Logger); Designing testable Core Java classes; Writing deterministic plain-Java unit tests without frameworks; Testing time and I/O via interfaces and Clock; Test-first verification workflow

### Module 21: Intermediate Java Projects
Projects: Multi-client socket chat server and client; Async HTTP client and response analyzer; High-volume log file analyzer; Personal finance ledger; Directory watch and file sync utility; Generic in-memory repository and query engine; JDBC student and course registry CLI; Plain-Java reflection validator and test runner

Intermediate completion criteria: write type-safe generic APIs with wildcards and PECS; pick optimal Collection and Map implementations with sound equals/hashCode and Comparator contracts; build lazy Stream, Collector and Optional pipelines; handle dates/times with java.time and files with NIO.2; use regex, annotations, reflection, HttpClient and parameterized transactional JDBC safely; debug, log and test Core Java applications without external frameworks.

## 📶 Level 3: Advanced Java
Objective: master collection internals, multithreading, the Java Memory Model, Virtual Threads, JVM architecture, bytecode, garbage collection, diagnostics, JPMS and Java version evolution from Java 8 onwards.

### Module 22: Collections Framework Internals
ArrayList internal array growth (1.5x) and copy cost; LinkedList node memory overhead and cache misses; HashMap internal table and power-of-two invariants; hash() key perturbation and bucket indexing; Load factor (0.75) and HashMap.newHashMap pre-sizing; Collision chaining and Red-Black treeification (threshold 8 and 64); Untreeification and HashMap resizing (low/high split); Poor hashCode() degradation and Java 7 infinite loop fix; LinkedHashMap doubly-linked structure and LRU cache; TreeMap Red-Black tree balancing; PriorityQueue binary heap internals; WeakHashMap and IdentityHashMap internals; ConcurrentHashMap Java 7 segments vs Java 8+ CAS and bin locking; ConcurrentHashMap cooperative resizing (ForwardingNode); Distributed sizing with CounterCell[]

### Module 23: Multithreading Fundamentals, Synchronization and Locks
Processes, OS threads and Java platform threads; Creating threads (Runnable vs Thread); Thread lifecycle states (NEW to TERMINATED); Cooperative interruption and InterruptedException; Daemon threads and UncaughtExceptionHandler; Race conditions (read-modify-write and check-then-act); Deadlocks, livelocks and starvation; Preventing deadlocks (lock ordering and tryLock); Intrinsic monitor locks (synchronized) and Mark Word; Reentrancy and minimizing critical sections; wait(), notify() and notifyAll() (spurious wakeups); ReentrantLock (fairness, lockInterruptibly, tryLock); Condition queues; ReadWriteLock and StampedLock (optimistic reads); Hardware CAS and VarHandle backing; Atomic classes and LongAdder under contention; The ABA problem and AtomicStampedReference

### Module 24: Java Memory Model (JMM)
CPU caches, store buffers and instruction reordering; JMM abstraction (working memory vs main memory); As-if-serial semantics vs multi-threaded visibility; Happens-before specification rules; Program order, monitor lock and thread start/join rules; Transitivity of happens-before; Data races vs race conditions; volatile memory barriers and ordering guarantees; Why volatile++ is NOT atomic; final field freeze guarantees and escaping this; Safe publication idioms and Double-Checked Locking

### Module 25: Modern Concurrency — Executors, ForkJoin, Synchronizers and CompletableFuture
Executor, ExecutorService, Callable and Future; ThreadPoolExecutor internals (core/max pool, queue, rejection policies); Why newFixedThreadPool and newCachedThreadPool risk OOM; Sizing thread pools for CPU vs I/O work; ScheduledExecutorService and AutoCloseable executors; ForkJoinPool and RecursiveTask/RecursiveAction; Work-stealing deque algorithm; Common pool contention hazards; CompletableFuture creation and custom executors; Transforming and chaining (thenApply, thenCompose, thenCombine); Combining multiple futures (allOf and anyOf); Exception recovery and timeouts (exceptionally, handle, orTimeout); CountDownLatch vs CyclicBarrier vs Phaser; Semaphore and Exchanger; BlockingQueue implementations; ConcurrentLinkedQueue and CopyOnWriteArrayList

### Module 26: Virtual Threads and Modern Java Concurrency
Platform thread stack memory and Little's Law limits; Async callbacks vs thread-per-request readability; Project Loom Virtual Threads (Java 21 JEP 444); Carrier threads, FIFO ForkJoinPool and stack chunk mounting/unmounting; Creating virtual threads and newVirtualThreadPerTaskExecutor; Why you never pool virtual threads (and CPU-bound caveats); Thread pinning mechanics; Resolving synchronized pinning in Java 24 (JEP 491); Diagnosing pinning with trace flags and JFR; ThreadLocal bloat vs Scoped Values (Java 25 JEP 506); Structured Concurrency concepts (StructuredTaskScope); Preview status and evolution of Structured Concurrency (Java 19-27)

### Module 27: JVM Architecture, Class Loading and Bytecode Execution
HotSpot JVM architecture overview; .class binary layout and constant pool; Standard Class-File API (Java 24 JEP 484); Loading, Linking (Verify, Prepare, Resolve) and Initialization; Parent Delegation Model (Bootstrap, Platform, Application); Custom ClassLoaders and context classloaders; ClassNotFoundException vs NoClassDefFoundError vs LinkageError; Runtime Data Areas (PC Register, JVM Stack, Native Stack, Heap, Metaspace); Stack frame anatomy (local variables, operand stack, dynamic linking); Reading bytecode with javap -c -v; Method invocation opcodes (virtual, special, static, interface, dynamic); Exception tables in bytecode; Interpreter vs JIT (C1 and C2 tiered compilation); Key JIT optimizations (inlining, escape analysis, lock elision); Speculative optimization and deoptimization; Ahead-of-Time class loading and linking (Java 24 JEP 483)

### Module 28: Memory Management, Garbage Collection and JVM Tuning
Object allocation and Thread-Local Allocation Buffers (TLAB); 64-bit object header layout and alignment padding; Compressed OOPs; Compact Object Headers (Java 24-27); Weak generational hypothesis; GC Roots and reachability; Mark-Sweep-Compact vs Mark-Copy; Stop-The-World pauses, safepoints and write barriers; Reference types (Strong, Soft, Weak, Phantom) and Cleaner; Serial and Parallel GC; G1 GC regions, mixed collections and pause targets; ZGC, Generational ZGC and load barriers; Shenandoah and Generational Shenandoah; Epsilon no-op GC; Metaspace sizing and classloader leaks; Common Java memory leak patterns and OOM variants; Core JVM memory flags (-Xms, -Xmx, -Xss, -Xlog:gc*)

### Module 29: Diagnostics, Profiling and Performance Engineering
Production diagnostic workflow; Process discovery with jps; GC and memory telemetry with jstat; Capturing and reading thread dumps with jstack and jcmd; Identifying deadlocks and lock contention chains; Heap histograms and heap dumps with jmap and jcmd; Dominator trees and retained heap analysis; Java Flight Recorder (JFR) architecture and low-overhead events; JFR event streaming and JDK Mission Control (JMC); Modern JFR enhancements (CPU-time profiling, cooperative sampling, redaction); Microbenchmarking traps (dead-code elimination, constant folding, warmup); Reducing allocation rates and GC pressure; Mechanical sympathy (CPU cache lines and false sharing)

### Module 30: Java Platform Module System (JPMS) and Advanced Core APIs
Classpath limitations ("JAR hell") and JPMS goals; module-info.java directives (requires, exports, opens, uses, provides); Module graph resolution and strong encapsulation; Unnamed modules, automatic modules and --add-opens; Module Import Declarations (Java 25 JEP 511); Building custom runtimes with jlink and jpackage; Foreign Function & Memory (FFM) API (Arena, MemorySegment, Linker); Deprecation and warnings for sun.misc.Unsafe memory access; Vector API status (Incubator); OS process management with ProcessBuilder and ProcessHandle; Core cryptography (MessageDigest, Mac, SecureRandom); Key Encapsulation Mechanism (KEM) and KDF APIs; Post-quantum cryptography (ML-KEM and ML-DSA); Security Manager deprecation and permanent disabling

### Module 31: Java Version Evolution (Java 8 through Java 27)
Java 8 (2014 LTS); Java 9 (2017); Java 10 (2018); Java 11 (2018 LTS); Java 12 (2019); Java 13 (2019); Java 14 (2020); Java 15 (2020); Java 16 (2021); Java 17 (2021 LTS); Java 18 (2022); Java 19 (2022); Java 20 (2023); Java 21 (2023 LTS); Java 22 (2024); Java 23 (2024); Java 24 (2025); Java 25 (2025 LTS); Java 26 (2026); Java 27 (2026)

### Module 32: Advanced Java Projects
Projects: High-throughput concurrent web crawler; Thread-safe in-memory LRU and TTL cache engine; Multi-threaded log ingestion and aggregation pipeline; Socket-based key-value store; CompletableFuture async workflow and retry orchestrator; Dependency-free scheduled task engine; JVM memory and thread diagnostic utility; Custom Spliterator and Stream Gatherer data pipeline; Annotation and reflection-driven CLI command router; Lock-free sliding-window rate limiter

Advanced completion criteria: explain collection internals including HashMap treeification and ConcurrentHashMap CAS/bin locking; reason formally about JMM happens-before visibility and thread safety; build scalable I/O applications with ThreadPoolExecutor, CompletableFuture, Virtual Threads and Scoped Values; read javap bytecode and diagnose thread dumps, heap dumps and JFR recordings; compare G1, ZGC and Shenandoah trade-offs; modularize apps with JPMS and jlink; distinguish finalized, preview, incubator, deprecated and removed features across Java 8 to Java 27.

## Course completion projects
Safe CLI calculator; Student record and grade manager; Multi-client socket chat server; JDBC student and course registry CLI; High-throughput concurrent web crawler; Thread-safe in-memory LRU and TTL cache engine; Multi-threaded log ingestion and aggregation pipeline; JVM memory and thread diagnostic utility.

