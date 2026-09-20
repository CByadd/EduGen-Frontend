export const initialTeacherProfile = {
  teacherName: "Sarah Jenkins",
  schoolName: "Hindusthan International School",
  schoolAddress: "Avinashi Road, Civil Aerodrome Post, Coimbatore, Tamil Nadu 641014",
  email: "s.jenkins@hindusthan.edu",
};

export const initialMaterials = [
  {
    id: "mat-1",
    title: "Mathematics — Linear Equations in One Variable",
    fileName: "Mathematics_Algebra_Ch4.pdf",
    fileType: "PDF",
    fileSize: "4.2 MB",
    wordCount: 4382,
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "Linear Equations",
    uploadDate: "Sep 20, 2026",
    status: "Processed",
    extractedContent: `CHAPTER 4: LINEAR EQUATIONS IN ONE VARIABLE

1. Introduction
An equation is a statement of equality involving one or more variables. An algebraic equation that involves only one variable with the highest power of the variable being 1 is called a linear equation in one variable.
The general form is ax + b = c, where a, b, c are real numbers and a ≠ 0.

2. Solving Linear Equations
To solve an equation, we perform the same mathematical operation on both sides of the equality to maintain balance:
- Add the same number to both sides.
- Subtract the same number from both sides.
- Multiply both sides by the same non-zero number.
- Divide both sides by the same non-zero number.

Example 1:
Solve: 2x - 3 = 7
Step 1: Add 3 to both sides => 2x = 10
Step 2: Divide both sides by 2 => x = 5

3. Transposition Method
We can move terms from one side of the equation to another by changing their sign (+ becomes -, and * becomes /).
Example 2:
5x + 9 = 2x + 18
Transpose 2x to LHS and 9 to RHS:
5x - 2x = 18 - 9
3x = 9
x = 3

4. Applications and Word Problems
Linear equations help translate real-world scenarios into mathematical statements.
Let the sum of two numbers be 45. If one exceeds the other by 9, find the numbers.
Let smaller number = x. Larger number = x + 9.
Equation: x + (x + 9) = 45 => 2x = 36 => x = 18.
The numbers are 18 and 27.`,
  },
  {
    id: "mat-2",
    title: "Science — Human Circulatory System & Blood",
    fileName: "Human_Circulation_Class9.docx",
    fileType: "DOCX",
    fileSize: "2.8 MB",
    wordCount: 3120,
    subject: "Science",
    classGrade: "Class 9",
    topic: "Human Body",
    uploadDate: "Sep 18, 2026",
    status: "Processed",
    extractedContent: `CHAPTER 6: THE HUMAN CIRCULATORY SYSTEM

1. Structure of the Heart
The human heart is a muscular organ roughly the size of a fist. It has four chambers:
- Right Atrium: receives deoxygenated blood from the body via vena cava.
- Right Ventricle: pumps deoxygenated blood to the lungs through the pulmonary artery.
- Left Atrium: receives oxygenated blood from the lungs via pulmonary veins.
- Left Ventricle: pumps oxygen-rich blood to the entire body through the aorta.

2. Blood Vessels
- Arteries: thick-walled, elastic vessels carrying blood away from the heart at high pressure.
- Veins: thinner walls with valves to prevent backflow, carrying blood towards the heart.
- Capillaries: microscopic single-cell thick vessels facilitating gas and nutrient exchange.

3. Components of Blood
- Plasma: liquid matrix constituting 55% of blood volume.
- Red Blood Cells (Erythrocytes): contain hemoglobin for oxygen transport.
- White Blood Cells (Leukocytes): provide immune defense against pathogens.
- Platelets (Thrombocytes): essential for blood clotting and coagulation.`,
  },
  {
    id: "mat-3",
    title: "English — Direct & Indirect Speech and Active Voice",
    fileName: "English_Grammar_Ch2.pdf",
    fileType: "PDF",
    fileSize: "1.5 MB",
    wordCount: 2840,
    subject: "English",
    classGrade: "Class 10",
    topic: "Grammar",
    uploadDate: "Sep 16, 2026",
    status: "Processed",
    extractedContent: `MODULE 2: VOICE AND REPORTED SPEECH

1. Active and Passive Voice
In active voice, the subject performs the action stated by the verb.
Example: The teacher explained the theorem.
In passive voice, the subject is the recipient of the verb's action.
Example: The theorem was explained by the teacher.

Rules of Transformation:
- The object of the active verb becomes the subject of the passive verb.
- The appropriate form of the auxiliary verb 'to be' is used along with the past participle (V3) of the main verb.
- The preposition 'by' is placed before the agent.

2. Direct and Indirect Speech
Direct speech repeats the exact words of the speaker enclosed in quotation marks.
Indirect speech conveys what someone said without using their exact words.`,
  }
];

