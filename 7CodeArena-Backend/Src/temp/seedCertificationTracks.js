require('dotenv').config();
const main = require('../config/dbConnection');
const CertificationTrack = require('../models/certificationTrackModel');

const DEFAULT_TRACKS = [
  {
    slug: 'frontend-developer-react',
    title: 'Frontend Developer (React)',
    category: 'Role',
    level: 'Role',
    iconText: 'R',
    description: 'Validate your skills in React, JavaScript, state management, and modern frontend engineering.',
    skillsCovered: ['React', 'JavaScript', 'HTML/CSS', 'State Management'],
    durationMinutes: 45,
    passingPercentage: 70,
    cooldownHours: 24,
    mcqConfig: { count: 5, categories: ['FullStack'], difficulty: ['Basic', 'Easy', 'Medium'] },
    dsaConfig: { count: 1, difficulty: ['Easy'] },
    order: 1,
  },
  {
    slug: 'software-engineer',
    title: 'Software Engineer',
    category: 'Role',
    level: 'Role',
    iconText: '</>',
    description: 'Comprehensive assessment covering problem solving, core CS fundamentals, DBMS, and coding.',
    skillsCovered: ['DSA', 'DBMS', 'OS', 'OOPS'],
    durationMinutes: 60,
    passingPercentage: 70,
    cooldownHours: 24,
    mcqConfig: { count: 6, categories: ['DSA', 'DBMS', 'OOPS', 'OS'], difficulty: ['Easy', 'Medium'] },
    dsaConfig: { count: 1, difficulty: ['Easy', 'Medium'] },
    order: 2,
  },
  {
    slug: 'software-engineer-intern',
    title: 'Software Engineer Intern',
    category: 'Role',
    level: 'Role',
    iconText: 'SE',
    description: 'Entry-level engineering assessment testing coding fundamentals, aptitude, and core CS concepts.',
    skillsCovered: ['DSA', 'Aptitude', 'OOPS'],
    durationMinutes: 40,
    passingPercentage: 65,
    cooldownHours: 24,
    mcqConfig: { count: 5, categories: ['DSA', 'Aptitude', 'OOPS'], difficulty: ['Basic', 'Easy'] },
    dsaConfig: { count: 1, difficulty: ['Basic', 'Easy'] },
    order: 3,
  },
  {
    slug: 'javascript-basic',
    title: 'JavaScript (Basic)',
    category: 'Skill',
    level: 'Basic',
    iconText: 'JS',
    description: 'Test your grasp of JavaScript fundamentals, scopes, closures, async patterns, and ES6+.',
    skillsCovered: ['JavaScript', 'Event Loop', 'Async JS'],
    durationMinutes: 30,
    passingPercentage: 70,
    cooldownHours: 24,
    mcqConfig: { count: 5, categories: ['FullStack'], difficulty: ['Basic', 'Easy'] },
    dsaConfig: { count: 0 },
    order: 4,
  },
  {
    slug: 'react-basic',
    title: 'React (Basic)',
    category: 'Skill',
    level: 'Basic',
    iconText: 'R',
    description: 'Covers React components, props, hooks, rendering lifecycle, and state updates.',
    skillsCovered: ['React', 'Hooks', 'Components'],
    durationMinutes: 30,
    passingPercentage: 70,
    cooldownHours: 24,
    mcqConfig: { count: 5, categories: ['FullStack'], difficulty: ['Basic', 'Easy'] },
    dsaConfig: { count: 0 },
    order: 5,
  },
  {
    slug: 'problem-solving-basic',
    title: 'Problem Solving (Basic)',
    category: 'Skill',
    level: 'Basic',
    iconText: '[]',
    description: 'Assess foundational algorithmic thinking with arrays, strings, hashing, and basic coding.',
    skillsCovered: ['Arrays', 'Strings', 'Searching', 'Sorting'],
    durationMinutes: 45,
    passingPercentage: 70,
    cooldownHours: 24,
    mcqConfig: { count: 4, categories: ['DSA'], difficulty: ['Basic', 'Easy'] },
    dsaConfig: { count: 1, difficulty: ['Basic', 'Easy'] },
    order: 6,
  },
  {
    slug: 'sql-advanced',
    title: 'SQL (Advanced)',
    category: 'Skill',
    level: 'Advanced',
    iconText: 'SQL',
    description: 'Deep dive into joins, window functions, CTEs, query optimization, and indexing.',
    skillsCovered: ['Joins', 'Window Functions', 'CTEs', 'Indexing'],
    durationMinutes: 40,
    passingPercentage: 70,
    cooldownHours: 24,
    mcqConfig: { count: 6, categories: ['SQL', 'DBMS'], difficulty: ['Medium', 'Hard'] },
    dsaConfig: { count: 0 },
    order: 7,
  },
];

const seed = async () => {
  try {
    await main();
    for (const track of DEFAULT_TRACKS) {
      await CertificationTrack.findOneAndUpdate(
        { slug: track.slug },
        { $setOnInsert: track },
        { upsert: true, new: true }
      );
    }
    console.log('✅ Certification tracks seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();
