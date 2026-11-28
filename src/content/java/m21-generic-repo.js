// Module 21, Project 6: Generic in-memory repository and query engine.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m21-generic-repo",
  n: 101,
  base: 95,
  module: 21,
  title: "Project 6: Generic in-memory repository and query engine",
  subtitle: "Generic Repository<T, ID>, PECS wildcards (? super T), Predicate filters and Optional results",
  intro:
    "Build a reusable generic CRUD repository and query engine in Pure Core Java using bounded generics, Function<T, ID> key extractors, contravariant Predicate<? super T> filters (PECS), and Comparator sorting.",
  uses: "Modules 11, 12, 13 and 14: Generics/PECS, Collections, Lambdas/Predicates, Streams and Optional",
  minutes: 25,
  objectives: [
    "Design InMemoryRepository<T, ID> parameterized by Function<T, ID> id extractor",
    "Accept Predicate<? super T> and Comparator<? super T> (PECS consumer super) in query methods",
    "Return Optional<T> cleanly on lookups instead of returning null",
  ],
  plan: [
    p("Support any entity record cleanly via `new InMemoryRepository<Book, String>(Book::isbn)`."),
    h3("API design"),
    table(["Method", "Signature", "Behavior"],
      ["`save(T entity)`", "`T save(T entity)`", "Stores/overwrites by `idExtractor.apply(entity)` cleanly."],
      ["`findById(ID id)`", "`Optional<T> findById(ID id)`", "Returns `Optional.ofNullable(store.get(id))`."],
      ["`query(...)`", "`List<T> query(Predicate<? super T> filter, Comparator<? super T> sort, int limit)`", "Streams, filters, sorts, limits cleanly."],
    ),
  ],
  project: {
    title: "GenericRepoApp",
    goal: "Implement `InMemoryRepository<T, ID>` with `save`, `findById`, `deleteById` and `query(filter, sort, limit)` using PECS wildcards cleanly.",
    requirements: [
      "Store records inside a `LinkedHashMap<ID, T>` for deterministic insertion order",
      "Accept `Predicate<? super T>` and `Comparator<? super T>` inside `query(...)`",
      "Verify superclass predicates (`Predicate<Identifiable>`) compile smoothly thanks to `? super T`",
    ],
    steps: [
      "Define `interface Identifiable { String id(); }` and `record Product(String id, String name, int price) implements Identifiable {}`.",
      "Implement `InMemoryRepository<T, ID>` taking `Function<? super T, ? extends ID>`.",
      "Query products filtered with `Identifiable` predicate and sorted by price.",
    ],
    starter: {
      filename: "GenericRepoApp.java",
      code: `import java.util.*;\nimport java.util.function.*;\n\npublic class GenericRepoApp {\n    public static void main(String[] args) {\n        // TODO: build InMemoryRepository<T, ID> with PECS filter/sort query()\n    }\n}\n`,
    },
    stretch: [
      "Add paginated queries returning a custom `record Page<T>(List<T> items, int total, int page)`.",
      "Add thread safety using `ReentrantReadWriteLock` cleanly.",
    ],
    solution: {
      filename: "GenericRepoApp.java",
      output: "Find p2: Mouse\nTop query: [Keyboard, Mouse]",
      code: `import java.util.*;\nimport java.util.function.*;\n\npublic class GenericRepoApp {\n    interface Identifiable { String id(); }\n    record Product(String id, String name, int price) implements Identifiable {}\n\n    static class InMemoryRepository<T, ID> {\n        private final Map<ID, T> store = new LinkedHashMap<>();\n        private final Function<? super T, ? extends ID> idFn;\n\n        InMemoryRepository(Function<? super T, ? extends ID> idFn) {\n            this.idFn = Objects.requireNonNull(idFn);\n        }\n\n        T save(T item) { store.put(idFn.apply(item), item); return item; }\n        Optional<T> findById(ID id) { return Optional.ofNullable(store.get(id)); }\n        boolean deleteById(ID id) { return store.remove(id) != null; }\n\n        List<T> query(Predicate<? super T> filter, Comparator<? super T> order, int limit) {\n            return store.values().stream().filter(filter).sorted(order).limit(limit).toList();\n        }\n    }\n\n    public static void main(String[] args) {\n        var repo = new InMemoryRepository<Product, String>(Product::id);\n        repo.save(new Product("p1", "Keyboard", 80));\n        repo.save(new Product("p2", "Mouse", 30));\n        repo.save(new Product("x3", "Cable", 15));\n        System.out.println("Find p2: " + repo.findById("p2").map(Product::name).orElse("none"));\n        Predicate<Identifiable> onlyP = item -> item.id().startsWith("p"); // superclass predicate works via ? super T!\n        List<String> topNames = repo.query(onlyP, Comparator.comparingInt(Product::price).reversed(), 2)\n            .stream().map(Product::name).toList();\n        System.out.println("Top query: " + topNames);\n    }\n}`,
    },
    solutionNote:
      "Using Predicate<? super T> allows passing a reusable Predicate<Identifiable> directly to a Repository<Product, String>.",
  },
  extend: [
    "Add secondary hash index support (`Map<K, Set<ID>>`) for fast lookup by category.",
    "Expose `Map<G, List<T>> groupBy(Function<? super T, ? extends G> classifier)` cleanly.",
  ],
  takeaways: [
    "PECS wildcards (`? super T` on consumer predicates/comparators, `? extends` on producers) maximize API composability cleanly.",
    "Always pair repository `find*` lookups with `Optional<T>` rather than returning nullable results.",
  ],
  next: {
    id: "m21-jdbc-registry",
    connection: "Next project: architect a JDBC Student & Course Registry CLI with PreparedStatement security and transaction plans.",
  },
  references: [
    { title: "Effective Java — Generics PECS & Optional Return Types", author: "Joshua Bloch", year: 2018, note: "API ergonomics with wildcards and streams." },
  ],
});