export const initialQuestionBank = [
  {
    id: "q-1",
    questionText: "If 2x - 3 = 11, what is the value of x?",
    questionType: "MCQ",
    difficulty: "Easy",
    marks: 1,
    options: [
      { id: "A", text: "4" },
      { id: "B", text: "7" },
      { id: "C", text: "8" },
      { id: "D", text: "14" },
    ],
    correctAnswer: "B",
    explanation: "Adding 3 to both sides yields 2x = 14. Dividing both sides by 2 gives x = 7.",
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "Linear Equations",
    source: "Mathematics — Linear Equations in One Variable",
  },
  {
    id: "q-2",
    questionText: "Solve the linear equation for y: 5y + 15 = 2y + 24.",
    questionType: "MCQ",
    difficulty: "Medium",
    marks: 1,
    options: [
      { id: "A", text: "y = 2" },
      { id: "B", text: "y = 3" },
      { id: "C", text: "y = 4" },
      { id: "D", text: "y = 5" },
    ],
    correctAnswer: "B",
    explanation: "Subtract 2y from both sides: 3y + 15 = 24. Subtract 15: 3y = 9, so y = 3.",
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "Linear Equations",
    source: "Mathematics — Linear Equations in One Variable",
  },
  {
    id: "q-3",
    questionText: "The sum of three consecutive integers is 51. What is the smallest integer?",
    questionType: "Short Answer",
    difficulty: "Medium",
    marks: 2,
    options: [],
    correctAnswer: "16",
    explanation: "Let the integers be n, n+1, n+2. n + (n+1) + (n+2) = 51 => 3n + 3 = 51 => 3n = 48 => n = 16.",
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "Linear Equations",
    source: "Mathematics — Linear Equations in One Variable",
  },
  {
    id: "q-4",
    questionText: "Define a linear equation in one variable and explain the transposition method with an example.",
    questionType: "Descriptive",
    difficulty: "Hard",
    marks: 5,
    options: [],
    correctAnswer: "A linear equation in one variable has degree 1 in the form ax + b = c. Transposition involves moving terms across '=' with sign change.",
    explanation: "Award 2 marks for definition, 2 marks for explaining sign inversion during transposition, and 1 mark for a correct step-by-step example.",
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "Linear Equations",
    source: "Mathematics — Linear Equations in One Variable",
  },
  {
    id: "q-5",
    questionText: "Which chamber of the human heart pumps oxygenated blood to the entire body via the aorta?",
    questionType: "MCQ",
    difficulty: "Easy",
    marks: 1,
    options: [
      { id: "A", text: "Right Atrium" },
      { id: "B", text: "Right Ventricle" },
      { id: "C", text: "Left Atrium" },
      { id: "D", text: "Left Ventricle" },
    ],
    correctAnswer: "D",
    explanation: "The left ventricle has the thickest muscular wall and generates high pressure to pump oxygenated blood into the aorta.",
    subject: "Science",
    classGrade: "Class 9",
    topic: "Human Body",
    source: "Science — Human Circulatory System",
  },
  {
    id: "q-6",
    questionText: "Explain two primary anatomical differences between arteries and veins.",
    questionType: "Short Answer",
    difficulty: "Medium",
    marks: 2,
    options: [],
    correctAnswer: "Arteries have thick elastic walls without valves carrying blood under pressure; veins have thinner walls with valves to prevent backflow.",
    explanation: "1 mark for wall thickness comparison, 1 mark for mention of valves.",
    subject: "Science",
    classGrade: "Class 9",
    topic: "Human Body",
    source: "Science — Human Circulatory System",
  },
  {
    id: "q-7",
    questionText: "Identify the passive voice form of: 'The scientist discovered a new antibody.'",
    questionType: "MCQ",
    difficulty: "Easy",
    marks: 1,
    options: [
      { id: "A", text: "A new antibody is discovered by the scientist." },
      { id: "B", text: "A new antibody was discovered by the scientist." },
      { id: "C", text: "A new antibody has been discovered by the scientist." },
      { id: "D", text: "A new antibody had discovered the scientist." },
    ],
    correctAnswer: "B",
    explanation: "Simple past active 'discovered' becomes 'was discovered' in the passive voice.",
    subject: "English",
    classGrade: "Class 10",
    topic: "Grammar",
    source: "English — Direct & Indirect Speech",
  },
  {
    id: "q-8",
    questionText: "A linear equation in one variable has the highest power of the variable equal to 1.",
    questionType: "True / False",
    difficulty: "Easy",
    marks: 1,
    options: [],
    correctAnswer: "True",
    explanation: "By definition, a linear equation in one variable has degree 1.",
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "Linear Equations",
    source: "Mathematics — Linear Equations in One Variable",
  },
  {
    id: "q-9",
    questionText: "Arteries always carry deoxygenated blood away from the heart.",
    questionType: "True / False",
    difficulty: "Medium",
    marks: 1,
    options: [],
    correctAnswer: "False",
    explanation: "Arteries carry blood away from the heart; pulmonary arteries carry deoxygenated blood, but systemic arteries carry oxygenated blood.",
    subject: "Science",
    classGrade: "Class 9",
    topic: "Human Body",
    source: "Science — Human Circulatory System",
  },
];

