# Python exercises (PY-001 to PY-050)

<p align="center">
  <strong>Learner exercise bank for the analyst curriculum.</strong>
</p>

<p align="center">
  <img alt="badge" src="https://img.shields.io/badge/audience-learners-0ea5e9?style=flat-square" />
  <img alt="badge" src="https://img.shields.io/badge/type-exercises-16a34a?style=flat-square" />
</p>

---

Plain Python and the standard library, with NumPy at the end. Small inputs are given inline or as CSV and JSON files from the datasets. Pandas has its own file. Solutions: [../instructor/python.md](../instructor/python.md).

| ID | Title | Level | Dataset | Task and business context | Expected output | Skills | Acceptance criteria | Hint |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PY-001 | Order total with tax | B | Inline order | Compute an order total with a tax rate and print it | One formatted line, two decimals | Variables, arithmetic, f-strings | Output format matches the template; no floating-point artefacts shown | `round` or format specifiers |
| PY-002 | The comma problem | B · Debug | ShopNova CSV values | `"12,500"` cannot be added as a number | A converted list of ints | Type conversion | Sum equals the expected total; conversion code handles a value with no comma | `replace` before `int` |
| PY-003 | Report lines | B | Inline | Print a neat sales line per product | Aligned text lines | f-strings, alignment | Columns line up; currency shown consistently | |
| PY-004 | Clean customer names | B | ShopNova names | Strip spaces and fix capitalisation | A list of clean names | String methods | No leading or trailing spaces; consistent case | |
| PY-005 | Parse a date by hand | B | Date strings | Split `2025-03-14` into parts | year, month, day as ints | String slicing, `split` | Handles the three seeded formats or reports the failure | |
| PY-006 | Normalise phone numbers | B | CRM phones | Phones come in many formats | A list in one format | `replace`, filtering | Every output has the same length and format | |
| PY-007 | Discount and margin | B | Product rows | Compute discounted price and margin percent | Two values per product | Arithmetic, rounding | Rounding follows a stated rule; margins match a hand check | |
| PY-008 | Validate an amount | B | Input values | Reject negative or non-numeric amounts | A function that returns True/False with a message | Conditions, `assert` | Test cases for five inputs pass | |
| PY-009 | Risk class by amount | B | TrustBank amounts | Classify a transaction as low, medium or high | A label per amount | `if/elif/else` | Boundary values fall in the specified class | |
| PY-010 | Loan eligibility rules | B | Applicant dicts | Combine age, income and score rules | Eligible or not, with the reason | Boolean logic | Reasons list every failed rule | |
| PY-011 | Sum order values | B | A list of orders | Total revenue from a list | One number | `for` loop | Matches `sum()` | |
| PY-012 | Compound interest | B | Inline | How many years until a balance doubles? | An integer | `while` loop | Loop terminates; edge case of a zero rate is handled | |
| PY-013 | Pair names with values | B | Two lists | Combine names and sales | A list of pairs | `zip`, `enumerate` | Uneven lists are handled with a stated rule | |
| PY-014 | First flagged transaction | B | TrustBank rows | Stop at the first flagged transaction | Its id and position | `break` | Stops early; returns None if there is none | |
| PY-015 | Cross-tab by hand | I | Pairs of labels | Count combinations without a library | A dict of counts | Nested loops, dicts | Sum of counts equals the number of pairs | |
| PY-016 | Off-by-one | B · Debug | A broken loop | A loop skips the last month | A corrected loop and the cause | Indexing, ranges | All 12 months included | |
| PY-017 | Monthly values | B | Monthly sales list | Add, remove and slice months | Three results | Lists, slicing | Q1 and Q4 slices are correct | |
| PY-018 | Stats without libraries | B | A list of values | Min, max and mean by hand | Three numbers | Lists, loops | Matches the built-in functions | |
| PY-019 | Sort by a field | B | List of tuples | Rank products by revenue | A sorted list | `sorted`, `key` | Descending; stable for ties | |
| PY-020 | Orders per status | B | Order statuses | Count each status | A dict of counts | Dicts | Counts sum to the number of orders | |
| PY-021 | Group transactions by account | I | TrustBank rows | Dict of lists keyed by account | `{account: [txns]}` | Dict of lists | Every transaction appears once | |
| PY-022 | Safe access to nested data | I | Nested JSON customer | Read a field that may be missing | Values or a default | Nested dicts, `.get` | No `KeyError` on any of the five test records | |
| PY-023 | Unpack records | B | Tuples | Unpack rows into names | Named variables | Tuples, unpacking | Works for rows with extras using `*rest` | |
| PY-024 | Customers in both months | B | Two sets of ids | Who ordered in both January and February? | Sets of ids | Sets | Intersection, difference and union are correct | |
| PY-025 | Top products with Counter | I | Order lines | Most common product | The top five | `collections.Counter` | Matches a manual sort | |
| PY-026 | Simple inventory lookup | I | A product dict | Report stock for a list of ids | A list with "unknown" for missing | Dicts and lists | Missing ids are reported, not skipped | |
| PY-027 | Margin function | B | Products | Write `margin(price, cost)` | A function and three tests | Functions | Tests pass; zero price handled | |
| PY-028 | Defaults and keywords | B | Inline | Add an optional tax argument | A function with defaults | Keyword args | Calls with and without the argument work | |
| PY-029 | Multiple returns | I | Values | Return min, max and mean together | A tuple and a docstring | Returns, docstrings | Docstring states the types | |
| PY-030 | Sort with a lambda | I | Records | Sort customers by last name then signup | A sorted list | Lambdas, `sorted` | Two-level order is correct | |
| PY-031 | Filter and transform | B | Orders | Net values for orders over a threshold | A list comprehension | Comprehensions | One line; same result as the loop | |
| PY-032 | Lookup tables | I | Products | Build `{id: price}` | A dict comprehension | Dict and set comprehensions | Duplicate ids handled by a stated rule | |
| PY-033 | Sum a large range lazily | I | Large iterable | Total without building a list | A number | Generator expressions | Memory use is constant (explain) | |
| PY-034 | The mutable default | I · Debug | A buggy function | A function remembers items between calls | A fixed function and the cause | Mutable defaults | Two calls are independent | |
| PY-035 | Count rows in a CSV | B | ShopNova `orders.csv` | Rows and columns | Two numbers | `csv` module | Header excluded from the row count | |
| PY-036 | Write a cleaned CSV | I | `orders.csv` | Save only valid rows | A new CSV file | File writing | Row count is original minus the invalid rows | |
| PY-037 | JSON in and out | B | JSON customers | Read, change and write JSON | A modified file | `json` | Output is valid JSON and keeps unchanged fields | |
| PY-038 | Skip bad rows with a log | I | Messy CSV | Parse numbers and keep a skipped list | Clean rows and a log | `try/except`, logging | Every bad row is logged with its line number | |
| PY-039 | Validation function with errors | I | Records | Raise a clear custom error | A validator with tests | Custom exceptions | Messages say which field failed | |
| PY-040 | Read an API response | I | Local JSON file standing in for an API | Parse a list of orders | A list of dicts | `requests`/JSON parsing | Handles a missing field | Use the provided local file |
| PY-041 | Walk through pages | I | Paged JSON files | Fetch pages until empty | All records | Loops, pagination | Record count equals the total in the last page's metadata | |
| PY-042 | Retry and rate limit | I | Simulated flaky source | Retry failed calls with a wait | A robust fetch function | Retries, backoff | Succeeds on the third attempt in the test; gives up after a limit | |
| PY-043 | A notebook others can run | B | Any dataset | Structure a notebook with markdown and code | A notebook that runs top to bottom | Jupyter | Restart-and-run-all succeeds | |
| PY-044 | Vectorised versus loop | B | A million numbers | Compare timing | Two timings and a sentence | NumPy | Same result; vectorised is faster | |
| PY-045 | NumPy statistics and masks | I | Array of values | Mean, standard deviation, percentiles, outliers | Values and a mask | NumPy | Mask count matches a manual rule | |
| PY-046 | Classify and aggregate | I · Interview | Inline numbers | A fizz-buzz twist: label numbers and count each label | Counts per label | Loops, dicts | Correct for 1 to 100 and for an empty list | |
| PY-047 | Pair that sums to a target | A · Interview | TrustBank amounts | Find two transactions that add to a target | A pair or None | Hash lookups | Linear-time solution; handles duplicates | |
| PY-048 | Word frequency | I · Interview | A text | Top five words, ignoring case and punctuation | Five pairs | Strings, Counter | Ties broken alphabetically | |
| PY-049 | Duplicate ids | I · Interview | A list of ids | Find duplicates efficiently | A set of duplicates | Sets | One pass; works with 10 million ids (explain memory) | |
| PY-050 | Flatten nested events | A · Interview | Nested JSON events | Turn nested dicts into flat rows | A list of flat dicts | Recursion, dicts | Nested keys become `a.b.c`; arrays are handled by a stated rule | |
