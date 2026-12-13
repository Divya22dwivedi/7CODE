const mongoose = require('mongoose');
const { Schema } = mongoose;

// 1. Expanded comprehensive tags per category for the IT Sector
const CATEGORY_TAGS = {
  DSA: [
    'Basic', 'Maths', 'Pattern Printing', 'Arrays', 'Sliding Window', 'Two Pointer', 'Strings', '2D Arrays(Matrix)',
    'Searching', 'Sorting', 'Backtracking', 'Linked List', 'Double Linked List', 'Stacks', 'Queues', 'Recursion', 
    'Greedy', 'Tree', 'Binary Trees', 'Binary Search Trees(BST)', 'Heaps', 'Hashing', 'Graphs', 'Tries', 'DP', 
    'Bit Manipulation', 'Segment Trees'
  ],
  Aptitude: [
    "Time & Work", "Permutation & Combination", "Probability", "Speed & Distance", "Percentages", "Profit & Loss", 
    "Ratios", "Number System", "Averages", "Mixtures & Allegations", "Simple & Compound Interest", 
    "Data Interpretation", "Pipes & Cisterns"
  ],
  Reasoning: [
    "Blood Relations", "Syllogism", "Coding-Decoding", "Seating Arrangement", "Data Sufficiency", 
    "Clocks & Calendars", "Direction Sense", "Number Series", "Alphanumeric Series", "Venn Diagrams", 
    "Cubes & Dices", "Statement & Conclusion"
  ],
  FullStack: [
    "React", "Node.js", "Express", "HTML/CSS", "JavaScript", "REST APIs", "State Management", "Hydration", 
    "Event Loop", "Next.js", "Angular", "Vue", "Spring Boot", "GraphQL", "WebSockets", "MongoDB", "WebRTC"
  ],
  CyberSecurity: [
    "Cryptography", "Network Security", "OWASP Top 10", "Penetration Testing", "XSS", "SQL Injection", 
    "IAM", "Firewalls", "Malware Analysis", "SOC", "Ethical Hacking", "Incident Response", "Zero Trust"
  ],
  Testing: [
    "Unit Testing", "Integration Testing", "E2E Testing", "Jest", "Cypress", "TDD", "Mocking", 
    "Selenium", "JUnit", "TestNG", "Performance Testing", "API Testing", "Automation", "Manual Testing"
  ],
  English: [
    "Grammar", "Vocabulary", "Reading Comprehension", "Synonyms & Antonyms", "Sentence Correction", 
    "Idioms & Phrases", "Error Spotting", "Para Jumbles", "Active & Passive Voice", "Direct & Indirect Speech"
  ],
  DBMS: [
    "Normalization", "Indexing", "ACID Properties", "Transactions", "Concurrency Control", "NoSQL vs SQL", 
    "ER Diagrams", "B/B+ Trees", "Relational Algebra", "Data Warehousing", "Query Optimization"
  ],
  CN: [
    "OSI Model", "TCP/IP", "HTTP/HTTPS", "DNS", "IP Routing", "Subnetting", "WebSockets", 
    "Firewalls", "IPv4/IPv6", "UDP", "Network Topology", "Load Balancers"
  ],
  OS: [
    "Process Management", "Deadlocks", "Memory Management", "Virtual Memory", "CPU Scheduling", 
    "Threads", "System Calls", "File Systems", "Concurrency", "Shell Scripting", "Paging & Segmentation"
  ],
  OOPS: [
    "Inheritance", "Polymorphism", "Encapsulation", "Abstraction", "Interface", "Solid Principles", 
    "Classes & Objects", "Constructors", "Method Overloading", "Method Overriding", "Access Modifiers"
  ],
  SQL: [
    "Joins", "Subqueries", "Aggregations", "Window Functions", "Stored Procedures", "Triggers", 
    "CTEs", "DDL/DML", "Indexes", "Constraints", "Views", "Database Security"
  ],
  Puzzle: [
    "Logical Puzzles", "Mathematical Puzzles", "Guesstimates", "Grid Puzzles", "Pattern Matching", 
    "Riddles", "Algorithmic Puzzles"
  ],
  HLD: [
    "Scalability", "Load Balancing", "Caching", "Sharding & Replication", "Microservices", 
    "Message Queues", "CAP Theorem", "System Design", "CDN", "API Gateway", "Distributed Systems", "Event-Driven Architecture"
  ],
  LLD: [
    "Design Patterns", "Class Design", "Interface Design", "Code Refactoring", "Concurrency Custom Implementations", 
    "Creational Patterns", "Structural Patterns", "Behavioral Patterns", "UML", "SOLID", "DRY & KISS"
  ],
  DevOps: [
    "CI/CD", "Docker", "Kubernetes", "Nginx", "GitHub Actions", "Monitoring & Logging", 
    "Jenkins", "Terraform", "Ansible", "Git", "Prometheus", "Grafana", "Linux Administration"
  ],
  Cloud: [
    "AWS", "Azure", "Serverless", "S3 Storage", "IAM Roles", "Cloud Computing Basics", 
    "GCP", "EC2", "Cloud Security", "VPC", "Serverless Architecture", "Cloud Native"
  ],
  AI: [
    "Machine Learning Basics", "Neural Networks", "NLP", "LLMs", "Prompt Engineering", 
    "Deep Learning", "Computer Vision", "Reinforcement Learning", "Generative AI", "Transformers", "AI Ethics"
  ],
  DataScience: [
    "Data Cleaning", "Pandas & NumPy", "Data Visualization", "Statistical Models", "Regression Analysis", 
    "EDA", "Scikit-Learn", "TensorFlow", "PyTorch", "Feature Engineering", "A/B Testing"
  ]
};

