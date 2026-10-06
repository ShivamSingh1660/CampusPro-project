import { ResumeData } from '../types';

export const sampleResumeData: ResumeData = {
  personalInfo: {
    fullName: 'Alex Johnson',
    title: 'Software Engineering Student',
    email: 'alex.johnson@example.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexjohnson',
    github: 'github.com/alexjdev',
    portfolio: 'alexj.dev',
    photoUrl: ''
  },
  summary: 'Passionate and detail-oriented Software Engineering student with hands-on experience in full-stack web development. Proficient in React, Node.js, and modern JavaScript. Strong problem-solving skills and a quick learner, looking for a challenging internship to apply my technical knowledge in a real-world environment.',
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      institution: 'University of Technology',
      location: 'San Francisco, CA',
      startYear: '2021',
      endYear: '2025',
      score: '3.8/4.0 CGPA'
    }
  ],
  skills: [
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Python', 'Git', 'Docker'
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'CampusPro Job Portal',
      description: 'Developed a full-stack job application portal for university students. Implemented JWT authentication, role-based access, and a dynamic dashboard for tracking applications.',
      technologies: 'React, Node.js, Express, MongoDB, Tailwind CSS',
      link: 'github.com/alexjdev/campuspro'
    },
    {
      id: 'proj-2',
      name: 'Real-time Chat App',
      description: 'Built a scalable real-time chat application using WebSockets. Features include private messaging, typing indicators, and message history.',
      technologies: 'React, Socket.io, Redis, Express',
      link: 'github.com/alexjdev/chat-app'
    }
  ],
  experience: [
    {
      id: 'exp-1',
      jobTitle: 'Frontend Developer Intern',
      company: 'TechWave Solutions',
      location: 'Remote',
      startDate: 'Jun 2023',
      endDate: 'Aug 2023',
      description: 'Collaborated with a team of 5 to redesign the core product landing page, increasing user engagement by 20%. Optimized React components for better rendering performance and integrated RESTful APIs.'
    }
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      date: 'May 2024',
      link: 'aws.amazon.com/verify'
    },
    {
      id: 'cert-2',
      name: 'Full Stack Open',
      issuer: 'University of Helsinki',
      date: 'Dec 2023',
      link: ''
    }
  ],
  achievements: [
    {
      id: 'ach-1',
      description: '1st Place Winner at Global Hackathon 2023 out of 50+ participating teams.'
    },
    {
      id: 'ach-2',
      description: 'Solved over 300 algorithmic problems on LeetCode.'
    }
  ],
  extraActivities: [
    {
      id: 'act-1',
      description: 'Vice President of the University Computer Science Club. Organized weekly coding workshops for 100+ members.'
    }
  ],
  settings: {
    template: 'Modern',
    font: 'sans',
    accentColor: '#16a34a'
  }
};
