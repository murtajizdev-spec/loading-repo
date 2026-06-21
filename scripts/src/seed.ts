import { db, languagesTable, coursesTable, chaptersTable, lessonsTable, quizzesTable } from "@workspace/db";

async function seed() {
  console.log("🌱 Seeding database...");

  // Languages
  const [python] = await db.insert(languagesTable).values({
    name: "Python",
    slug: "python",
    description: "A versatile, beginner-friendly language loved for data science, automation, and backend development.",
    color: "#3776AB",
    icon: "🐍",
  }).onConflictDoNothing().returning();

  const [javascript] = await db.insert(languagesTable).values({
    name: "JavaScript",
    slug: "javascript",
    description: "The language of the web — runs in every browser and powers modern full-stack applications.",
    color: "#F7DF1E",
    icon: "✨",
  }).onConflictDoNothing().returning();

  const [typescript] = await db.insert(languagesTable).values({
    name: "TypeScript",
    slug: "typescript",
    description: "JavaScript with superpowers — adds static types for better tooling, refactoring, and confidence.",
    color: "#3178C6",
    icon: "🔷",
  }).onConflictDoNothing().returning();

  console.log("✅ Languages seeded");

  if (!python || !javascript || !typescript) {
    console.log("⚠️  Languages already exist, skipping courses.");
    process.exit(0);
  }

  // Courses
  const [pythonCourse] = await db.insert(coursesTable).values({
    title: "Python Fundamentals",
    slug: "python-fundamentals",
    description: "A complete introduction to Python — from variables and control flow to functions, modules, and file I/O. Perfect for beginners.",
    languageId: python.id,
    difficulty: "beginner",
    duration: "6 hours",
    featured: true,
  }).returning();

  const [jsCourse] = await db.insert(coursesTable).values({
    title: "Modern JavaScript",
    slug: "modern-javascript",
    description: "Master JavaScript from the ground up: DOM manipulation, ES6+, async/await, modules, and practical browser APIs.",
    languageId: javascript.id,
    difficulty: "beginner",
    duration: "8 hours",
    featured: true,
  }).returning();

  const [tsCourse] = await db.insert(coursesTable).values({
    title: "TypeScript in Practice",
    slug: "typescript-in-practice",
    description: "Level up from JavaScript to TypeScript — generics, utility types, strict patterns, and integrating TS into real projects.",
    languageId: typescript.id,
    difficulty: "intermediate",
    duration: "5 hours",
    featured: false,
  }).returning();

  console.log("✅ Courses seeded");

  // Chapters — Python
  const [pyChap1] = await db.insert(chaptersTable).values({ title: "Getting Started", courseId: pythonCourse.id, order: 1 }).returning();
  const [pyChap2] = await db.insert(chaptersTable).values({ title: "Control Flow", courseId: pythonCourse.id, order: 2 }).returning();
  const [pyChap3] = await db.insert(chaptersTable).values({ title: "Functions & Modules", courseId: pythonCourse.id, order: 3 }).returning();

  // Chapters — JavaScript
  const [jsChap1] = await db.insert(chaptersTable).values({ title: "JavaScript Basics", courseId: jsCourse.id, order: 1 }).returning();
  const [jsChap2] = await db.insert(chaptersTable).values({ title: "Working with the DOM", courseId: jsCourse.id, order: 2 }).returning();
  const [jsChap3] = await db.insert(chaptersTable).values({ title: "Asynchronous JavaScript", courseId: jsCourse.id, order: 3 }).returning();

  // Chapters — TypeScript
  const [tsChap1] = await db.insert(chaptersTable).values({ title: "TypeScript Basics", courseId: tsCourse.id, order: 1 }).returning();
  const [tsChap2] = await db.insert(chaptersTable).values({ title: "Advanced Types", courseId: tsCourse.id, order: 2 }).returning();

  console.log("✅ Chapters seeded");

  // Lessons — Python Chapter 1
  const [pyL1] = await db.insert(lessonsTable).values({
    title: "What is Python?",
    slug: "what-is-python",
    chapterId: pyChap1.id,
    order: 1,
    type: "text",
    duration: "5 min",
    content: `## What is Python?

Python is a high-level, interpreted programming language known for its clear, readable syntax and versatility. Created by Guido van Rossum in 1991, Python has become one of the most popular languages in the world.

### Why Python?

- **Readable syntax** — Python code reads almost like plain English
- **Versatile** — used for web development, data science, AI, automation, and more
- **Huge ecosystem** — thousands of libraries for almost any task
- **Strong community** — one of the largest open-source communities

### Where is Python used?

Python powers Instagram, Dropbox, YouTube's server code, and Netflix's recommendation engine. It's the dominant language in machine learning and data science.`,
    codeExample: `# Your first Python program
print("Hello, World!")

# Python can do math
x = 10
y = 3
print(x + y)   # 13
print(x ** y)  # 1000 (x to the power of y)`,
    codeLanguage: "python",
  }).returning();

  const [pyL2] = await db.insert(lessonsTable).values({
    title: "Installing Python & Your First Script",
    slug: "installing-python",
    chapterId: pyChap1.id,
    order: 2,
    type: "text",
    duration: "8 min",
    content: `## Installing Python

Download Python from [python.org](https://python.org) — choose version 3.11 or newer.

### Verifying Installation

Open a terminal and run:

\`\`\`
python --version
\`\`\`

You should see something like \`Python 3.11.4\`.

### Running Your First Script

1. Create a file called \`hello.py\`
2. Add \`print("Hello, World!")\`
3. Run it with \`python hello.py\`

### The Python REPL

You can also run Python interactively — just type \`python\` in your terminal to open the REPL (Read-Eval-Print Loop). It's perfect for experimenting.`,
    codeExample: `# hello.py
name = input("What's your name? ")
print(f"Hello, {name}!")`,
    codeLanguage: "python",
    notes: "The f-string syntax (f\"...\") lets you embed variables directly inside strings using curly braces.",
  }).returning();

  // Lessons — Python Chapter 2
  const [pyL3] = await db.insert(lessonsTable).values({
    title: "If Statements",
    slug: "if-statements",
    chapterId: pyChap2.id,
    order: 1,
    type: "text",
    duration: "10 min",
    content: `## Making Decisions with If Statements

Programs need to make decisions. Python's \`if\` statement lets you run code only when a condition is true.

### Basic Syntax

\`\`\`python
if condition:
    # code runs if condition is True
elif another_condition:
    # runs if second condition is True
else:
    # runs if no condition matched
\`\`\`

### Comparison Operators

| Operator | Meaning |
|----------|---------|
| \`==\` | Equal to |
| \`!=\` | Not equal to |
| \`>\` | Greater than |
| \`<\` | Less than |
| \`>=\` | Greater than or equal |
| \`<=\` | Less than or equal |`,
    codeExample: `age = 20

if age >= 18:
    print("You can vote!")
elif age >= 16:
    print("Almost there!")
else:
    print("Too young to vote.")

# Combining conditions
is_sunny = True
is_warm = True

if is_sunny and is_warm:
    print("Perfect beach day!")`,
    codeLanguage: "python",
  }).returning();

  // Lessons — JavaScript Chapter 1
  const [jsL1] = await db.insert(lessonsTable).values({
    title: "Variables & Data Types",
    slug: "variables-and-data-types",
    chapterId: jsChap1.id,
    order: 1,
    type: "text",
    duration: "12 min",
    content: `## Variables & Data Types in JavaScript

A variable is a named container for storing data. Modern JavaScript has three ways to declare variables.

### \`let\`, \`const\`, and \`var\`

- **\`const\`** — use this by default; value can't be reassigned
- **\`let\`** — use when you need to reassign the variable
- **\`var\`** — old-school, avoid it in modern code

### Primitive Types

JavaScript has 7 primitive types:

1. **String** — \`"hello"\`, \`'world'\`, template literals with backticks
2. **Number** — \`42\`, \`3.14\`, \`-7\`
3. **Boolean** — \`true\`, \`false\`
4. **null** — intentionally empty value
5. **undefined** — variable declared but not assigned
6. **Symbol** — unique identifiers
7. **BigInt** — very large integers`,
    codeExample: `const name = "Alice";
let score = 100;
const isActive = true;

// Template literals
console.log(\`Player \${name} has \${score} points!\`);

// Dynamic typing — JS infers the type
let x = 42;        // number
x = "hello";       // now a string — valid in JS!

// typeof operator
console.log(typeof name);    // "string"
console.log(typeof score);   // "number"`,
    codeLanguage: "javascript",
    notes: "Prefer `const` by default. Only use `let` when you know the value will change.",
  }).returning();

  // Lessons — TypeScript Chapter 1
  const [tsL1] = await db.insert(lessonsTable).values({
    title: "Why TypeScript?",
    slug: "why-typescript",
    chapterId: tsChap1.id,
    order: 1,
    type: "text",
    duration: "8 min",
    content: `## Why TypeScript?

TypeScript is JavaScript with static types. It compiles down to plain JavaScript, so it runs everywhere JS runs.

### The Problem with JavaScript

In JavaScript, type errors only show up at runtime:

\`\`\`js
function greet(name) {
  return "Hello, " + name.toUpperCase();
}
greet(42); // 💥 TypeError at runtime!
\`\`\`

TypeScript catches this at compile time, before you ship.

### Key Benefits

1. **Catch errors early** — in your editor, before running code
2. **Better autocomplete** — your editor knows the shape of every value
3. **Safer refactoring** — rename a property and TypeScript tells you everywhere it's used
4. **Self-documenting code** — types act as inline documentation`,
    codeExample: `// JavaScript — no protection
function add(a, b) {
  return a + b;
}
add("5", 3); // "53" — not what we wanted!

// TypeScript — protected
function addTS(a: number, b: number): number {
  return a + b;
}
addTS("5", 3); // 🚫 Error: Argument of type 'string' is not assignable to parameter of type 'number'`,
    codeLanguage: "typescript",
  }).returning();

  console.log("✅ Lessons seeded");

  // Quizzes — Python What is Python lesson
  await db.insert(quizzesTable).values([
    {
      lessonId: pyL1.id,
      question: "Who created Python?",
      type: "mcq",
      options: JSON.stringify(["Linus Torvalds", "Guido van Rossum", "James Gosling", "Brendan Eich"]),
      correctAnswer: "Guido van Rossum",
      explanation: "Python was created by Guido van Rossum and first released in 1991.",
    },
    {
      lessonId: pyL1.id,
      question: "Python is an interpreted language.",
      type: "true_false",
      options: JSON.stringify(["True", "False"]),
      correctAnswer: "True",
      explanation: "Python code is executed line-by-line by the Python interpreter, making it an interpreted language.",
    },
  ]);

  // Quizzes — If Statements lesson
  await db.insert(quizzesTable).values([
    {
      lessonId: pyL3.id,
      question: "Which operator checks if two values are equal in Python?",
      type: "mcq",
      options: JSON.stringify(["=", "==", "===", "!="]),
      correctAnswer: "==",
      explanation: "The `==` operator compares two values for equality. A single `=` is for assignment, not comparison.",
    },
    {
      lessonId: pyL3.id,
      question: "What keyword is used for an additional condition after an `if` in Python?",
      type: "fill_blank",
      options: JSON.stringify([]),
      correctAnswer: "elif",
      explanation: "Python uses `elif` (short for 'else if') to chain additional conditions.",
    },
  ]);

  // Quizzes — TypeScript lesson
  await db.insert(quizzesTable).values([
    {
      lessonId: tsL1.id,
      question: "TypeScript code runs directly in the browser without any compilation.",
      type: "true_false",
      options: JSON.stringify(["True", "False"]),
      correctAnswer: "False",
      explanation: "TypeScript must be compiled (transpiled) to JavaScript before it can run in a browser.",
    },
  ]);

  console.log("✅ Quizzes seeded");
  console.log("🎉 Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
