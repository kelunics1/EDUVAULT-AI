import type {
  AcademicYearItem,
  ChapterItem,
  LearningResourceItem,
  LessonItem,
  ProgramItem,
  SubjectItem,
} from '../types/eduVault';

export const HERO_IMAGE_URL = '/src/assets/images/hero_blueprint_campus_1796958155112.jpg';

export const YEAR_IMAGE_URLS: Record<number, string> = {
  1: '/src/assets/images/year_1_fundamentals_1796958155720.jpg',
  2: '/src/assets/images/year_2_core_cpe_1796958157452.jpg',
  3: '/src/assets/images/year_3_architecture_1796958156439.jpg',
  4: '/src/assets/images/year_4_capstone_1796958156572.jpg',
};

export const DEMO_PROGRAMS: ProgramItem[] = [
  {
    programId: 'prog_bscpe',
    programCode: 'BS-CpE',
    programName: 'Bachelor of Science in Computer Engineering',
    programDescription:
      'Sample demonstration curriculum spanning hardware-software co-design, digital logic, computer architecture, operating systems, networks, and embedded capstone engineering. Administrators can customize or replace all subjects.',
    status: 'active',
  },
];

export const DEMO_ACADEMIC_YEARS: AcademicYearItem[] = [
  {
    yearId: 'year_1',
    programId: 'prog_bscpe',
    yearNumber: 1,
    yearTitle: '1st Year College',
    subtitle: 'Fundamentals and General Education',
    description:
      'Build strong computational thinking, structured programming habits, computing systems literacy, and engineering mathematics foundations.',
    displayOrder: 1,
    imageUrl: YEAR_IMAGE_URLS[1],
  },
  {
    yearId: 'year_2',
    programId: 'prog_bscpe',
    yearNumber: 2,
    yearTitle: '2nd Year College',
    subtitle: 'Core Computer Engineering Subjects',
    description:
      'Master combinational and sequential digital logic, algorithmic data structures, and object-oriented engineering design.',
    displayOrder: 2,
    imageUrl: YEAR_IMAGE_URLS[2],
  },
  {
    yearId: 'year_3',
    programId: 'prog_bscpe',
    yearNumber: 3,
    yearTitle: '3rd Year College',
    subtitle: 'Advanced Computer Engineering Subjects',
    description:
      'Explore processor microarchitecture, memory hierarchies, operating system kernels, and relational data engineering.',
    displayOrder: 3,
    imageUrl: YEAR_IMAGE_URLS[3],
  },
  {
    yearId: 'year_4',
    programId: 'prog_bscpe',
    yearNumber: 4,
    yearTitle: '4th Year College',
    subtitle: 'Specialization, Professional Practice, and Capstone',
    description:
      'Apply hardware-software integration in embedded microcontroller systems, engineering design methodology, and capstone research.',
    displayOrder: 4,
    imageUrl: YEAR_IMAGE_URLS[4],
  },
];

export const DEMO_SUBJECTS: SubjectItem[] = [
  // 1st Year (3 subjects)
  {
    subjectId: 'sub_y1_prog',
    programId: 'prog_bscpe',
    yearId: 'year_1',
    yearNumber: 1,
    subjectCode: 'CPE 101',
    subjectName: 'Programming Fundamentals',
    description:
      'Sample demonstration course introducing problem decomposition, variables, data types, control flow, and structured C/Python programming.',
    objectives: [
      'Translate engineering problems into clear step-by-step algorithms.',
      'Select appropriate primitive data types and memory representations.',
      'Construct reliable branching and iterative control structures.',
    ],
    imageUrl: YEAR_IMAGE_URLS[1],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 1,
  },
  {
    subjectId: 'sub_y1_intro',
    programId: 'prog_bscpe',
    yearId: 'year_1',
    yearNumber: 1,
    subjectCode: 'CPE 102',
    subjectName: 'Introduction to Computing',
    description:
      'Sample demonstration overview of computing evolution, binary representation, hardware layers, and basic software tooling.',
    objectives: [
      'Explain how hardware and software layers cooperate inside a computer.',
      'Convert between decimal, binary, and hexadecimal data values.',
      'Understand basic operating environments and engineering workflows.',
    ],
    imageUrl: YEAR_IMAGE_URLS[1],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 2,
  },
  {
    subjectId: 'sub_y1_math',
    programId: 'prog_bscpe',
    yearId: 'year_1',
    yearNumber: 1,
    subjectCode: 'MATH 101',
    subjectName: 'Engineering Mathematics',
    description:
      'Sample demonstration foundation in algebraic modeling, trigonometry, and differential calculus concepts used in circuit and signal analysis.',
    objectives: [
      'Solve linear and polynomial models encountered in engineering.',
      'Analyze rates of change using derivatives and tangent slopes.',
      'Apply vectors and complex quantities to physical engineering problems.',
    ],
    imageUrl: YEAR_IMAGE_URLS[1],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 3,
  },

  // 2nd Year (3 subjects)
  {
    subjectId: 'sub_y2_dld',
    programId: 'prog_bscpe',
    yearId: 'year_2',
    yearNumber: 2,
    subjectCode: 'CPE 201',
    subjectName: 'Digital Logic Design',
    description:
      'Sample demonstration course covering number systems, truth tables, logic gates, Boolean algebra theorems, and combinational circuit minimization.',
    objectives: [
      'Convert numbers fluently across binary, octal, decimal, and hexadecimal.',
      'Analyze AND, OR, NOT, NAND, NOR, and XOR gate networks.',
      'Simplify Boolean expressions using algebraic laws and Karnaugh maps.',
    ],
    imageUrl: YEAR_IMAGE_URLS[2],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 1,
  },
  {
    subjectId: 'sub_y2_dsa',
    programId: 'prog_bscpe',
    yearId: 'year_2',
    yearNumber: 2,
    subjectCode: 'CPE 202',
    subjectName: 'Data Structures and Algorithms',
    description:
      'Sample demonstration study of asymptotic complexity, linear lists, stacks, queues, trees, and searching/sorting performance.',
    objectives: [
      'Evaluate time and space complexity using Big-O notation.',
      'Implement arrays, linked lists, stacks, and queues cleanly.',
      'Select efficient tree and sorting structures for engineering tasks.',
    ],
    imageUrl: YEAR_IMAGE_URLS[2],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 2,
  },
  {
    subjectId: 'sub_y2_oop',
    programId: 'prog_bscpe',
    yearId: 'year_2',
    yearNumber: 2,
    subjectCode: 'CPE 203',
    subjectName: 'Object-Oriented Programming',
    description:
      'Sample demonstration course on modular software design using classes, encapsulation, inheritance, polymorphism, and interface contracts.',
    objectives: [
      'Model domain entities cleanly with encapsulated state and behavior.',
      'Apply inheritance and interfaces without creating rigid hierarchies.',
      'Write maintainable, testable object-oriented modules.',
    ],
    imageUrl: YEAR_IMAGE_URLS[2],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 3,
  },

  // 3rd Year (3 subjects)
  {
    subjectId: 'sub_y3_arch',
    programId: 'prog_bscpe',
    yearId: 'year_3',
    yearNumber: 3,
    subjectCode: 'CPE 301',
    subjectName: 'Computer Architecture',
    description:
      'Sample demonstration course examining instruction set principles, CPU datapath and control units, pipelining, and multi-level memory hierarchies.',
    objectives: [
      'Distinguish computer organization from instruction set architecture.',
      'Trace instruction fetch-decode-execute cycles through CPU components.',
      'Analyze cache locality, hit rates, and virtual memory tradeoffs.',
    ],
    imageUrl: YEAR_IMAGE_URLS[3],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 1,
  },
  {
    subjectId: 'sub_y3_os',
    programId: 'prog_bscpe',
    yearId: 'year_3',
    yearNumber: 3,
    subjectCode: 'CPE 302',
    subjectName: 'Operating Systems',
    description:
      'Sample demonstration course covering kernel scheduling, processes and threads, concurrency synchronization, and virtual memory management.',
    objectives: [
      'Compare process and thread execution contexts in modern kernels.',
      'Apply CPU scheduling policies to balance throughput and latency.',
      'Prevent race conditions and deadlocks using synchronization primitives.',
    ],
    imageUrl: YEAR_IMAGE_URLS[3],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 2,
  },
  {
    subjectId: 'sub_y3_dbms',
    programId: 'prog_bscpe',
    yearId: 'year_3',
    yearNumber: 3,
    subjectCode: 'CPE 303',
    subjectName: 'Database Management Systems',
    description:
      'Sample demonstration course on relational data modeling, schema normalization, SQL querying, indexing, and ACID transaction guarantees.',
    objectives: [
      'Design normalized relational schemas free of update anomalies.',
      'Formulate accurate SQL joins, aggregations, and constraints.',
      'Explain B-tree indexing and ACID concurrency control.',
    ],
    imageUrl: YEAR_IMAGE_URLS[3],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 3,
  },

  // 4th Year (3 subjects)
  {
    subjectId: 'sub_y4_emb',
    programId: 'prog_bscpe',
    yearId: 'year_4',
    yearNumber: 4,
    subjectCode: 'CPE 401',
    subjectName: 'Embedded Systems',
    description:
      'Sample demonstration course exploring real-time constraints, microcontroller architectures, peripheral interfaces (UART, SPI, I2C), and sensor-actuator integration.',
    objectives: [
      'Contrast general-purpose processors with deterministic embedded MCUs.',
      'Trace GPIO, timer, ADC, and serial bus hardware interactions.',
      'Design reliable firmware architectures for real-world hardware.',
    ],
    imageUrl: YEAR_IMAGE_URLS[4],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 1,
  },
  {
    subjectId: 'sub_y4_design',
    programId: 'prog_bscpe',
    yearId: 'year_4',
    yearNumber: 4,
    subjectCode: 'CPE 402',
    subjectName: 'Computer Engineering Design',
    description:
      'Sample demonstration course covering systems engineering requirements, hardware-software partitioning, verification plans, and prototype validation.',
    objectives: [
      'Write testable functional and non-functional engineering requirements.',
      'Evaluate hardware-software design tradeoffs against cost and power.',
      'Create system integration and verification test matrices.',
    ],
    imageUrl: YEAR_IMAGE_URLS[4],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 2,
  },
  {
    subjectId: 'sub_y4_cap',
    programId: 'prog_bscpe',
    yearId: 'year_4',
    yearNumber: 4,
    subjectCode: 'CPE 403',
    subjectName: 'Capstone & Professional Practice',
    description:
      'Sample demonstration seminar on engineering research methodology, technical documentation, ethics, intellectual property, and capstone project defense.',
    objectives: [
      'Structure rigorous engineering research hypotheses and benchmarks.',
      'Apply professional engineering ethics and safety standards.',
      'Prepare technical reports and live system demonstrations.',
    ],
    imageUrl: YEAR_IMAGE_URLS[4],
    isSampleDemo: true,
    status: 'published',
    displayOrder: 3,
  },
];

