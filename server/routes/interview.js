const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');

const QUESTIONS = {
  'Behavioral': [
    'Tell me about a time you handled a difficult team member.',
    'Describe a situation where you failed and what you learned.',
    'Give an example of when you showed leadership under pressure.',
    'How have you handled competing priorities with tight deadlines?',
    'Tell me about a time you exceeded expectations.',
    'Describe a conflict you resolved with a colleague.',
    'Tell me about your greatest professional achievement.',
  ],
  'Python': [
    "Explain Python's GIL and its impact on multithreading.",
    'What are decorators? Give a real-world use case.',
    'Explain the difference between a list and a generator.',
    'How does Python handle memory management and garbage collection?',
    'What is the difference between @staticmethod and @classmethod?',
    'Explain async/await in Python with an example.',
  ],
  'Machine Learning': [
    'Explain bias-variance tradeoff with examples.',
    'What is the difference between L1 and L2 regularization?',
    'How do you handle class imbalance in a dataset?',
    'Explain how gradient boosting works.',
    'What is cross-validation and why is it important?',
    'Explain the attention mechanism in transformers.',
  ],
  'Web Development': [
    'Explain the difference between REST and GraphQL.',
    'What is CORS and how do you handle it?',
    'Explain server-side rendering vs client-side rendering.',
    'What are web sockets? When would you use them?',
    'How does HTTPS and TLS work?',
    'Explain the React reconciliation algorithm.',
  ],
  'System Design': [
    'Design a URL shortening service like bit.ly.',
    'How would you design a real-time notification system?',
    'Design a scalable file storage system like S3.',
    'How would you architect a multi-tenant SaaS application?',
    'Design a recommendation engine for an e-commerce platform.',
    'How would you design a distributed rate limiter?',
  ],
  'Data Engineering': [
    'Explain the difference between OLAP and OLTP.',
    'What is a data lake vs a data warehouse vs a lakehouse?',
    'How do you handle duplicate records in a pipeline?',
    'Explain Apache Kafka\'s role in real-time pipelines.',
    'What is data partitioning and when should you use it?',
  ],
  'HR / Culture Fit': [
    'Why are you looking to change jobs?',
    'Where do you see yourself in 5 years?',
    'What is your greatest strength and your biggest weakness?',
    'Why do you want to work at this company specifically?',
    'How do you handle constructive feedback and criticism?',
    'Describe your ideal work environment.',
  ],
};

router.get('/questions', protect, (req, res) => {
  const { category } = req.query;
  if (category && QUESTIONS[category]) {
    return res.json({ questions: QUESTIONS[category], category });
  }
  res.json({ categories: Object.keys(QUESTIONS), questions: QUESTIONS });
});

router.get('/random', protect, (req, res) => {
  const { category } = req.query;
  const cat = category && QUESTIONS[category] ? category : Object.keys(QUESTIONS)[Math.floor(Math.random() * Object.keys(QUESTIONS).length)];
  const qs  = QUESTIONS[cat];
  const q   = qs[Math.floor(Math.random() * qs.length)];
  res.json({ question: q, category: cat });
});

module.exports = router;
