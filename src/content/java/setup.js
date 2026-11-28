// Java course: Set up Java on your computer (the "Start here" page).
// Uses SDKMAN! as the recommended JDK manager across platforms, plus native installer alternatives.
import { makeJavaPage } from "./_kit.js";

const hello = `public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}`;

export default makeJavaPage({
  id: "setup",
  number: 0,
  module: 0,
  kind: "setup",
  eyebrow: "Start here",
  packSlug: "setup",
  packTitle: "Set up Java on your computer",
  title: "Set up Java on your computer",
  subtitle: "Install JDK 21 LTS with SDKMAN!, choose an editor and run your first file",
  introduction:
    "Every lesson in this course ends with practice you run on your own computer. This page gets you ready: install JDK 21 LTS with SDKMAN!, check that javac and java work, and run a file you wrote yourself.",
  minutes: 15,
  objectives: [
    "Install JDK 21 LTS with SDKMAN! (or a native installer) on Windows, macOS or Linux",
    "Check which version of Java and javac you have",
    "Compile and run a .java file from the terminal",
    "Open the interactive JShell prompt and leave it again",
    "Know what the exercises, hints and Core Java practice packs look like",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Why you practise on your own computer",
      blocks: [
        { type: "p", lead: true, text: "Reading about Java teaches you very little. Compiling it, running it, reading compiler messages and breaking it teaches you a lot. That is why each lesson here is short and each one finishes with exercises for you to do." },
        { type: "p", text: "You will copy code from the page, compile and run it in a terminal, and compare what you see with the output shown under the code. Nothing runs inside this website, so there is nothing to wait for and nothing to sign in to. The code runs on your machine, on a real Java Development Kit (JDK)." },
        { type: "list", items: [
          { title: "What you need", text: "A computer running Windows, macOS or Linux, an internet connection for the install, and about fifteen minutes." },
          { title: "Which Java", text: "The course uses Java 21 LTS as its baseline, and covers Java 8 through Java 27. When an example uses a feature added after Java 21, its code carries a badge such as “Java 25+”." },
          { title: "What it costs", text: "Nothing. OpenJDK distributions such as Eclipse Temurin, SDKMAN! and every tool on this page are free." },
        ] },
      ],
    },
    {
      id: "install",
      short: "Install",
      title: "Install Java with SDKMAN!",
      minutes: 5,
      blocks: [
        { type: "p", text: "We recommend [SDKMAN!](https://sdkman.io/), a free command-line tool for managing Java versions. It lets you install Eclipse Temurin (an open-source OpenJDK build), switch between Java 17, 21 and 25 in one command, and sets JAVA_HOME and PATH for you automatically." },
        { type: "p", text: "Step one is to install SDKMAN! itself. Choose your operating system below. The page remembers your choice across lessons." },
        { type: "os", tabs: [
          { os: "windows", blocks: [
            { type: "p", text: "SDKMAN! runs in a Unix shell such as **Git Bash** (included with [Git for Windows](https://gitforwindows.org/)) or **WSL2** (Ubuntu on Windows). Open Git Bash or your WSL terminal and run:" },
            { type: "code", lang: "bash", code: 'curl -s "https://get.sdkman.io" | bash\nsource "$HOME/.sdkman/bin/sdkman-init.sh"', verify: false, reason: "Downloads and installs SDKMAN!." },
            { type: "aside", title: "Prefer native PowerShell without Git Bash or WSL?", text: "You can install Eclipse Temurin JDK 21 directly with WinGet (`winget install EclipseAdoptium.Temurin.21.JDK`) or download the `.msi` installer from [adoptium.net](https://adoptium.net/). Enable the “Set JAVA_HOME variable” option during setup, then open a new terminal." },
          ] },
          { os: "macos", blocks: [
            { type: "p", text: "Open Terminal (Cmd + Space, type Terminal) and run the installer command from [sdkman.io](https://sdkman.io/install/):" },
            { type: "code", lang: "bash", code: 'curl -s "https://get.sdkman.io" | bash\nsource "$HOME/.sdkman/bin/sdkman-init.sh"', verify: false, reason: "Downloads and installs SDKMAN!." },
            { type: "p", text: "If macOS asks you to install the Command Line Developer Tools or `unzip`/`zip`, follow the prompt once, then re-run the command." },
          ] },
          { os: "linux", blocks: [
            { type: "p", text: "Make sure `curl`, `zip` and `unzip` are installed (`sudo apt install curl zip unzip` on Ubuntu/Debian), then open a terminal and run:" },
            { type: "code", lang: "bash", code: 'curl -s "https://get.sdkman.io" | bash\nsource "$HOME/.sdkman/bin/sdkman-init.sh"', verify: false, reason: "Downloads and installs SDKMAN!." },
          ] },
        ] },
        { type: "aside", title: "A word of care", text: "That command downloads the official SDKMAN! install script and runs it. You can inspect it first by opening [get.sdkman.io](https://get.sdkman.io) in your browser. After installing, open a new terminal window or run the `source` line so `sdk` is available." },
        { type: "p", text: "Step two is to list available Java builds and install **Eclipse Temurin 21 LTS** (`tem` = Eclipse Temurin). The first command lists every vendor and version; the second installs Java 21 LTS:" },
        { type: "code", lang: "bash", code: "sdk list java\nsdk install java 21-tem", verify: false, reason: "Lists and installs JDK 21 via SDKMAN!." },
        { type: "p", text: "If `21-tem` asks for a full identifier on your machine, copy the latest `21.0.x-tem` identifier shown in `sdk list java` (for example `sdk install java 21.0.4-tem`). When SDKMAN! asks whether to set it as default, type `y` and press Enter." },
      ],
    },
    {
      id: "check",
      short: "Check",
      title: "Check that it works",
      minutes: 2,
      blocks: [
        { type: "p", text: "Ask both the Java launcher (`java`) and the Java compiler (`javac`) for their versions. Both must be available and show version 21 or newer." },
        { type: "code", lang: "bash", code: "java --version\njavac --version", output: "openjdk 21.0.x ...\njavac 21.0.x", outputLabel: "You should see something like", verify: false, reason: "The exact patch number depends on the machine." },
        { type: "p", text: "You can also ask SDKMAN! which JDK is active in your current shell:" },
        { type: "code", lang: "bash", code: "sdk current java", output: "Using java version 21.0.x-tem", outputLabel: "You should see", verify: false, reason: "Depends on whether SDKMAN! was used." },
        { type: "p", text: "Prefer to let Java itself confirm the version? Start `jshell`, paste the line below, and press Enter:" },
        { type: "code", lang: "jshell", code: "jshell> Runtime.version().feature() >= 21\n$1 ==> true", note: "true means your JDK is Java 21 or newer." },
      ],
    },
    {
      id: "editor",
      short: "Editor",
      title: "Choose an editor",
      minutes: 1,
      blocks: [
        { type: "p", text: "Java files are plain text ending in `.java`, so any text editor can write them. A code editor or IDE adds syntax highlighting, compiler error underlines and a built-in terminal." },
        { type: "list", items: [
          { title: "Visual Studio Code", text: "A free, lightweight editor ([download](https://code.visualstudio.com/)). Install the [Extension Pack for Java](https://marketplace.visualstudio.com/items?itemName=vscjava.vscode-java-pack) and open its built-in terminal." },
          { title: "IntelliJ IDEA Community Edition", text: "A dedicated free Java IDE ([download](https://www.jetbrains.com/idea/download/)). Great once projects grow across several files, though for Module 1 running `javac` and `java` in a terminal helps you see every step clearly." },
          { title: "Any editor you already like", text: "If it saves plain `.java` files, it works. Run `javac` and `java` from your terminal as shown below." },
        ] },
        { type: "aside", title: "One habit worth starting now", text: "Make a folder for this course, for example `java-practice`, and keep your practice files inside it. Always open your terminal in that folder when compiling and running." },
      ],
    },
    {
      id: "first-file",
      short: "First file",
      title: "Compile and run your first file",
      minutes: 3,
      blocks: [
        { type: "p", text: "In your `java-practice` folder, create a file named `Hello.java`. The file name **must** match the `public class` name (`Hello`), including capital letters." },
        { type: "code", filename: "Hello.java", code: hello, output: "Hello, Java!" },
        { type: "p", text: "Open a terminal in that folder, compile the file with `javac`, and run the compiled class with `java`:" },
        { type: "code", lang: "bash", code: "javac Hello.java\njava Hello", verify: false, reason: "Same program as Hello.java above, which is checked." },
        { type: "p", text: "Notice the difference: `javac` takes the `.java` file name (and creates `Hello.class`), while `java` takes the class name (`Hello`, without `.class`). Since Java 11, you can also run a single source file directly with `java Hello.java` for quick experiments." },
        { type: "trace", caption: "Java runs main from top to bottom, one statement at a time", code: 'String name = "Asha";\nString greeting = "Hello, " + name;\nSystem.out.println(greeting);\nSystem.out.println(greeting.length());', steps: [
          { line: 1, vars: {}, out: "" },
          { line: 2, vars: { name: '"Asha"' }, out: "" },
          { line: 3, vars: { name: '"Asha"', greeting: '"Hello, Asha"' }, out: "" },
          { line: 4, vars: { name: '"Asha"', greeting: '"Hello, Asha"' }, out: "Hello, Asha\n" },
          { line: 4, vars: { name: '"Asha"', greeting: '"Hello, Asha"' }, out: "Hello, Asha\n11\n", done: true },
        ] },
        { type: "h3", text: "The interactive prompt (JShell)" },
        { type: "p", text: "Run `jshell` in your terminal and Java opens an interactive `jshell>` prompt. Type an expression and it evaluates it immediately without needing a class or `main` method:" },
        { type: "code", lang: "jshell", code: 'jshell> 2 + 3\n$1 ==> 5\njshell> "java".toUpperCase()\n$2 ==> "JAVA"', note: "Do not type jshell>. Copy sends only the expressions." },
        { type: "p", text: "Type `/exit` and press Enter to leave JShell." },
        { type: "internals", title: "What happens when you run javac and java", blocks: [
          { type: "p", text: "`javac Hello.java` checks your syntax and types, then translates your source into JVM bytecode stored in `Hello.class`. Next, `java Hello` starts the Java Virtual Machine, loads `Hello.class`, verifies the bytecode, and executes `main`." },
          { type: "p", text: "You will explore this pipeline in Module 1 and in depth in Module 27." },
        ] },
      ],
    },
    {
      id: "versions",
      short: "Switching JDKs",
      title: "Managing multiple Java versions with SDKMAN!",
      minutes: 1,
      blocks: [
        { type: "p", text: "Real projects often run on different Java LTS versions (for example Java 17 on an older service and Java 21 or 25 on a new one). SDKMAN! lets you keep multiple JDKs side by side and switch cleanly." },
        { type: "code", lang: "bash", code: "sdk install java 25-tem\nsdk use java 25-tem\nsdk default java 21-tem", verify: false, reason: "Installs and switches JDK versions in the shell." },
        { type: "p", text: "`sdk use` changes Java only for your current terminal window; `sdk default` sets the version used whenever you open a new terminal." },
      ],
    },
    {
      id: "practice",
      short: "Practice",
      title: "How practice works in this course",
      minutes: 4,
      blocks: [
        { type: "p", text: "Every lesson ends with six exercises across five kinds. Try these four now to confirm your JDK and practice-pack workflow work." },
        { type: "list", items: [
          { title: "Predict", text: "Read the code and decide what it prints (or whether it compiles) before running it." },
          { title: "Fix the bug", text: "The code fails to compile or gives the wrong result. Read the message and fix it." },
          { title: "Complete the code", text: "Most of the program is written. Fill in the missing piece." },
          { title: "Build", text: "Write a method or program from a clear specification." },
          { title: "Challenge", text: "A slightly harder problem combining the lesson’s ideas." },
        ] },
        {
          type: "exercise", id: "predict-math", kind: "predict", title: "Which operator goes first?",
          prompt: "Do not run this yet. Decide what it prints, then save it as PredictMath.java, compile and run it.",
          code: `public class PredictMath {
    public static void main(String[] args) {
        System.out.println(2 + 3 * 4);
    }
}`, filename: "PredictMath.java", expected: "14",
          hints: ["Multiplication is performed before addition, just as in arithmetic."],
          solution: { code: `public class PredictMath {
    public static void main(String[] args) {
        System.out.println(2 + 3 * 4);
    }
}`, output: "14", explanation: "3 * 4 evaluates to 12 first, then 2 + 12 gives 14." },
        },
        {
          type: "exercise", id: "fix-semicolon", kind: "fix", title: "One semicolon missing",
          prompt: "Save this as Broken.java and compile it with javac Broken.java. Read the compiler error and fix it so it prints Hello, Java!.",
          code: `public class Broken {
    public static void main(String[] args) {
        System.out.println("Hello, Java!")
    }
}`, filename: "Broken.java", verify: false, reason: "Starter code fails to compile on purpose.", expected: "Hello, Java!",
          hints: ["Read the compiler message: it points to the line and says ';' expected."],
          solution: { code: `public class Broken {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}`, output: "Hello, Java!", explanation: "Every Java statement ends with a semicolon (;)." },
        },
        {
          type: "exercise", id: "complete-name", kind: "complete", title: "Fill the gap",
          prompt: "Replace the three underscores so the program prints Hello, Asha!.",
          code: `public class Gap {
    public static void main(String[] args) {
        String name = "Asha";
        System.out.println("Hello, " + ___ + "!");
    }
}`, filename: "Gap.java", verify: false, reason: "Placeholder ___ does not compile on purpose.", expected: "Hello, Asha!",
          hints: ["Put the variable name (without quotes) where ___ is."],
          solution: { code: `public class Gap {
    public static void main(String[] args) {
        String name = "Asha";
        System.out.println("Hello, " + name + "!");
    }
}`, output: "Hello, Asha!", explanation: "name holds \"Asha\", so + joins the three strings into Hello, Asha!." },
        },
        {
          type: "exercise", id: "build-greet", kind: "build", title: "Write a greeting method",
          prompt: "Complete Exercises.greet(String name) so it returns \"Hello, <name>!\" (for example, greet(\"Asha\") returns \"Hello, Asha!\"). Download the practice pack below to compile and run the zero-dependency Java tests.",
          starter: `public static String greet(String name) {
    // Return "Hello, " followed by name and "!"
    return "";
}`,
          code: `public class GreetDemo {
    public static String greet(String name) {
        return "";
    }

    public static void main(String[] args) {
        System.out.println(greet("Asha"));
    }
}`, filename: "GreetDemo.java", expected: "Hello, Asha!",
          hints: ["Join \"Hello, \" + name + \"!\" and return the resulting String."],
          solution: {
            packCode: `public static String greet(String name) {
    return "Hello, " + name + "!";
}`,
            code: `public class GreetDemo {
    public static String greet(String name) {
        return "Hello, " + name + "!";
    }

    public static void main(String[] args) {
        System.out.println(greet("Asha"));
    }
}`, output: "Hello, Asha!", explanation: "Returning a String instead of printing directly lets both main and TestExercises check the result." },
          tests: `checkEquals("Hello, Asha!", Exercises.greet("Asha"), "greets Asha");
checkEquals("Hello, Ravi!", Exercises.greet("Ravi"), "greets Ravi");`,
        },
        { type: "h3", text: "Core Java practice packs (no Maven or Gradle needed)" },
        { type: "p", text: "Practice packs hold `Exercises.java` (methods to complete) and `TestExercises.java` (a plain-Java test runner). Unzip the folder, open a terminal inside it, and run:" },
        { type: "pack", slug: "setup", title: "Setup practice pack", text: "One starter exercise and its plain-Java tests to verify your JDK works." },
        { type: "code", lang: "bash", code: "javac Exercises.java TestExercises.java && java TestExercises", verify: false, reason: "Runs the learner's own downloaded pack; the answer key is verified separately." },
      ],
    },
    {
      id: "trouble",
      short: "If it fails",
      title: "If something does not work",
      minutes: 1,
      blocks: [
        { type: "table", columns: ["Where", "What to try"], rows: [
          { label: "“sdk: command not found”", cells: ["Any system", "Open a new terminal window or run source \"$HOME/.sdkman/bin/sdkman-init.sh\"."] },
          { label: "“javac: command not found”", cells: ["Any system", "Only a JRE is on PATH, or SDKMAN! is not initialized. Install a full JDK via sdk install java 21-tem."] },
          { label: "“class Hello is public, should be declared in a file named Hello.java”", cells: ["Any system", "Rename the file so its name and capitalization match the public class name exactly."] },
          { label: "“Could not find or load main class Hello”", cells: ["Any system", "Run java Hello (no .class suffix) from the folder containing Hello.class."] },
          { label: "Java version is older than 21", cells: ["Any system", "Run sdk install java 21-tem and sdk default java 21-tem, then check java --version."] },
        ] },
      ],
    },
  ],
  takeaways: [
    "SDKMAN! installs and switches OpenJDK builds cleanly across macOS, Linux, and Windows (Git Bash / WSL2).",
    "Check both java --version and javac --version to confirm a full JDK 21+ is active.",
    "public class Foo must live in Foo.java; compile with javac Foo.java and run with java Foo.",
    "jshell gives an interactive prompt for quick experiments; /exit leaves it.",
    "Course practice packs compile and run with plain javac and java — no Maven, Gradle, or external libraries required.",
  ],
  next: { id: "m01-overview", connection: "With JDK 21 installed and your first file compiled, start Module 1 to learn what Java is, how the JVM works, and how to write clean programs." },
  references: [
    { title: "SDKMAN! Installation and Usage", author: "SDKMAN!", url: "https://sdkman.io/usage/", note: "Installing and switching JDK versions with sdk." },
    { title: "Eclipse Temurin JDK Downloads", author: "Adoptium", url: "https://adoptium.net/", note: "Open-source OpenJDK binaries for Windows, macOS and Linux." },
    { title: "JShell User's Guide", author: "Oracle", url: "https://docs.oracle.com/en/java/javase/21/jshell/introduction-jshell.html", note: "Using the interactive Java shell." },
    { title: "JEP 330: Launch Single-File Source-Code Programs", author: "OpenJDK", url: "https://openjdk.org/jeps/330", note: "Running java Hello.java directly." },
  ],
});