export const DEMO_CHAPTERS: ChapterItem[] = DEMO_SUBJECTS.map((sub) => ({
  chapterId: `chap_${sub.subjectId}`,
  subjectId: sub.subjectId,
  chapterTitle: `Module 1: Core Foundations of ${sub.subjectName}`,
  chapterDescription: `Sample demonstration module introducing core concepts, worked examples, and practice exercises for ${sub.subjectName}.`,
  displayOrder: 1,
  status: 'published',
}));

export const DEMO_LESSONS: LessonItem[] = [
  // ================= YEAR 1: PROGRAMMING FUNDAMENTALS =================
  {
    lessonId: 'les_y1_prog_1',
    subjectId: 'sub_y1_prog',
    chapterId: 'chap_sub_y1_prog',
    yearNumber: 1,
    lessonType: 'lecture',
    lessonTitle: 'Introduction to Programming',
    lessonDescription: 'Sample lesson explaining how algorithms, source code, and compilers turn human logic into executable machine instructions.',
    learningObjectives: [
      'Define what a computer program and an algorithm are.',
      'Differentiate between compiled and interpreted languages.',
      'Trace a simple input-process-output (IPO) engineering problem.',
    ],
    lessonContent: `### Overview
Programming is the discipline of writing unambiguous, step-by-step instructions that a computer processor can execute reliably. Before writing a single line of code, engineers formulate an **algorithm**—a finite sequence of well-defined operations that transforms inputs into desired outputs.

### The Input-Process-Output (IPO) Model
Every engineering software module can be broken down into three stages:
1. **Input**: Acquiring raw measurements, keyboard input, or sensor readings.
2. **Process**: Performing arithmetic, comparisons, or data transformations.
3. **Output**: Displaying results, writing logs, or driving hardware actuators.

### From Source Code to Execution
High-level languages (such as C, C++, and Python) allow humans to reason clearly without writing raw binary opcodes. A **compiler** (like GCC for C) translates the entire source file into native machine code before execution, whereas an **interpreter** (like CPython) executes instructions line by line through a runtime virtual machine.`,
    importantTerms: ['Algorithm', 'Source Code', 'Compiler', 'Interpreter', 'Input-Process-Output (IPO)'],
    examples: 'Example: Converting Celsius sensor temperature to Fahrenheit using F = (C * 9 / 5) + 32 takes one input (C), applies an arithmetic process, and prints F.',
    codeSnippet: `#include <stdio.h>

int main(void) {
    double celsius = 25.0;
    double fahrenheit = (celsius * 9.0 / 5.0) + 32.0;
    printf("%.1f C = %.1f F\\n", celsius, fahrenheit);
    return 0;
}`,
    formulas: 'F = (C × 9 / 5) + 32',
    practiceExercises: [
      'Write an IPO table for calculating the total resistance of two resistors in series.',
      'Explain why a syntax error prevents compilation while a logic error produces wrong output.',
    ],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    diagramCaption: 'IPO Pipeline: Sensor Input -> Arithmetic Logic -> Formatted Output',
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y1_prog_2',
    subjectId: 'sub_y1_prog',
    chapterId: 'chap_sub_y1_prog',
    yearNumber: 1,
    lessonType: 'lecture',
    lessonTitle: 'Variables and Data Types',
    lessonDescription: 'Sample lesson on typed memory allocation, integer vs floating-point precision, characters, and booleans.',
    learningObjectives: [
      'Declare and initialize variables with clear naming conventions.',
      'Choose between integer, floating-point, character, and boolean types.',
      'Identify integer overflow and floating-point rounding considerations.',
    ],
    lessonContent: `### What Is a Variable?
A **variable** is a named storage location in memory whose stored value can change while a program runs. Every variable has three key properties: a **name** (identifier), a **data type**, and a **value**.

### Core Primitive Data Types
- **Integer (\`int\`)**: Stores whole numbers without fractional parts (e.g., \`42\`, \`-7\`). Typically 32 bits in modern C environments.
- **Floating-Point (\`float\`, \`double\`)**: Represents real numbers with decimal precision using IEEE 754 representation (e.g., \`3.14159\`). Use \`double\` for engineering calculations requiring higher precision.
- **Character (\`char\`)**: Stores a single ASCII/byte character such as \`'A'\` (numeric code 65).
- **Boolean (\`bool\`)**: Represents logical truth values \`true\` (1) or \`false\` (0).

### Type Safety & Integer Division Pitfall
In C-family languages, dividing two integers (\`5 / 2\`) yields \`2\` because the fractional remainder is truncated. Casting at least one operand to \`double\` (\`5.0 / 2\`) preserves \`2.5\`.`,
    importantTerms: ['Variable', 'Identifier', 'Integer', 'IEEE 754 Floating-Point', 'Type Casting'],
    examples: 'Example: Storing a 12-bit ADC sample (0–4095) fits comfortably in a standard unsigned integer, whereas voltage (3.30 V) requires a floating-point variable.',
    codeSnippet: `int adcReading = 2048;
double referenceVoltage = 3.3;
double measuredVolts = (adcReading / 4095.0) * referenceVoltage;`,
    formulas: 'V_measured = (ADC_value / (2^n - 1)) × V_ref',
    practiceExercises: [
      'What is the value of `int result = 9 / 4;` in C? Explain how to obtain 2.25 instead.',
      'Identify the smallest integer bit width capable of storing numbers up to 60,000.',
    ],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y1_prog_3',
    subjectId: 'sub_y1_prog',
    chapterId: 'chap_sub_y1_prog',
    yearNumber: 1,
    lessonType: 'lab',
    lessonTitle: 'Conditional Statements',
    lessonDescription: 'Sample lesson on relational operators, logical expressions, if-else chains, and switch-case branching.',
    learningObjectives: [
      'Combine relational and logical operators (&&, ||, !) accurately.',
      'Structure mutually exclusive conditions using if / else if / else.',
      'Use switch statements cleanly for discrete integer or enum states.',
    ],
    lessonContent: `### Decision Making in Software
Conditional statements allow a program to choose different execution paths depending on boolean conditions evaluated at runtime.

### Relational & Logical Operators
- Relational: \`==\` (equal), \`!=\` (not equal), \`<\`, \`<=\`, \`>\`, \`>=\`
- Logical: \`&&\` (AND — true only if both sides are true), \`||\` (OR — true if either side is true), \`!\` (NOT — inverts boolean state)

### Branching Patterns
Always order \`else if\` thresholds monotonically (highest-to-lowest or lowest-to-highest) so boundary values are never shadowed by earlier conditions. Remember to distinguish assignment (\`=\`) from equality comparison (\`==\`).`,
    importantTerms: ['Boolean Expression', 'Short-Circuit Evaluation', 'If-Else Ladder', 'Switch Statement'],
    examples: 'Example: Thermal throttling checks if CPU temperature >= 90 C (shutdown), else if >= 75 C (increase fan speed), else (normal operation).',
    codeSnippet: `if (tempC >= 90.0) {
    printf("CRITICAL: Thermal shutdown\\n");
} else if (tempC >= 75.0) {
    printf("WARNING: Fan speed 100%%\\n");
} else {
    printf("NOMINAL: Normal cooling\\n");
}`,
    practiceExercises: [
      'Write an if-else block that classifies an integer grade (0–100) into Pass (>= 75) or Retake (< 75) while rejecting invalid negative values.',
      'Why is forgetting `break;` inside a `switch` case dangerous?',
    ],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 1: INTRODUCTION TO COMPUTING =================
  {
    lessonId: 'les_y1_intro_1',
    subjectId: 'sub_y1_intro',
    chapterId: 'chap_sub_y1_intro',
    yearNumber: 1,
    lessonType: 'lecture',
    lessonTitle: 'Layers of a Computing System',
    lessonDescription: 'Sample lesson introducing hardware, operating systems, middleware, and user applications.',
    learningObjectives: [
      'Describe the abstraction hierarchy from physical transistors to applications.',
      'Identify the responsibilities of system software vs application software.',
    ],
    lessonContent: `### Abstraction in Computer Engineering
Modern computers manage extraordinary complexity through **layered abstraction**. Each layer hides low-level electrical details and exposes a clean interface to the layer above it:
1. **Physics & Transistors**: Silicon switches representing voltage high/low states.
2. **Digital Logic**: Logic gates, flip-flops, and registers.
3. **Computer Architecture**: CPU instructions, ALU, and memory bus.
4. **Operating System**: Hardware abstraction, file systems, and process scheduling.
5. **Application Software**: Engineering tools, browsers, and compilers.`,
    importantTerms: ['Abstraction Layer', 'System Software', 'Kernel', 'Instruction Set'],
    examples: 'Example: When an app calls printf(), the OS kernel translates characters into display driver calls without the app needing monitor register addresses.',
    practiceExercises: ['List two responsibilities handled by the Operating System layer rather than individual user programs.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y1_intro_2',
    subjectId: 'sub_y1_intro',
    chapterId: 'chap_sub_y1_intro',
    yearNumber: 1,
    lessonType: 'lecture',
    lessonTitle: 'Binary Representation & ASCII',
    lessonDescription: 'Sample lesson on bits, bytes, character encoding, and storage prefixes (KB vs KiB).',
    learningObjectives: [
      'Convert bytes into bits and interpret ASCII character codes.',
      'Distinguish decimal SI prefixes (KB = 10^3) from binary IEC prefixes (KiB = 2^10).',
    ],
    lessonContent: `### Why Binary?
Digital circuits operate reliably with two distinct voltage ranges: **0 (LOW)** and **1 (HIGH)**. A single binary digit is a **bit**, and 8 bits form one **byte** (capable of representing 2^8 = 256 distinct values, from 0 to 255).

### Character Encoding
Standard 7-bit **ASCII** maps characters to integers: \`'0'\` is 48, \`'A'\` is 65, and \`'a'\` is 97. Modern systems extend this via **UTF-8**, which stays backwards-compatible with ASCII while encoding international symbols.`,
    importantTerms: ['Bit', 'Byte', 'ASCII', 'UTF-8', 'KiB vs KB'],
    examples: 'Example: The word "CpE" in ASCII uses 3 bytes: 67 (0x43), 112 (0x70), 69 (0x45).',
    formulas: 'Distinct states = 2^n (for n bits)',
    practiceExercises: ['How many distinct values can a 10-bit analog-to-digital converter distinguish?'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y1_intro_3',
    subjectId: 'sub_y1_intro',
    chapterId: 'chap_sub_y1_intro',
    yearNumber: 1,
    lessonType: 'reading',
    lessonTitle: 'Engineering Ethics & Version Control Basics',
    lessonDescription: 'Sample lesson on reproducible engineering workflows, Git commits, and responsible computing.',
    learningObjectives: [
      'Explain why source version control prevents accidental regressions.',
      'Apply clear commit messages and basic branching workflows.',
    ],
    lessonContent: `### Engineering Discipline Early On
Computer engineers rarely work in isolation. Version control systems like **Git** track every file revision with author metadata and timestamps, enabling safe experimentation via branches and transparent code review.

### Responsible Computing
Even introductory software interacts with user data and safety systems. Engineers verify edge cases, document assumptions honestly, and protect user privacy from day one.`,
    importantTerms: ['Version Control', 'Repository', 'Commit', 'Branch'],
    examples: 'Example: Creating a feature branch before refactoring lab code guarantees the working main branch remains intact.',
    codeSnippet: `git checkout -b feature/lab2-calibration
git add main.c
git commit -m "Add sensor calibration offset"`,
    practiceExercises: ['Explain the difference between saving `main_final_v2.c` and creating a tagged Git commit.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 1: ENGINEERING MATHEMATICS =================
  {
    lessonId: 'les_y1_math_1',
    subjectId: 'sub_y1_math',
    chapterId: 'chap_sub_y1_math',
    yearNumber: 1,
    lessonType: 'lecture',
    lessonTitle: 'Linear Systems & Matrix Modeling',
    lessonDescription: 'Sample lesson applying simultaneous linear equations and matrices to resistive circuit analysis.',
    learningObjectives: [
      'Express systems of linear equations in augmented matrix form Ax = b.',
      'Solve 2×2 and 3×3 systems via Gaussian elimination.',
    ],
    lessonContent: `### Linear Equations in Engineering
Kirchhoff's Current and Voltage Laws naturally produce systems of linear equations. Writing these systems as **Ax = b** enables systematic solution via Gaussian elimination or Cramer's rule when \`det(A) != 0\`.`,
    importantTerms: ['Matrix', 'Determinant', 'Gaussian Elimination', 'Linear Independence'],
    examples: 'Example: Two mesh currents I1 and I2 satisfy 10*I1 - 4*I2 = 12 and -4*I1 + 12*I2 = 0.',
    formulas: 'A · x = b ; det([[a,b],[c,d]]) = ad - bc',
    practiceExercises: ['Compute the determinant of [[5, -2], [-2, 4]] and solve for I1, I2 when b = [10, 0].'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y1_math_2',
    subjectId: 'sub_y1_math',
    chapterId: 'chap_sub_y1_math',
    yearNumber: 1,
    lessonType: 'lecture',
    lessonTitle: 'Complex Numbers & Phasor Basics',
    lessonDescription: 'Sample lesson on rectangular and polar forms of complex numbers for AC signal analysis.',
    learningObjectives: [
      'Convert between rectangular (a + jb) and polar (r ∠ θ) forms.',
      'Perform complex addition and multiplication efficiently.',
    ],
    lessonContent: `### Why Engineers Use j = sqrt(-1)
In electrical and computer engineering, \`i\` denotes electric current, so the imaginary unit is written as \`j\`. Complex numbers capture both **magnitude** and **phase angle** of sinusoidal signals in one algebraic value.`,
    importantTerms: ['Imaginary Unit j', 'Magnitude', 'Phase Angle', 'Euler Formula'],
    examples: 'Example: z = 3 + j4 has magnitude r = sqrt(3^2 + 4^2) = 5 and phase θ = atan2(4, 3) ≈ 53.13°.',
    formulas: 'r = √(a² + b²), θ = atan2(b, a), e^(jθ) = cos(θ) + j·sin(θ)',
    practiceExercises: ['Convert z = 6 + j6 into polar form (r ∠ θ).'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y1_math_3',
    subjectId: 'sub_y1_math',
    chapterId: 'chap_sub_y1_math',
    yearNumber: 1,
    lessonType: 'problem_set',
    lessonTitle: 'Derivatives & Rate-of-Change Analysis',
    lessonDescription: 'Sample lesson connecting derivatives to capacitor current, velocity, and optimization.',
    learningObjectives: [
      'Differentiate polynomial, exponential, and sinusoidal functions.',
      'Locate maxima and minima using critical points where f\'(x) = 0.',
    ],
    lessonContent: `### Instantaneous Rate of Change
The derivative \`df/dx\` measures how rapidly a quantity responds to tiny changes in an input variable. In hardware electronics, capacitor current is directly proportional to the derivative of voltage: \`i(t) = C · dv/dt\`.`,
    importantTerms: ['Derivative', 'Power Rule', 'Chain Rule', 'Critical Point'],
    examples: 'Example: If v(t) = 5·(1 - e^(-2t)), then dv/dt = 10·e^(-2t) V/s.',
    formulas: 'd/dx(x^n) = n·x^(n-1) ; i_C(t) = C · dv/dt',
    practiceExercises: ['Find the time t > 0 where power P(t) = 12t - 3t^2 reaches its maximum.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 2: DIGITAL LOGIC DESIGN =================
  {
    lessonId: 'les_y2_dld_1',
    subjectId: 'sub_y2_dld',
    chapterId: 'chap_sub_y2_dld',
    yearNumber: 2,
    lessonType: 'lecture',
    lessonTitle: 'Number Systems',
    lessonDescription: 'Sample lesson covering binary, octal, decimal, hexadecimal conversions and two\'s complement signed integers.',
    learningObjectives: [
      'Convert positive integers between base-2, base-8, base-10, and base-16.',
      'Represent negative integers using Two\'s Complement arithmetic.',
    ],
    lessonContent: `### Positional Number Systems
Every positional number system evaluates a sequence of digits using powers of its radix (base \`r\`):
- **Binary (Base 2)**: Digits \`0, 1\`. Native language of logic circuits.
- **Octal (Base 8)**: Digits \`0–7\`. Each octal digit groups 3 binary bits.
- **Hexadecimal (Base 16)**: Digits \`0–9, A–F\`. Each hex digit groups 4 binary bits (a nibble), making memory addresses compact.

### Signed Integers: Two's Complement
To negate an n-bit number in Two's Complement: invert all bits (One's Complement) and add 1. This ensures a unique representation of zero and allows addition hardware to perform subtraction directly.`,
    importantTerms: ['Radix', 'Binary', 'Hexadecimal', 'Two\'s Complement', 'MSB / LSB'],
    examples: 'Example: Decimal 45 = 0010 1101 in 8-bit binary = 0x2D in hexadecimal. Negating +45 gives 1101 0010 + 1 = 1101 0011 (-45).',
    formulas: 'Value = Σ (d_i × r^i)',
    practiceExercises: [
      'Convert 0xB6 to 8-bit binary and decimal.',
      'Represent -18 in 8-bit Two\'s Complement binary.',
    ],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y2_dld_2',
    subjectId: 'sub_y2_dld',
    chapterId: 'chap_sub_y2_dld',
    yearNumber: 2,
    lessonType: 'lecture',
    lessonTitle: 'Logic Gates',
    lessonDescription: 'Sample lesson on primitive and universal logic gates, truth tables, and multi-gate combinational circuits.',
    learningObjectives: [
      'Construct truth tables for AND, OR, NOT, NAND, NOR, XOR, and XNOR gates.',
      'Explain why NAND and NOR are functionally complete universal gates.',
    ],
    lessonContent: `### Fundamental Digital Building Blocks
Logic gates implement boolean functions electronically using CMOS transistor switches:
- **AND (\`Y = A · B\`)**: Output is 1 only when all inputs are 1.
- **OR (\`Y = A + B\`)**: Output is 1 when at least one input is 1.
- **NOT (\`Y = A'\`)**: Inverts the input bit.
- **NAND (\`Y = (A · B)'\`) & NOR (\`Y = (A + B)'\`)**: Universal gates—any arbitrary combinational circuit can be built exclusively from NAND gates (or exclusively from NOR gates).
- **XOR (\`Y = A ⊕ B\`)**: Output is 1 when inputs differ—essential for binary adders and parity checks.`,
    importantTerms: ['Truth Table', 'Universal Gate', 'NAND', 'XOR', 'Propagation Delay'],
    examples: 'Example: A half-adder computes Sum = A ⊕ B and Carry = A · B using one XOR gate and one AND gate.',
    codeSnippet: `// Verilog structural half-adder example
module half_adder(input A, input B, output Sum, output Carry);
  assign Sum = A ^ B;
  assign Carry = A & B;
endmodule`,
    practiceExercises: [
      'Show how to build a NOT gate and an AND gate using only 2-input NAND gates.',
      'Write the complete 3-input truth table for F = (A · B) + C\'.',
    ],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y2_dld_3',
    subjectId: 'sub_y2_dld',
    chapterId: 'chap_sub_y2_dld',
    yearNumber: 2,
    lessonType: 'lecture',
    lessonTitle: 'Boolean Algebra',
    lessonDescription: 'Sample lesson on Boolean postulates, algebraic theorems, De Morgan\'s Laws, and SOP/POS minimization.',
    learningObjectives: [
      'Apply commutative, associative, distributive, identity, and absorption laws.',
      'Transform complemented expressions cleanly using De Morgan\'s Theorems.',
      'Simplify logic equations to reduce gate count, power, and propagation delay.',
    ],
    lessonContent: `### Why Boolean Algebra Matters
Boolean Algebra is the mathematical foundation of all digital hardware. Simplifying a Boolean expression directly reduces the number of physical logic gates, chip area, power consumption, and signal delay in an integrated circuit.

### Essential Laws & Identities
- **Identity**: \`A + 0 = A\`, \`A · 1 = A\`
- **Null / Annulment**: \`A + 1 = 1\`, \`A · 0 = 0\`
- **Idempotent**: \`A + A = A\`, \`A · A = A\`
- **Complement**: \`A + A' = 1\`, \`A · A' = 0\`
- **Absorption**: \`A + A·B = A\`, \`A · (A + B) = A\`
- **Distributive**: \`A · (B + C) = A·B + A·C\` and uniquely in Boolean Algebra: \`A + B·C = (A + B)·(A + C)\`

### De Morgan's Theorems
De Morgan's Laws tell us how inversion distributes across AND and OR operations:
1. \`(A · B)' = A' + B'\` (Break the bar, change the operator from AND to OR)
2. \`(A + B)' = A' · B'\` (Break the bar, change the operator from OR to AND)

### Canonical Forms: SOP vs POS
- **Sum of Products (SOP)**: ORing minterms (e.g., \`A'B + AB'\`).
- **Product of Sums (POS)**: ANDing maxterms (e.g., \`(A + B)(A' + B')\`).`,
    importantTerms: ['De Morgan\'s Laws', 'Absorption Law', 'Minterm', 'Sum of Products (SOP)', 'Product of Sums (POS)'],
    examples: `Worked Simplification:
Simplify F = A·B + A·B' + A'·B
Step 1 (Distributive on first two terms): F = A·(B + B') + A'·B
Step 2 (Complement Law: B + B' = 1): F = A·(1) + A'·B = A + A'·B
Step 3 (Distributive/Redundancy Law: A + A'·B = (A + A')·(A + B)): F = 1·(A + B) = A + B!
Three product terms collapsed into a single 2-input OR gate.`,
    formulas: "(A·B)' = A' + B'  |  (A+B)' = A'·B'  |  A + A'·B = A + B",
    practiceExercises: [
      'Simplify F = (A + B)·(A + B\') using Boolean laws.',
      'Apply De Morgan\'s Law to invert G = (X·Y\' + Z)\'.',
      'Verify via truth table that A + A·B = A.',
    ],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 2: DATA STRUCTURES AND ALGORITHMS =================
  {
    lessonId: 'les_y2_dsa_1',
    subjectId: 'sub_y2_dsa',
    chapterId: 'chap_sub_y2_dsa',
    yearNumber: 2,
    lessonType: 'lecture',
    lessonTitle: 'Asymptotic Analysis & Big-O',
    lessonDescription: 'Sample lesson on growth rates, worst-case analysis, and comparing O(1), O(log n), O(n), and O(n log n).',
    learningObjectives: [
      'Determine Big-O time complexity of loops and recursive algorithms.',
      'Compare scalability across input sizes n.',
    ],
    lessonContent: `### Measuring Algorithm Scalability
Hardware speeds vary, so engineers measure how runtime grows relative to input size \`n\`. **Big-O notation** captures the upper bound growth rate while dropping constant multipliers and lower-order terms.`,
    importantTerms: ['Big-O Notation', 'Time Complexity', 'Space Complexity', 'Logarithmic Growth'],
    examples: 'Example: Binary search halves the search range each step, achieving O(log n) compared to O(n) linear scan.',
    formulas: 'T(n) = T(n/2) + O(1) => O(log n)',
    practiceExercises: ['Analyze the time complexity of a nested loop where both loops run from 0 to n-1.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y2_dsa_2',
    subjectId: 'sub_y2_dsa',
    chapterId: 'chap_sub_y2_dsa',
    yearNumber: 2,
    lessonType: 'lab',
    lessonTitle: 'Stacks, Queues & Linked Lists',
    lessonDescription: 'Sample lesson on LIFO stacks, FIFO queues, and pointer-based dynamic lists.',
    learningObjectives: [
      'Implement push/pop stack operations and enqueue/dequeue queue operations.',
      'Compare contiguous array indexing vs linked node insertion.',
    ],
    lessonContent: `### Linear Abstract Data Types
- **Stack (LIFO)**: Last-In, First-Out. Used in function call frames, expression parsing, and undo buffers.
- **Queue (FIFO)**: First-In, First-Out. Essential for task scheduling, network packet buffers, and breadth-first search.`,
    importantTerms: ['LIFO', 'FIFO', 'Stack Frame', 'Circular Buffer', 'Linked Node'],
    examples: 'Example: Checking balanced parentheses `{[()]}` pushes opening brackets onto a stack and matches each closing bracket with the top.',
    codeSnippet: `// Stack push/pop invariant: O(1) time
stack.push('(');
const top = stack.pop();`,
    practiceExercises: ['Trace stack contents while evaluating the postfix expression `5 3 + 2 *`.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y2_dsa_3',
    subjectId: 'sub_y2_dsa',
    chapterId: 'chap_sub_y2_dsa',
    yearNumber: 2,
    lessonType: 'lecture',
    lessonTitle: 'Binary Search Trees & Traversals',
    lessonDescription: 'Sample lesson on hierarchical tree nodes, BST ordering invariant, and inorder/preorder/postorder walks.',
    learningObjectives: [
      'Maintain the BST invariant (left < root < right).',
      'Perform inorder, preorder, and postorder recursive traversals.',
    ],
    lessonContent: `### Hierarchical Search Structures
In a **Binary Search Tree (BST)**, every node's left subtree holds smaller keys and its right subtree holds larger keys. An **inorder traversal** (Left -> Root -> Right) visits all keys in sorted ascending order.`,
    importantTerms: ['Binary Search Tree', 'Inorder Traversal', 'Tree Height', 'Balanced Tree'],
    examples: 'Example: Inserting [50, 30, 70, 20, 40] produces inorder output 20, 30, 40, 50, 70.',
    practiceExercises: ['Explain why inserting already-sorted keys into an unbalanced BST degrades search to O(n).'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 2: OBJECT-ORIENTED PROGRAMMING =================
  {
    lessonId: 'les_y2_oop_1',
    subjectId: 'sub_y2_oop',
    chapterId: 'chap_sub_y2_oop',
    yearNumber: 2,
    lessonType: 'lecture',
    lessonTitle: 'Classes, Objects & Encapsulation',
    lessonDescription: 'Sample lesson on bundling state and validated behavior inside cohesive classes.',
    learningObjectives: [
      'Separate public interface methods from private internal state.',
      'Protect class invariants using constructors and validated mutators.',
    ],
    lessonContent: `### Encapsulation Protects Invariants
A **class** defines a blueprint combining data fields and methods; an **object** is a concrete runtime instance. **Encapsulation** hides internal fields behind public methods so invalid states (like a negative battery percentage) cannot be injected externally.`,
    importantTerms: ['Class', 'Instance', 'Encapsulation', 'Constructor', 'Invariant'],
    examples: 'Example: A `MotorController` class clamps PWM duty cycle between 0% and 100% inside `setDutyCycle()`.',
    codeSnippet: `class MotorController {
  private duty = 0;
  setDuty(pct: number) {
    this.duty = Math.max(0, Math.min(100, pct));
  }
}`,
    practiceExercises: ['Design a `BankAccount` class that prevents withdrawals exceeding the current balance.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y2_oop_2',
    subjectId: 'sub_y2_oop',
    chapterId: 'chap_sub_y2_oop',
    yearNumber: 2,
    lessonType: 'lecture',
    lessonTitle: 'Inheritance & Composition',
    lessonDescription: 'Sample lesson comparing "is-a" inheritance vs "has-a" composition in software architecture.',
    learningObjectives: [
      'Identify when inheritance expresses a true subtype relationship.',
      'Prefer composition when combining independent capabilities.',
    ],
    lessonContent: `### Structuring Code Reuse
**Inheritance** shares behavior along an "is-a" hierarchy, while **composition** assembles complex objects out of smaller specialized parts ("has-a"). Favoring composition prevents brittle deep inheritance trees.`,
    importantTerms: ['Inheritance', 'Composition', 'Base Class', 'Subclass'],
    examples: 'Example: A `SensorNode` *has a* `TemperatureSensor` and a `RadioTransceiver` (composition) rather than inheriting from both.',
    practiceExercises: ['Give one engineering reason why composition is easier to test than multi-level inheritance.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y2_oop_3',
    subjectId: 'sub_y2_oop',
    chapterId: 'chap_sub_y2_oop',
    yearNumber: 2,
    lessonType: 'lab',
    lessonTitle: 'Interfaces & Polymorphism',
    lessonDescription: 'Sample lesson on programming to abstract contracts so components swap cleanly.',
    learningObjectives: [
      'Define abstract interfaces for interchangeable hardware or storage drivers.',
      'Leverage runtime polymorphism to write extensible callers.',
    ],
    lessonContent: `### Polymorphic Dispatch
**Polymorphism** lets a single function operate uniformly over different concrete implementations sharing a common interface. Telemetry loggers, for instance, can write to SD card, UART serial, or network sockets behind one \`LogSink\` contract.`,
    importantTerms: ['Interface', 'Polymorphism', 'Dynamic Dispatch', 'Dependency Inversion'],
    examples: 'Example: Calling `sensor.readValue()` works identically for mocked test sensors and live I2C hardware drivers.',
    practiceExercises: ['Define a `PaymentMethod` or `DataExporter` interface with two concrete implementations.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 3: COMPUTER ARCHITECTURE =================
  {
    lessonId: 'les_y3_arch_1',
    subjectId: 'sub_y3_arch',
    chapterId: 'chap_sub_y3_arch',
    yearNumber: 3,
    lessonType: 'lecture',
    lessonTitle: 'Computer Organization',
    lessonDescription: 'Sample lesson contrasting Instruction Set Architecture (ISA) with microarchitectural hardware organization and Von Neumann vs Harvard buses.',
    learningObjectives: [
      'Differentiate ISA specifications from physical microarchitecture.',
      'Compare Von Neumann unified memory with Harvard split instruction/data buses.',
    ],
    lessonContent: `### Architecture vs. Organization
- **Computer Architecture (ISA)** defines the programmer-visible contract: registers, instruction opcodes, addressing modes, and data types (e.g., RISC-V RV32I or x86-64).
- **Computer Organization** describes how the hardware actually implements that ISA: ALU width, bus topology, cache associativity, and pipeline depth.

### Von Neumann vs. Harvard
A **Von Neumann** machine shares one bus for both instructions and data (creating the memory bottleneck), whereas a **Harvard** machine separates instruction and data buses so instruction fetch and data load can happen in parallel—common inside microcontrollers and L1 caches.`,
    importantTerms: ['ISA', 'Microarchitecture', 'Von Neumann Bottleneck', 'Harvard Architecture', 'System Bus'],
    examples: 'Example: Two different Intel or AMD chips implement the identical x86-64 ISA while using vastly different internal pipeline organizations.',
    practiceExercises: ['Why do modern desktop CPUs behave like Harvard architecture at the L1 cache level but Von Neumann in main DRAM?'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y3_arch_2',
    subjectId: 'sub_y3_arch',
    chapterId: 'chap_sub_y3_arch',
    yearNumber: 3,
    lessonType: 'lecture',
    lessonTitle: 'CPU Components',
    lessonDescription: 'Sample lesson detailing the ALU, Control Unit, Register File, Program Counter, and Fetch-Decode-Execute cycle.',
    learningObjectives: [
      'Identify the role of the ALU, Control Unit, PC, IR, and general-purpose registers.',
      'Trace an instruction through Fetch, Decode, Execute, Memory, and Writeback stages.',
    ],
    lessonContent: `### Anatomy of the Central Processing Unit
1. **Program Counter (PC)**: Holds the memory address of the next instruction to fetch.
2. **Instruction Register (IR)**: Holds the fetched instruction bits during decoding.
3. **Control Unit (CU)**: Decodes opcodes and generates datapath control signals (MUX selects, ALU ops, register write enables).
4. **Arithmetic Logic Unit (ALU)**: Executes integer arithmetic, shifts, and bitwise logic.
5. **Register File**: Ultra-fast on-die SRAM array holding active operands.

### The Classic 5-Stage Pipeline
By overlapping **IF (Fetch) -> ID (Decode) -> EX (Execute) -> MEM (Memory) -> WB (Writeback)** across consecutive instructions, a pipelined CPU approaches one completed instruction per clock cycle.`,
    importantTerms: ['Program Counter (PC)', 'ALU', 'Control Unit', 'Register File', '5-Stage Pipeline'],
    examples: 'Example: During `ADD R3, R1, R2`, the Control Unit reads R1 and R2 from the register file, commands the ALU to add, and writes the sum into R3.',
    formulas: 'CPU Time = Instruction Count × CPI × Clock Cycle Time',
    practiceExercises: ['Calculate execution time for 1,000,000 instructions at CPI = 1.4 on a 2.0 GHz processor.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y3_arch_3',
    subjectId: 'sub_y3_arch',
    chapterId: 'chap_sub_y3_arch',
    yearNumber: 3,
    lessonType: 'lecture',
    lessonTitle: 'Memory Hierarchy',
    lessonDescription: 'Sample lesson on temporal/spatial locality, SRAM vs DRAM, L1/L2/L3 caches, and Average Memory Access Time (AMAT).',
    learningObjectives: [
      'Explain temporal and spatial locality of reference.',
      'Compute Average Memory Access Time (AMAT) from hit time, miss rate, and miss penalty.',
    ],
    lessonContent: `### Bridging the Processor-Memory Speed Gap
Fast SRAM (used in L1/L2/L3 caches) is expensive per bit, while dense DRAM (main memory) is tens of nanoseconds slower. A **memory hierarchy** combines small fast tiers near the CPU with large slower tiers further away, relying on two principles:
- **Temporal Locality**: Recently accessed addresses are likely to be accessed again soon (e.g., loop counters).
- **Spatial Locality**: Addresses near a recently accessed location are likely to be accessed soon (e.g., array elements).`,
    importantTerms: ['Temporal Locality', 'Spatial Locality', 'Cache Hit Rate', 'AMAT', 'SRAM vs DRAM'],
    examples: 'Example: If L1 cache hit time = 1 ns, miss rate = 4%, and miss penalty = 25 ns, AMAT = 1 + (0.04 × 25) = 2.0 ns.',
    formulas: 'AMAT = Hit Time + (Miss Rate × Miss Penalty)',
    practiceExercises: ['Compute AMAT when hit time is 2 cycles, miss rate is 5%, and miss penalty is 40 cycles.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 3: OPERATING SYSTEMS =================
  {
    lessonId: 'les_y3_os_1',
    subjectId: 'sub_y3_os',
    chapterId: 'chap_sub_y3_os',
    yearNumber: 3,
    lessonType: 'lecture',
    lessonTitle: 'Processes, Threads & Context Switching',
    lessonDescription: 'Sample lesson on process control blocks, address space isolation, and multithreaded execution.',
    learningObjectives: [
      'Distinguish an isolated process from lightweight shared-memory threads.',
      'Explain what registers and metadata the OS saves during a context switch.',
    ],
    lessonContent: `### Process vs. Thread
A **process** is an executing program instance with its own virtual address space, file descriptors, and Process Control Block (PCB). **Threads** within the same process share heap memory and code while maintaining separate stacks and CPU register contexts—making thread switches significantly faster.`,
    importantTerms: ['Process Control Block', 'Context Switch', 'Thread', 'Virtual Address Space'],
    examples: 'Example: A web server process spawns worker threads sharing the same connection pool while isolating each request stack.',
    practiceExercises: ['Why does switching between threads of the same process avoid flushing page tables?'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y3_os_2',
    subjectId: 'sub_y3_os',
    chapterId: 'chap_sub_y3_os',
    yearNumber: 3,
    lessonType: 'problem_set',
    lessonTitle: 'CPU Scheduling Algorithms',
    lessonDescription: 'Sample lesson comparing FCFS, Shortest Job First, Priority, and Round-Robin time-slicing.',
    learningObjectives: [
      'Compute waiting time and turnaround time for FCFS and Round-Robin.',
      'Select time quantum sizes balancing responsiveness and context-switch overhead.',
    ],
    lessonContent: `### Multiplexing CPU Cores
CPU schedulers allocate processor bursts across ready tasks. **FCFS** is simple but suffers from the convoy effect; **Round-Robin** assigns a fixed time quantum \`q\` to ensure interactive responsiveness.`,
    importantTerms: ['Turnaround Time', 'Waiting Time', 'Time Quantum', 'Convoy Effect'],
    examples: 'Example: Three jobs with bursts [10, 4, 2] under FCFS yield waiting times [0, 10, 14], averaging 8.0 ms.',
    formulas: 'Turnaround Time = Completion Time - Arrival Time',
    practiceExercises: ['Compute average waiting time for bursts [6, 3, 2] arriving at t=0 under Round-Robin (q = 2).'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y3_os_3',
    subjectId: 'sub_y3_os',
    chapterId: 'chap_sub_y3_os',
    yearNumber: 3,
    lessonType: 'lecture',
    lessonTitle: 'Synchronization & Deadlock Prevention',
    lessonDescription: 'Sample lesson on race conditions, mutex locks, semaphores, and Coffman deadlock conditions.',
    learningObjectives: [
      'Protect critical sections with mutexes and condition variables.',
      'Break at least one of the four Coffman conditions to prevent deadlock.',
    ],
    lessonContent: `### Concurrency Hazards
When concurrent threads modify shared state without synchronization, a **race condition** corrupts data. Wrapping the **critical section** with a **mutex** ensures mutual exclusion. Always acquire multiple locks in a consistent global order to eliminate circular wait deadlocks.`,
    importantTerms: ['Race Condition', 'Critical Section', 'Mutex', 'Semaphore', 'Deadlock'],
    examples: 'Example: Two threads locking Mutex A then Mutex B in identical order can never deadlock via circular wait.',
    practiceExercises: ['List the four Coffman conditions required simultaneously for deadlock to occur.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 3: DATABASE MANAGEMENT SYSTEMS =================
  {
    lessonId: 'les_y3_dbms_1',
    subjectId: 'sub_y3_dbms',
    chapterId: 'chap_sub_y3_dbms',
    yearNumber: 3,
    lessonType: 'lecture',
    lessonTitle: 'Relational Modeling & Keys',
    lessonDescription: 'Sample lesson on tables, primary keys, foreign keys, and referential integrity.',
    learningObjectives: [
      'Translate ER diagrams into relational tables with primary and foreign keys.',
      'Enforce referential integrity across parent-child relationships.',
    ],
    lessonContent: `### Relational Structure
In a relational DBMS, data lives in tables (relations) of rows (tuples) and typed columns (attributes). **Primary keys** uniquely identify every row, while **foreign keys** guarantee every referenced parent record exists.`,
    importantTerms: ['Primary Key', 'Foreign Key', 'Referential Integrity', 'Entity-Relationship Model'],
    examples: 'Example: A `lessons` table stores `subject_id` referencing `subjects(subject_id)`.',
    practiceExercises: ['Explain how a foreign key prevents orphaned lesson records when a subject is referenced.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y3_dbms_2',
    subjectId: 'sub_y3_dbms',
    chapterId: 'chap_sub_y3_dbms',
    yearNumber: 3,
    lessonType: 'lecture',
    lessonTitle: 'Normalization (1NF to 3NF)',
    lessonDescription: 'Sample lesson eliminating repeating groups, partial dependencies, and transitive dependencies.',
    learningObjectives: [
      'Verify whether a table satisfies 1NF, 2NF, and 3NF.',
      'Decompose redundant tables without losing lossless join integrity.',
    ],
    lessonContent: `### Eliminating Anomalies
- **1NF**: Atomic column values, no repeating groups.
- **2NF**: In 1NF, and no non-key attribute depends on only *part* of a composite key.
- **3NF**: In 2NF, and no non-key attribute depends transitively on another non-key attribute.`,
    importantTerms: ['Functional Dependency', '1NF / 2NF / 3NF', 'Update Anomaly', 'Lossless Join'],
    examples: 'Example: Moving `subject_name` out of `enrollments` into `subjects` removes update anomalies when a subject is renamed.',
    practiceExercises: ['Identify why storing `(student_id, course_id, course_title)` violates 2NF.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y3_dbms_3',
    subjectId: 'sub_y3_dbms',
    chapterId: 'chap_sub_y3_dbms',
    yearNumber: 3,
    lessonType: 'lab',
    lessonTitle: 'SQL Joins, Indexing & ACID',
    lessonDescription: 'Sample lesson on INNER/LEFT joins, B-Tree indexing, and database transaction properties.',
    learningObjectives: [
      'Combine normalized tables using INNER and LEFT JOINs.',
      'Explain Atomicity, Consistency, Isolation, and Durability (ACID).',
    ],
    lessonContent: `### Reliable Querying & Transactions
Indexes (typically **B+ Trees**) accelerate \`WHERE\` lookups from O(N) table scans to O(log N) tree traversals. **ACID transactions** ensure multi-step mutations—like transferring credits or saving quiz scores—either commit completely or roll back cleanly.`,
    importantTerms: ['INNER JOIN', 'B+ Tree Index', 'ACID', 'Transaction Rollback'],
    codeSnippet: `SELECT s.subject_code, COUNT(l.lesson_id) AS lesson_count
FROM subjects s
LEFT JOIN lessons l ON l.subject_id = s.subject_id
GROUP BY s.subject_code;`,
    examples: 'Example: Adding an index on `student_id` dramatically speeds up personal progress dashboards.',
    practiceExercises: ['Contrast `INNER JOIN` vs `LEFT JOIN` when a subject currently has 0 lessons.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 4: EMBEDDED SYSTEMS =================
  {
    lessonId: 'les_y4_emb_1',
    subjectId: 'sub_y4_emb',
    chapterId: 'chap_sub_y4_emb',
    yearNumber: 4,
    lessonType: 'lecture',
    lessonTitle: 'Introduction to Embedded Systems',
    lessonDescription: 'Sample lesson defining dedicated-function computing, real-time determinism, power envelopes, and hardware constraints.',
    learningObjectives: [
      'Define what distinguishes an embedded system from a general-purpose PC.',
      'Contrast hard real-time vs soft real-time deadlines.',
    ],
    lessonContent: `### Computing Built Into Physical Products
An **embedded system** is a dedicated microprocessor or microcontroller system designed to perform specific control, sensing, or communication tasks inside a larger mechanical or electrical device—under tight constraints on **cost, power, size, and timing**.

### Real-Time Constraints
- **Hard Real-Time**: Missing a deadline causes catastrophic or unacceptable failure (e.g., automotive airbag trigger, ABS braking).
- **Soft Real-Time**: Occasional deadline misses degrade quality rather than safety (e.g., streaming audio buffer).`,
    importantTerms: ['Embedded System', 'Hard Real-Time', 'Determinism', 'Power Budget', 'Watchdog Timer'],
    examples: 'Example: An insulin pump controller must sample glucose levels and actuate micro-doses deterministically on battery power for weeks.',
    practiceExercises: ['Classify an industrial robotic arm emergency stop and a smart thermostat display as hard or soft real-time.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y4_emb_2',
    subjectId: 'sub_y4_emb',
    chapterId: 'chap_sub_y4_emb',
    yearNumber: 4,
    lessonType: 'lecture',
    lessonTitle: 'Microcontroller Architecture',
    lessonDescription: 'Sample lesson on SoC integration: CPU core, Flash, SRAM, GPIO, timers/PWM, ADC, and interrupt vectors.',
    learningObjectives: [
      'Identify the on-chip peripherals integrated inside an MCU.',
      'Explain how Interrupt Service Routines (ISRs) respond to hardware events without polling.',
    ],
    lessonContent: `### Single-Chip Integration
Unlike a desktop microprocessor that needs external chipset and RAM sticks, a **Microcontroller (MCU)** integrates on one silicon die:
- **CPU Core** (e.g., ARM Cortex-M4 or RISC-V)
- **Non-Volatile Flash** (stores firmware code) and **SRAM** (runtime variables/stack)
- **GPIO** (digital input/output pins)
- **Timers & PWM** (precise delays and motor/LED modulation)
- **ADC / DAC** (analog-to-digital conversion for sensors)
- **Communication Peripherals** (UART, SPI, I2C, CAN)

### Interrupts vs. Polling
Polling wastes CPU cycles repeatedly checking a status bit. **Interrupts** allow hardware peripherals to signal the CPU immediately, pausing main execution to run a brief **Interrupt Service Routine (ISR)**.`,
    importantTerms: ['Microcontroller (MCU)', 'Flash vs SRAM', 'GPIO', 'PWM', 'Interrupt Service Routine (ISR)'],
    examples: 'Example: Using an external rising-edge GPIO interrupt to count wheel encoder pulses accurately while the main loop updates telemetry.',
    codeSnippet: `volatile uint32_t pulseCount = 0;

void EXTI0_IRQHandler(void) {
    pulseCount++;
    // Clear interrupt pending flag
}`,
    practiceExercises: ['Why must shared variables modified inside an ISR be declared `volatile` in C?'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y4_emb_3',
    subjectId: 'sub_y4_emb',
    chapterId: 'chap_sub_y4_emb',
    yearNumber: 4,
    lessonType: 'lab',
    lessonTitle: 'Embedded System Applications',
    lessonDescription: 'Sample lesson on I2C/SPI sensor interfacing, finite state machine firmware, and IoT edge telemetry.',
    learningObjectives: [
      'Compare UART, SPI, and I2C serial protocols by wiring, speed, and addressing.',
      'Structure non-blocking embedded firmware using Finite State Machines (FSMs).',
    ],
    lessonContent: `### Connecting Sensors & Actuators
- **UART**: Asynchronous 2-wire (TX/RX) point-to-point serial link common for debug consoles and GPS modules.
- **SPI**: High-speed full-duplex 4-wire bus (MOSI, MISO, SCK, CS) ideal for displays and SD cards.
- **I2C**: 2-wire addressable bus (SDA, SCL) connecting multiple low-speed sensors on shared lines.

### Finite State Machine Firmware
Avoid long \`delay()\` calls in embedded loops. Instead, model device modes (e.g., \`IDLE -> SAMPLING -> TRANSMITTING -> SLEEP\`) as a **non-blocking FSM** driven by hardware timer ticks.`,
    importantTerms: ['UART', 'SPI', 'I2C', 'Finite State Machine (FSM)', 'Low-Power Sleep'],
    examples: 'Example: An agricultural soil telemetry node wakes every 15 minutes, reads an I2C moisture sensor, transmits via LoRa, and re-enters deep sleep.',
    practiceExercises: ['Which serial bus (UART, SPI, or I2C) uses 7-bit device addresses over two open-drain lines with pull-up resistors?'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 4: COMPUTER ENGINEERING DESIGN =================
  {
    lessonId: 'les_y4_design_1',
    subjectId: 'sub_y4_design',
    chapterId: 'chap_sub_y4_design',
    yearNumber: 4,
    lessonType: 'lecture',
    lessonTitle: 'Requirements Engineering & Specifications',
    lessonDescription: 'Sample lesson on translating stakeholder problems into measurable engineering specifications.',
    learningObjectives: [
      'Write verifiable functional and non-functional requirements.',
      'Define quantitative acceptance thresholds (latency, accuracy, power).',
    ],
    lessonContent: `### Engineering Starts With Measurable Goals
Vague statements like "the system must be fast" cannot be tested. Engineering specifications state exact measurable targets, such as *"Sensor telemetry latency shall remain under 150 ms at 95% confidence under nominal load."*`,
    importantTerms: ['Functional Requirement', 'Non-Functional Requirement', 'Acceptance Criteria', 'Traceability'],
    examples: 'Example: Specifying battery life >= 48 hours at 1 Hz sampling rate guides MCU sleep-mode selection.',
    practiceExercises: ['Rewrite "The smart lock must be secure and reliable" into two testable engineering requirements.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y4_design_2',
    subjectId: 'sub_y4_design',
    chapterId: 'chap_sub_y4_design',
    yearNumber: 4,
    lessonType: 'lecture',
    lessonTitle: 'Hardware-Software Tradeoff Analysis',
    lessonDescription: 'Sample lesson on weighted decision matrices and partitioning workloads across FPGA, MCU, and cloud.',
    learningObjectives: [
      'Construct weighted trade-off matrices across cost, power, and speed.',
      'Decide which computations belong on edge hardware vs remote servers.',
    ],
    lessonContent: `### Partitioning Real Systems
Computer engineers bridge silicon and software. Running signal filtering locally on an edge MCU saves wireless bandwidth and reduces latency, whereas heavy batch analytics belong on cloud servers.`,
    importantTerms: ['Decision Matrix', 'Edge Computing', 'BOM Cost', 'Hardware-Software Partitioning'],
    examples: 'Example: Evaluating STM32 vs ESP32 vs Raspberry Pi across unit cost, Wi-Fi integration, and sleep current.',
    practiceExercises: ['Score two microcontroller candidates using weights: Power (40%), Cost (30%), Peripheral Support (30%).'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y4_design_3',
    subjectId: 'sub_y4_design',
    chapterId: 'chap_sub_y4_design',
    yearNumber: 4,
    lessonType: 'reading',
    lessonTitle: 'Verification, Validation & Testing',
    lessonDescription: 'Sample lesson on unit testing, hardware-in-the-loop (HIL) checks, and fault-injection testing.',
    learningObjectives: [
      'Distinguish Verification ("built the system right") from Validation ("built the right system").',
      'Design repeatable boundary and failure-recovery tests.',
    ],
    lessonContent: `### Proving System Reliability
Every requirement needs a matching test procedure: unit tests for algorithms, integration tests for bus interfaces, and environmental stress tests for hardware reliability.`,
    importantTerms: ['Verification', 'Validation', 'Integration Test', 'Fault Tolerance'],
    examples: 'Example: Simulating a disconnected I2C sensor confirms firmware logs a sensor fault instead of hanging indefinitely.',
    practiceExercises: ['Write a 3-step test case verifying graceful recovery when Wi-Fi drops mid-transmission.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },

  // ================= YEAR 4: CAPSTONE & PROFESSIONAL PRACTICE =================
  {
    lessonId: 'les_y4_cap_1',
    subjectId: 'sub_y4_cap',
    chapterId: 'chap_sub_y4_cap',
    yearNumber: 4,
    lessonType: 'lecture',
    lessonTitle: 'Engineering Research Methodology',
    lessonDescription: 'Sample lesson on literature review, experimental design, baseline benchmarking, and statistical rigor.',
    learningObjectives: [
      'Formulate focused engineering problem statements and research questions.',
      'Compare proposed prototypes against reproducible baseline measurements.',
    ],
    lessonContent: `### Rigorous Engineering Inquiry
Strong capstone research avoids unverified claims. Measure baselines before optimizing, run multiple trials, report variance honestly, and document hardware/software versions for reproducibility.`,
    importantTerms: ['Problem Statement', 'Baseline Benchmark', 'Reproducibility', 'Scope & Limitations'],
    examples: 'Example: Measuring classification latency across 100 test frames rather than citing a single lucky run.',
    practiceExercises: ['Draft a 2-sentence Scope and Limitations statement for a student prototype project.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 1,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y4_cap_2',
    subjectId: 'sub_y4_cap',
    chapterId: 'chap_sub_y4_cap',
    yearNumber: 4,
    lessonType: 'reading',
    lessonTitle: 'Engineering Ethics & Data Privacy',
    lessonDescription: 'Sample lesson on public safety obligations, algorithmic transparency, and privacy-by-design.',
    learningObjectives: [
      'Identify ethical risks in connected hardware and AI-assisted systems.',
      'Apply data minimization and least-privilege principles.',
    ],
    lessonContent: `### Professional Accountability
Engineers hold paramount the safety, health, and welfare of the public. In software and AI platforms, that includes protecting private records, disclosing system limitations clearly, and never presenting probabilistic AI output as infallible authority.`,
    importantTerms: ['Privacy by Design', 'Least Privilege', 'Informed Transparency', 'Safety Factor'],
    examples: 'Example: Labeling AI-generated study reviewers clearly as supplemental study aids rather than official instructor material.',
    practiceExercises: ['Identify two privacy safeguards required when logging student quiz performance in a cloud database.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 2,
    isSampleDemo: true,
    status: 'published',
  },
  {
    lessonId: 'les_y4_cap_3',
    subjectId: 'sub_y4_cap',
    chapterId: 'chap_sub_y4_cap',
    yearNumber: 4,
    lessonType: 'reading',
    lessonTitle: 'Technical Documentation & Defense Readiness',
    lessonDescription: 'Sample lesson on structuring system architecture diagrams, user manuals, and live project demonstrations.',
    learningObjectives: [
      'Present complex full-stack and hardware architectures clearly.',
      'Prepare live end-to-end demonstration checklists with fallback plans.',
    ],
    lessonContent: `### Communicating Engineering Work
Great engineering requires clear communication. Combine architecture diagrams, concise data schemas, reproducible installation guides, and an end-to-end walkthrough demonstrating real working capabilities under realistic inputs.`,
    importantTerms: ['System Architecture Diagram', 'Runbook', 'Acceptance Testing', 'Live Walkthrough'],
    examples: 'Example: Preparing a deterministic 5-minute demo script covering student study, AI assistance, and admin publishing.',
    practiceExercises: ['Outline 4 key slides for an engineering capstone defense presentation.'],
    references: ['Sample Demonstration Material — EDUVAULT AI BS CpE Starter Library'],
    displayOrder: 3,
    isSampleDemo: true,
    status: 'published',
  },
];

export const DEMO_RESOURCES: LearningResourceItem[] = DEMO_SUBJECTS.map((sub, idx) => ({
  resourceId: `res_${sub.subjectId}`,
  subjectId: sub.subjectId,
  lessonId: `les_${sub.subjectId.replace('sub_', '')}_1`,
  yearNumber: sub.yearNumber,
  resourceName: `${sub.subjectCode} — Sample Study Guide & Quick Reference`,
  resourceDescription: `Sample demonstration learning resource for ${sub.subjectName}. Administrators can replace or upload institutional PDF, DOCX, PPTX, or video files anytime.`,
  resourceType: idx % 3 === 0 ? 'guide' : idx % 3 === 1 ? 'reviewer' : 'exercise',
  fileUrl: `#sample-resource-${sub.subjectId}`,
  fileName: `${sub.subjectCode.replace(/\s+/g, '_')}_Sample_Guide.txt`,
  mimeType: 'text/plain',
  fileSize: 4096 + idx * 512,
  uploadedBy: 'system_demo',
  uploadedByName: 'EDUVAULT Sample Library',
  approvalStatus: 'approved',
  isSampleDemo: true,
}));