const mcqSchema = new Schema({
  category: {
    type: String,
    required: true,
    enum: Object.keys(CATEGORY_TAGS),
    index: true
  },

  tags: {
    type: [String],
    required: true,
    validate: {
      validator: function (selectedTags) {
        if (!selectedTags || selectedTags.length === 0) return false;
        
        const allowedTags = CATEGORY_TAGS[this.category];
        if (!allowedTags) return false;
        
        return selectedTags.every(tag => allowedTags.includes(tag));
      },
      message: function(props) {
        return `One or more tags are invalid for the category "${this.category}".`;
      }
    },
    index: true
  },

  questionType: {
    type: String,
    required: true,
    enum: ["Single Select", "Multi Select"],
    default: "Single Select",
    index: true
  },

  question: {
    type: String,
    required: true
  },

  options: {
    type: [String],
    validate: {
      validator: (arr) => arr.length === 4,
      message: "Exactly 4 options required"
    }
  },

  correctAnswer: {
    type: [Number], 
    required: true,
    validate: {
      validator: function (answers) {
        if (!answers || answers.length === 0) return false;
        
        const isValidRange = answers.every(ans => ans >= 0 && ans <= 3);
        if (!isValidRange) return false;

        if (this.questionType === "Single Select" && answers.length > 1) {
          return false;
        }

        return true;
      },
      message: "Invalid correct answer setup based on question type or option index."
    }
  },

  // ===== NEW POWER-UPS SECTION =====
  powerUps: {
    hints: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 3,
        message: "A maximum of 3 hints are allowed per question."
      }
    },
    fiftyFifty: {
      isAvailable: {
        type: Boolean,
        default: true
      },
      // Optional: Store exact indices of 2 incorrect options to remove.
      // If left empty, backend can randomly calculate which 2 incorrect options to remove.
      optionsToRemove: {
        type: [Number],
        default: [],
        validate: {
          validator: function (arr) {
            if (!arr || arr.length === 0) return true; // Allowed to be empty for dynamic removal

            if (arr.length !== 2) return false; // Must provide exactly 2 options to remove

            const isValidRange = arr.every(val => val >= 0 && val <= 3);
            if (!isValidRange) return false;

            // Ensure we are NOT accidentally removing a correct answer
            const correctAnswers = this.correctAnswer || [];
            const isRemovingCorrectAnswer = arr.some(idx => correctAnswers.includes(idx));
            
            return !isRemovingCorrectAnswer;
          },
          message: "Fifty-Fifty 'optionsToRemove' must contain exactly 2 valid indices that are NOT correct answers."
        }
      }
    }
  },
  // =================================

  minTime: {
    type: Number,
    required: true,
    min: 1, 
    default: 10
  },

  maxTime: {
    type: Number,
    required: true,
    min: 1, 
    default: 60,
    validate: {
      validator: function(maxVal) {
        return maxVal >= this.minTime;
      },
      message: "Maximum time must be greater than or equal to minimum time."
    }
  },

  stage: {
    type: Number,
    min: 1,
    max: 22,
    required: true,
    index: true
  },

  points: {
    type: Number,
    enum: [5, 10, 15, 20],
    default: 5
  },

  firstAcceptedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    default: null
  },

  isFeatured: {
    type: Boolean,
    default: false,
    index: true
  },

  isActive: {
    type: Boolean,
    default: true,
    index: true
  },

  explanation: {
    type: String
  },

  difficulty: {
    type: String,
    enum: ["Basic", "Easy", "Medium", "Hard"],
    required: true,
    default: "Easy",
    index: true
  },

  problemCreator: {
    type: Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },

  totalSubmissions: {
    type: Number,
    default: 0,
    min: 0
  },
  
  totalCorrect: {
    type: Number,
    default: 0,
    min: 0
  },

  acceptance: {
    type: Number,
    default: 0, 
    min: 0,
    max: 100,
  }
}, { timestamps: true });

// Performance composite filtering optimization indexes
mcqSchema.index({ category: 1, difficulty: 1, stage: 1 });
mcqSchema.index({ category: 1, tags: 1 });
mcqSchema.index({ questionType: 1 });

const MCQProblem = mongoose.model('MCQ', mcqSchema);

module.exports = MCQProblem;