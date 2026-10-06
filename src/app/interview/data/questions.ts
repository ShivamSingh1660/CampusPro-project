export type InterviewCategory = 'Technical' | 'HR' | 'Behavioral' | 'Communication';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  topic: string;
  question: string;
  difficulty: Difficulty;
  tips?: string[];
  sampleAnswer?: string;
}

export const interviewQuestions: InterviewQuestion[] = [
  // Technical Questions
  {
    id: 'tech-1',
    category: 'Technical',
    topic: 'DSA',
    question: 'Explain the difference between a stack and a queue.',
    difficulty: 'Easy',
    tips: [
      'Define LIFO and FIFO.',
      'Give a real-world example for both.',
      'Mention typical operations (push/pop vs enqueue/dequeue).'
    ],
    sampleAnswer: 'A Stack follows the Last-In-First-Out (LIFO) principle, like a stack of plates. A Queue follows First-In-First-Out (FIFO), like a line at a ticket counter.'
  },
  {
    id: 'tech-2',
    category: 'Technical',
    topic: 'OOP',
    question: 'What are the four main principles of Object-Oriented Programming?',
    difficulty: 'Easy',
    tips: [
      'List Encapsulation, Abstraction, Inheritance, and Polymorphism.',
      'Provide a one-sentence summary for each.'
    ],
    sampleAnswer: 'The four principles are Encapsulation (bundling data and methods), Abstraction (hiding complex implementation details), Inheritance (deriving new classes from existing ones), and Polymorphism (treating objects of different classes through a common interface).'
  },
  {
    id: 'tech-3',
    category: 'Technical',
    topic: 'DBMS',
    question: 'Explain ACID properties in a database transaction.',
    difficulty: 'Medium',
    tips: [
      'Explain Atomicity, Consistency, Isolation, and Durability.',
      'Why are they important for transaction reliability?'
    ],
    sampleAnswer: 'ACID ensures reliable transactions. Atomicity: all or nothing. Consistency: valid state before and after. Isolation: concurrent transactions do not interfere. Durability: committed transactions are saved permanently.'
  },
  {
    id: 'tech-4',
    category: 'Technical',
    topic: 'Operating Systems',
    question: 'What is a deadlock and what are its necessary conditions?',
    difficulty: 'Medium',
    tips: [
      'Define deadlock as a state where processes wait indefinitely for each other.',
      'List the Coffman conditions: Mutual exclusion, Hold and wait, No preemption, Circular wait.'
    ]
  },
  {
    id: 'tech-5',
    category: 'Technical',
    topic: 'Computer Networks',
    question: 'Differentiate between TCP and UDP.',
    difficulty: 'Easy',
    tips: [
      'Focus on connection-oriented vs connectionless.',
      'Discuss reliability vs speed.',
      'Give examples of protocols using each (HTTP vs DNS/Streaming).'
    ]
  },
  {
    id: 'tech-6',
    category: 'Technical',
    topic: 'System Design',
    question: 'How would you design a URL shortening service like bit.ly?',
    difficulty: 'Hard',
    tips: [
      'Discuss hashing mechanisms or Base62 encoding.',
      'Mention database choices (NoSQL vs Relational).',
      'Talk about caching (Redis/Memcached) for fast redirects.'
    ]
  },
  {
    id: 'tech-7',
    category: 'Technical',
    topic: 'SQL',
    question: 'Explain the difference between INNER JOIN and LEFT JOIN.',
    difficulty: 'Easy',
    tips: [
      'INNER JOIN returns matching rows only.',
      'LEFT JOIN returns all rows from the left table and matching rows from the right.'
    ],
    sampleAnswer: 'INNER JOIN returns only the rows that have matching values in both tables. LEFT JOIN returns all rows from the left table, and the matched rows from the right table (with NULLs if no match).'
  },
  
  // HR Questions
  {
    id: 'hr-1',
    category: 'HR',
    topic: 'General',
    question: 'Tell me about yourself.',
    difficulty: 'Easy',
    tips: [
      'Start with current education/background',
      'Mention relevant technical skills',
      'Mention projects/achievements',
      'End with your career goal'
    ],
    sampleAnswer: "I am a final-year CS student with a passion for web development. I've built several full-stack projects using React and Node.js. Now, I'm looking to apply my skills in a dynamic company like yours."
  },
  {
    id: 'hr-2',
    category: 'HR',
    topic: 'Motivation',
    question: 'Why should we hire you?',
    difficulty: 'Medium',
    tips: [
      'Align your skills with the job description.',
      'Highlight a unique strength or relevant project experience.',
      'Express enthusiasm for the role.'
    ]
  },
  {
    id: 'hr-3',
    category: 'HR',
    topic: 'Self-Awareness',
    question: 'What are your greatest strengths and weaknesses?',
    difficulty: 'Medium',
    tips: [
      'For strengths, pick something relevant to the job (e.g., problem-solving).',
      'For weaknesses, choose a real but manageable flaw and show how you are improving.'
    ],
    sampleAnswer: "My strength is adaptability; I quickly learn new tech stacks. A weakness is public speaking, but I've been taking a communication course to improve."
  },
  {
    id: 'hr-4',
    category: 'HR',
    topic: 'Future Goals',
    question: 'Where do you see yourself in 5 years?',
    difficulty: 'Easy',
    tips: [
      'Show ambition but keep it realistic.',
      'Align your goals with the company’s potential career path.'
    ]
  },
  {
    id: 'hr-5',
    category: 'HR',
    topic: 'Motivation',
    question: 'Why do you want to join our company?',
    difficulty: 'Easy',
    tips: [
      'Mention specific products, culture, or recent news about the company.',
      'Show that you have done your research.'
    ]
  },
  {
    id: 'hr-6',
    category: 'HR',
    topic: 'Experience',
    question: 'Tell me about a challenge you faced and how you overcame it.',
    difficulty: 'Medium',
    tips: [
      'Use the STAR method (Situation, Task, Action, Result).',
      'Focus on your specific actions and a positive outcome.'
    ]
  },

  // Behavioral Questions
  {
    id: 'beh-1',
    category: 'Behavioral',
    topic: 'Problem Solving',
    question: 'Tell me about a time when you solved a difficult problem.',
    difficulty: 'Medium',
    tips: [
      'Use the STAR method.',
      'Clearly explain the technical or logical complexity.',
      'Highlight your step-by-step approach.'
    ]
  },
  {
    id: 'beh-2',
    category: 'Behavioral',
    topic: 'Teamwork',
    question: 'Describe a situation where you had a conflict with a team member. How did you handle it?',
    difficulty: 'Hard',
    tips: [
      'Don\'t blame the other person.',
      'Focus on communication and compromise.',
      'Show professionalism and a positive resolution.'
    ]
  },
  {
    id: 'beh-3',
    category: 'Behavioral',
    topic: 'Leadership',
    question: 'Tell me about a time you took the initiative on a project.',
    difficulty: 'Medium',
    tips: [
      'Describe the gap or opportunity you noticed.',
      'Explain the actions you took without being asked.',
      'Share the positive impact.'
    ]
  },
  {
    id: 'beh-4',
    category: 'Behavioral',
    topic: 'Adaptability',
    question: 'Describe a time when you had to learn a new technology quickly.',
    difficulty: 'Medium',
    tips: [
      'Mention the specific technology and the time constraint.',
      'Outline your learning strategy (docs, tutorials, building).',
      'Describe the successful application.'
    ]
  },
  {
    id: 'beh-5',
    category: 'Behavioral',
    topic: 'Time Management',
    question: 'Tell me about a time you had to meet a tight deadline.',
    difficulty: 'Medium',
    tips: [
      'Explain how you prioritized tasks.',
      'Mention if you had to cut non-essential features.',
      'Focus on delivering the core requirements on time.'
    ]
  },
  {
    id: 'beh-6',
    category: 'Behavioral',
    topic: 'Failure',
    question: 'Tell me about a time you failed. What did you learn?',
    difficulty: 'Hard',
    tips: [
      'Pick a genuine mistake, not a fatal flaw.',
      'Take accountability.',
      'Focus heavily on the lessons learned and how you changed your approach.'
    ]
  },

  // Communication Questions
  {
    id: 'com-1',
    category: 'Communication',
    topic: 'Self Introduction',
    question: 'Introduce yourself in 60 seconds.',
    difficulty: 'Easy',
    tips: [
      'Keep it structured: Who you are, what you do, what you want.',
      'Speak clearly and at a moderate pace.',
      'Do not rush.'
    ]
  },
  {
    id: 'com-2',
    category: 'Communication',
    topic: 'Explaining Concepts',
    question: 'Explain "API" to someone with no technical background.',
    difficulty: 'Medium',
    tips: [
      'Use an analogy (like a waiter in a restaurant).',
      'Avoid jargon.',
      'Keep it simple and relatable.'
    ],
    sampleAnswer: 'Think of an API like a waiter in a restaurant. You (the client) give your order to the waiter. The waiter takes it to the kitchen (the server), and then brings your food back to you. An API is just a messenger that takes requests and tells a system what you want to do.'
  },
  {
    id: 'com-3',
    category: 'Communication',
    topic: 'Clarity',
    question: 'Read this short paragraph aloud clearly and confidently.',
    difficulty: 'Easy',
    tips: [
      'Focus on pronunciation and pacing.',
      'Pause at commas and periods.',
      'Breathe naturally.'
    ]
  },
  {
    id: 'com-4',
    category: 'Communication',
    topic: 'Explaining Concepts',
    question: 'How would you explain the concept of Cloud Computing to your grandparents?',
    difficulty: 'Medium',
    tips: [
      'Relate it to renting storage space or a utility like electricity.',
      'Explain that it means someone else manages the complex machinery.',
      'Emphasize accessibility from anywhere.'
    ]
  },
  {
    id: 'com-5',
    category: 'Communication',
    topic: 'Confidence Practice',
    question: 'Talk about your favorite hobby for 2 minutes without stopping.',
    difficulty: 'Medium',
    tips: [
      'Structure it: What it is, how you started, why you like it.',
      'Use descriptive language.',
      'Maintain steady pacing.'
    ]
  },
  {
    id: 'com-6',
    category: 'Communication',
    topic: 'Persuasion',
    question: 'Convince me to use your favorite programming language for our next project.',
    difficulty: 'Hard',
    tips: [
      'Highlight specific business and technical benefits.',
      'Acknowledge tradeoffs honestly.',
      'Be enthusiastic but objective.'
    ]
  }
];
