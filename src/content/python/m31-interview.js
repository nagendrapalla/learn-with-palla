import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m31-interview", module: 31,
  title: "Module 31 interview questions: Python Performance Optimization",
  about: "performance optimization",
  basic: [
    a("What is big-O notation?", "basic", ["A way to describe how the work of an algorithm grows with the size of its input, ignoring constant factors. O(1) is constant, O(n) linear, O(n²) quadratic."]),
    a("Why is x in a_set faster than x in a_list?", "basic", ["A set uses hashing, so a lookup takes constant time on average. A list is scanned from the start, which takes time proportional to its length."], code("import timeit\n\ns = set(range(10000))\nl = list(range(10000))\nprint(timeit.timeit('9999 in s', globals={'s': s}, number=1000) < timeit.timeit('9999 in l', globals={'l': l}, number=1000))", "True")),
    a("What does premature optimisation mean?", "basic", ["Making code faster, and usually more complicated, before you know that it is slow, or where. Write clear code first, and optimise what measurement shows."]),
    a("How do you time a piece of code?", "basic", ["With timeit, or time.perf_counter, repeating the measurement and taking the minimum."]),
    a("What is a profiler?", "basic", ["A tool that records how many times each function is called and how long is spent in it, so that you can see where a program spends its time."]),
  ],
  intermediate: [
    a("What do ncalls, tottime and cumtime mean in a cProfile report?", "intermediate", ["ncalls is the number of calls, tottime the time spent in the function itself, and cumtime the time including everything it called."]),
    a("Why take the minimum of several timings?", "intermediate", ["Noise from other processes and the system only adds time, never subtracts, so the minimum is the closest estimate of the true cost."]),
    a("When does lru_cache help, and when is it wrong?", "intermediate", ["It helps when a pure function is called repeatedly with the same hashable arguments, as in recursive functions with overlapping subproblems. It is wrong for functions with side effects or results that change, and an unbounded cache can use too much memory."]),
    a("Why are list comprehensions and built-ins faster than manual loops?", "intermediate", ["They run the loop in C, and avoid the cost of interpreting each step, and, for comprehensions, the method call for each append."]),
    a("How do you reduce memory use?", "intermediate", ["Use generators instead of lists for streams, __slots__ for many small objects, array or similar compact types for numbers, and find the big allocators with tracemalloc."]),
  ],
  advanced: [
    a("Describe the workflow for a performance problem.", "advanced", ["Define a target. Measure on realistic data. Profile to find the bottleneck. Change one thing, usually the algorithm. Verify that the answers are the same and the time improved. Stop when the target is met."]),
    a("How do you test performance without flaky tests?", "advanced", ["Compare relations that hold on any machine, such as one version being much faster than another, or the time growing less than a limit when the input is multiplied, and use wide margins and the best of several runs. Do not assert absolute times."]),
    a("What can you do when pure Python is not fast enough?", "advanced", ["First a better algorithm or data structure. Then libraries that run in C or Rust, such as NumPy. Then multiprocessing for calculation. Then extensions or Cython for a hot loop, or another implementation. Keep Python for the structure."]),
    a("What do you know about the JIT compiler and free-threaded Python?", "advanced", ["The JIT, described in PEP 744, arrived in Python 3.13 as an experimental, optional feature that is off by default. Free-threaded Python, which removes the GIL, was experimental in 3.13 and is officially supported in 3.14. Neither replaces a better algorithm, and the gain for any program must be measured."]),
    a("Why can a profile mislead?", "advanced", ["The profiler adds overhead for each call, so functions with many cheap calls look worse than they are, and the proportions can shift. Use the profile to find where to look, and timeit to measure the real effect of a change."]),
  ],
  takeaways: ["Explain complexity, and choose structures by cost.", "Measure and profile before changing anything.", "Apply caching, built-ins and compact data, in the right order.", "Test performance with relations.", "Describe, accurately, what is changing in Python’s speed."],
  references: [{ title: "The Python Profilers", author: "Python Software Foundation", url: "https://docs.python.org/3/library/profile.html", note: "cProfile and pstats." }, { title: "timeit", author: "Python Software Foundation", url: "https://docs.python.org/3/library/timeit.html", note: "Measuring small snippets." }],
});