export const initialAssessments = [
  {
    id: "asm-1",
    title: "Mathematics — Algebra & Linear Equations",
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "Algebra",
    duration: "1 Hour",
    instructions: "1. All questions are compulsory.\n2. Section A contains 1-mark MCQs.\n3. Section B contains short-answer questions of 2 marks each.\n4. Write all steps clearly.",
    totalMarks: 30,
    questionCount: 20,
    status: "Generated",
    createdAt: "Sep 20, 2026",
    currentVersion: "A",
    versions: {
      A: ["q-1", "q-2", "q-3", "q-4"],
      B: ["q-2", "q-1", "q-3", "q-4"],
      C: ["q-3", "q-1", "q-2", "q-4"],
    },
    sections: [
      {
        id: "sec-a",
        name: "SECTION A — Multiple Choice Questions",
        instructions: "Choose the correct option (1 mark each)",
        questionIds: ["q-1", "q-2"],
      },
      {
        id: "sec-b",
        name: "SECTION B — Short Answer Questions",
        instructions: "Answer in 2-3 sentences with necessary steps (2 marks each)",
        questionIds: ["q-3"],
      },
      {
        id: "sec-c",
        name: "SECTION C — Descriptive Questions",
        instructions: "Show detailed calculation and definitions (5 marks each)",
        questionIds: ["q-4"],
      },
    ],
  },
  {
    id: "asm-2",
    title: "Science — Human Body & Circulation",
    subject: "Science",
    classGrade: "Class 9",
    topic: "Human Body",
    duration: "1.5 Hours",
    instructions: "Draw neat labeled diagrams wherever applicable.",
    totalMarks: 40,
    questionCount: 30,
    status: "Exported",
    createdAt: "Sep 18, 2026",
    currentVersion: "A",
    versions: {
      A: ["q-5", "q-6"],
      B: ["q-6", "q-5"],
      C: ["q-5", "q-6"],
    },
    sections: [
      {
        id: "sec-1",
        name: "SECTION A — Multiple Choice Questions",
        instructions: "Each question carries 1 mark",
        questionIds: ["q-5"],
      },
      {
        id: "sec-2",
        name: "SECTION B — Structured Questions",
        instructions: "Answer each question accurately (2 marks each)",
        questionIds: ["q-6"],
      },
    ],
  },
  {
    id: "asm-3",
    title: "English — Grammar Mastery Test",
    subject: "English",
    classGrade: "Class 10",
    topic: "Grammar",
    duration: "45 Minutes",
    instructions: "Read all sentences carefully before answering.",
    totalMarks: 25,
    questionCount: 25,
    status: "Draft",
    createdAt: "Sep 16, 2026",
    currentVersion: "A",
    versions: {
      A: ["q-7"],
    },
    sections: [
      {
        id: "sec-a",
        name: "SECTION A — Voice & Transformation",
        instructions: "Choose the correct voice transformation",
        questionIds: ["q-7"],
      },
    ],
  },
];

export const initialSettings = {
  aiModel: "Llama-3-8B-Instruct (Local GGUF Q4_K_M)",
  availableModels: [
    "Llama-3-8B-Instruct (Local GGUF Q4_K_M)",
    "Mistral-7B-Instruct-v0.3 (Local)",
    "Gemma-2-9B-IT (Local)",
    "Phi-3-Mini-4K-Instruct (Local)",
  ],
  contextSize: "8,192 Tokens",
  modelLoadingStatus: "Loaded into Local Memory (RAM / VRAM)",
  language: "English",
  defaultDifficulty: "Medium",
  defaultQuestionCount: 20,
  defaultMarks: 1,
  exportFormat: "PDF",
  offlineMode: true,
};
