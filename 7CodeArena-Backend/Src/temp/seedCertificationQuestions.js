require('dotenv').config();
const mongoose = require('mongoose');
const main = require('../config/dbConnection');
const MCQ = require('../models/mcqModel');
const User = require('../models/userModel');

const SAMPLE_MCQS = [
  // FullStack (React & JavaScript)
  {
    category: 'FullStack',
    tags: ['React'],
    questionType: 'Single Select',
    question: 'Which React hook is used to perform side effects such as data fetching or subscriptions in functional components?',
    options: ['useMemo', 'useEffect', 'useCallback', 'useReducer'],
    correctAnswer: [1],
    difficulty: 'Basic',
    stage: 1,
    points: 10,
    explanation: 'useEffect runs after render to synchronize a component with external systems or handle side effects.',
  },
  {
    category: 'FullStack',
    tags: ['React', 'State Management'],
    questionType: 'Single Select',
    question: 'What is the purpose of the "key" prop when rendering lists in React?',
    options: [
      'To encrypt component props',
      'To help React identify which items changed, were added, or were removed',
      'To style list items automatically',
      'To bind click events to parent elements',
    ],
    correctAnswer: [1],
    difficulty: 'Basic',
    stage: 1,
    points: 10,
    explanation: 'Stable unique keys let React reconcile list updates accurately without unnecessary DOM re-creation.',
  },
  {
    category: 'FullStack',
    tags: ['JavaScript', 'Event Loop'],
    questionType: 'Single Select',
    question: 'In JavaScript, which queue has higher priority after the call stack becomes empty?',
    options: [
      'Macrotask queue (setTimeout)',
      'Microtask queue (Promise.then)',
      'Animation frame queue',
      'I/O polling queue',
    ],
    correctAnswer: [1],
    difficulty: 'Easy',
    stage: 2,
    points: 10,
    explanation: 'The JavaScript runtime drains all pending microtasks before picking the next macrotask.',
  },
  {
    category: 'FullStack',
    tags: ['JavaScript'],
    questionType: 'Single Select',
    question: 'What does `Array.prototype.map()` return in JavaScript?',
    options: [
      'Mutates the original array and returns undefined',
      'A single accumulated value',
      'A new array populated with the results of calling a provided function on every element',
      'A boolean indicating whether all elements pass a test',
    ],
    correctAnswer: [2],
    difficulty: 'Basic',
    stage: 1,
    points: 10,
    explanation: 'map() creates and returns a new array without mutating the original array.',
  },
  {
    category: 'FullStack',
    tags: ['React', 'REST APIs'],
    questionType: 'Single Select',
    question: 'How can you prevent unnecessary re-renders of a child component receiving callback props in React?',
    options: [
      'Wrap the child in React.memo and memoize callbacks with useCallback',
      'Replace props with global window variables',
      'Call forceUpdate() on every render',
      'Use document.getElementById instead of state',
    ],
    correctAnswer: [0],
    difficulty: 'Medium',
    stage: 3,
    points: 15,
    explanation: 'React.memo skips re-rendering when shallow props stay unchanged, and useCallback preserves function identity.',
  },
  {
    category: 'FullStack',
    tags: ['JavaScript', 'Node.js'],
    questionType: 'Single Select',
    question: 'What is the output type of `typeof null` in JavaScript?',
    options: ['"null"', '"undefined"', '"object"', '"boolean"'],
    correctAnswer: [2],
    difficulty: 'Easy',
    stage: 1,
    points: 10,
    explanation: 'Due to a historical JavaScript specification quirk, typeof null evaluates to "object".',
  },

  // DSA
  {
    category: 'DSA',
    tags: ['Searching', 'Arrays'],
    questionType: 'Single Select',
    question: 'What is the worst-case time complexity of Binary Search on a sorted array of size n?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctAnswer: [1],
    difficulty: 'Basic',
    stage: 1,
    points: 10,
    explanation: 'Binary search halves the search interval on each comparison, yielding O(log n) time.',
  },
  {
    category: 'DSA',
    tags: ['Stacks'],
    questionType: 'Single Select',
    question: 'Which data structure follows the LIFO (Last-In, First-Out) principle?',
    options: ['Queue', 'Stack', 'Min Heap', 'Hash Table'],
    correctAnswer: [1],
    difficulty: 'Basic',
    stage: 1,
    points: 10,
    explanation: 'A stack pushes and pops elements from the same end, making it LIFO.',
  },
  {
    category: 'DSA',
    tags: ['Hashing', 'Arrays'],
    questionType: 'Single Select',
    question: 'What is the average-case lookup time complexity in a well-sized Hash Table?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
    correctAnswer: [0],
    difficulty: 'Easy',
    stage: 2,
    points: 10,
    explanation: 'Hashing maps keys directly to bucket indices in constant O(1) expected time.',
  },
  {
    category: 'DSA',
    tags: ['Sorting'],
    questionType: 'Single Select',
    question: 'Which sorting algorithm guarantees O(n log n) worst-case time complexity and is stable?',
    options: ['Quick Sort', 'Selection Sort', 'Merge Sort', 'Bubble Sort'],
    correctAnswer: [2],
    difficulty: 'Medium',
    stage: 3,
    points: 15,
    explanation: 'Merge Sort consistently runs in O(n log n) time and preserves the relative order of equal elements.',
  },
  {
    category: 'DSA',
    tags: ['Queues', 'Tree'],
    questionType: 'Single Select',
    question: 'Which traversal of a binary tree uses a Queue data structure by default?',
    options: ['Inorder', 'Preorder', 'Postorder', 'Level Order (BFS)'],
    correctAnswer: [3],
    difficulty: 'Easy',
    stage: 2,
    points: 10,
    explanation: 'Breadth-First / Level Order traversal visits nodes level by level using a FIFO queue.',
  },

  // DBMS & SQL
  {
    category: 'DBMS',
    tags: ['ACID Properties', 'Transactions'],
    questionType: 'Single Select',
    question: 'In ACID properties of database transactions, what does "I" stand for?',
    options: ['Integrity', 'Isolation', 'Indexing', 'Immutability'],
    correctAnswer: [1],
    difficulty: 'Easy',
    stage: 1,
    points: 10,
    explanation: 'ACID stands for Atomicity, Consistency, Isolation, and Durability.',
  },
  {
    category: 'DBMS',
    tags: ['Normalization'],
    questionType: 'Single Select',
    question: 'A relation is in Second Normal Form (2NF) if it is in 1NF and has no:',
    options: [
      'Transitive dependencies',
      'Partial dependencies on a composite primary key',
      'Foreign keys',
      'Candidate keys',
    ],
    correctAnswer: [1],
    difficulty: 'Medium',
    stage: 2,
    points: 15,
    explanation: '2NF eliminates partial functional dependencies of non-prime attributes on part of a composite key.',
  },
  {
    category: 'SQL',
    tags: ['Joins'],
    questionType: 'Single Select',
    question: 'Which SQL JOIN returns all rows from the left table and matched rows from the right table (NULL if no match)?',
    options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN'],
    correctAnswer: [1],
    difficulty: 'Medium',
    stage: 2,
    points: 10,
    explanation: 'LEFT JOIN preserves every row from the left table regardless of whether a match exists on the right.',
  },
  {
    category: 'SQL',
    tags: ['Window Functions'],
    questionType: 'Single Select',
    question: 'Which window function assigns consecutive ranks without gaps even when there are ties?',
    options: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE()'],
    correctAnswer: [2],
    difficulty: 'Hard',
    stage: 4,
    points: 15,
    explanation: 'DENSE_RANK() assigns equal ranks to ties and does not skip subsequent rank numbers.',
  },
  {
    category: 'SQL',
    tags: ['Aggregations'],
    questionType: 'Single Select',
    question: 'Which SQL clause is used to filter groups created by GROUP BY?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctAnswer: [1],
    difficulty: 'Medium',
    stage: 2,
    points: 10,
    explanation: 'WHERE filters rows before grouping, whereas HAVING filters aggregated groups after GROUP BY.',
  },
  {
    category: 'SQL',
    tags: ['CTEs'],
    questionType: 'Single Select',
    question: 'Which keyword introduces a Common Table Expression (CTE) in standard SQL?',
    options: ['TEMP', 'WITH', 'ALIAS', 'DEFINE'],
    correctAnswer: [1],
    difficulty: 'Medium',
    stage: 3,
    points: 10,
    explanation: 'A CTE is defined using the WITH clause before the main SELECT/INSERT/UPDATE/DELETE statement.',
  },

  // OOPS
  {
    category: 'OOPS',
    tags: ['Polymorphism'],
    questionType: 'Single Select',
    question: 'Method overriding in object-oriented programming is an example of:',
    options: [
      'Compile-time polymorphism',
      'Runtime (dynamic) polymorphism',
      'Encapsulation violation',
      'Multiple inheritance',
    ],
    correctAnswer: [1],
    difficulty: 'Easy',
    stage: 1,
    points: 10,
    explanation: 'Overridden methods are resolved at runtime based on the actual object instance.',
  },
  {
    category: 'OOPS',
    tags: ['Encapsulation'],
    questionType: 'Single Select',
    question: 'Which OOP principle bundles data and methods together while restricting direct external access to internal state?',
    options: ['Abstraction', 'Encapsulation', 'Inheritance', 'Composition'],
    correctAnswer: [1],
    difficulty: 'Basic',
    stage: 1,
    points: 10,
    explanation: 'Encapsulation protects object state behind controlled public methods/getters/setters.',
  },
  {
    category: 'OOPS',
    tags: ['Solid Principles'],
    questionType: 'Single Select',
    question: 'What does the "S" in SOLID design principles represent?',
    options: [
      'Static Typing Principle',
      'Single Responsibility Principle',
      'Shared State Principle',
      'Sequential Execution Principle',
    ],
    correctAnswer: [1],
    difficulty: 'Medium',
    stage: 2,
    points: 15,
    explanation: 'Single Responsibility Principle states a class or module should have one reason to change.',
  },

  // OS
  {
    category: 'OS',
    tags: ['Deadlocks'],
    questionType: 'Single Select',
    question: 'Which of the following is NOT one of the four Coffman conditions required for a deadlock?',
    options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption', 'Circular Wait'],
    correctAnswer: [2],
    difficulty: 'Medium',
    stage: 2,
    points: 15,
    explanation: 'Deadlock requires "No Preemption" (not Preemption), along with Mutual Exclusion, Hold and Wait, and Circular Wait.',
  },
  {
    category: 'OS',
    tags: ['Memory Management', 'Paging & Segmentation'],
    questionType: 'Single Select',
    question: 'What happens when a process accesses a memory page that is currently not loaded in physical RAM?',
    options: ['Context Switch', 'Page Fault', 'Thrashing Lock', 'Interrupt Mask'],
    correctAnswer: [1],
    difficulty: 'Easy',
    stage: 2,
    points: 10,
    explanation: 'The MMU raises a page fault trap so the OS can load the required page from disk.',
  },

  // Aptitude
  {
    category: 'Aptitude',
    tags: ['Speed & Distance'],
    questionType: 'Single Select',
    question: 'If a train travels 180 km in 3 hours, what is its average speed?',
    options: ['45 km/h', '50 km/h', '60 km/h', '90 km/h'],
    correctAnswer: [2],
    difficulty: 'Basic',
    stage: 1,
    points: 10,
    explanation: 'Speed = Distance / Time = 180 / 3 = 60 km/h.',
  },
  {
    category: 'Aptitude',
    tags: ['Percentages'],
    questionType: 'Single Select',
    question: 'What is 25% of 240?',
    options: ['48', '50', '60', '75'],
    correctAnswer: [2],
    difficulty: 'Basic',
    stage: 1,
    points: 10,
    explanation: '25% equals 1/4, and 240 / 4 = 60.',
  },
  {
    category: 'Aptitude',
    tags: ['Time & Work'],
    questionType: 'Single Select',
    question: 'If A can complete a task in 10 days and B in 15 days, how many days will they take together?',
    options: ['5 days', '6 days', '8 days', '12.5 days'],
    correctAnswer: [1],
    difficulty: 'Easy',
    stage: 2,
    points: 10,
    explanation: 'Combined rate = 1/10 + 1/15 = 5/30 = 1/6 per day, so 6 days together.',
  },
];

const seedQuestions = async () => {
  try {
    await main();

    const anyUser = await User.findOne().select('_id').lean();
    const creatorId = anyUser?._id || new mongoose.Types.ObjectId();

    let inserted = 0;
    for (const item of SAMPLE_MCQS) {
      const existing = await MCQ.findOne({ question: item.question }).lean();
      if (!existing) {
        await MCQ.create({
          ...item,
          isActive: true,
          problemCreator: creatorId,
        });
        inserted++;
      }
    }

    const totalActive = await MCQ.countDocuments({ isActive: true });
    console.log(`✅ Seeded ${inserted} new MCQs. Total active MCQs in DB: ${totalActive}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed MCQs Error:', err);
    process.exit(1);
  }
};

seedQuestions();
