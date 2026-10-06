"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Users, Brain, Mic, Search, Filter, Bookmark, Target } from 'lucide-react';
import Link from 'next/link';
import { CategoryCard } from './components/CategoryCard';
import { interviewQuestions } from './data/questions';

export default function InterviewHubPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeDifficulty, setActiveDifficulty] = useState<string>('All');
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  useEffect(() => {
    // Load bookmarks from local storage
    const saved = localStorage.getItem('interview-bookmarks');
    if (saved) {
      try {
        setBookmarkedIds(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse bookmarks', e);
      }
    }
  }, []);

  const categories = [
    {
      id: 'Technical',
      title: 'Technical Interview',
      description: 'Practice DSA, System Design, OOPs, DBMS, and core CS concepts.',
      icon: <Terminal className="w-6 h-6" />,
      progress: 68,
      href: '/interview/practice?category=Technical'
    },
    {
      id: 'HR',
      title: 'HR Interview',
      description: 'Prepare for common HR questions, motivation, and career goals.',
      icon: <Users className="w-6 h-6" />,
      progress: 72,
      href: '/interview/practice?category=HR'
    },
    {
      id: 'Behavioral',
      title: 'Behavioral Interview',
      description: 'Master the STAR method for situation-based questions.',
      icon: <Brain className="w-6 h-6" />,
      progress: 54,
      href: '/interview/practice?category=Behavioral'
    },
    {
      id: 'Communication',
      title: 'Communication',
      description: 'Improve clarity, self-introduction, and persuasion skills.',
      icon: <Mic className="w-6 h-6" />,
      progress: 61,
      href: '/interview/practice?category=Communication'
    }
  ];

  const getQuestionCount = (category: string) => {
    return interviewQuestions.filter(q => q.category === category).length;
  };

  const overallReadiness = Math.round(categories.reduce((acc, cat) => acc + cat.progress, 0) / categories.length);

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 pt-24 max-w-7xl mx-auto space-y-8">
      {/* HEADER SECTION */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6"
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Interview Preparation</h1>
          <p className="text-muted-foreground text-lg">Prepare smarter. Answer confidently. Get interview-ready.</p>
        </div>
        
        {/* Readiness Card */}
        <div className="glass rounded-xl p-4 flex items-center gap-6 md:min-w-[300px]">
          <div className="p-3 bg-primary/10 rounded-full">
            <Target className="w-8 h-8 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-center mb-1">
              <span className="font-medium text-foreground">Overall Readiness</span>
              <span className="text-xl font-bold text-primary">{overallReadiness}%</span>
            </div>
            <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-1000"
                style={{ width: `${overallReadiness}%` }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* STATS OVERVIEW */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-sm text-muted-foreground font-medium mb-1">Questions Practiced</p>
          <p className="text-2xl font-bold text-foreground">124</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-sm text-muted-foreground font-medium mb-1">Technical Progress</p>
          <p className="text-2xl font-bold text-foreground">68%</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-sm text-muted-foreground font-medium mb-1">HR Progress</p>
          <p className="text-2xl font-bold text-foreground">72%</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-sm text-muted-foreground font-medium mb-1">Bookmarked</p>
          <p className="text-2xl font-bold text-foreground">{bookmarkedIds.length}</p>
        </div>
      </motion.div>

      {/* SEARCH AND FILTERS */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col md:flex-row gap-4 items-center"
      >
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input 
            type="text"
            placeholder="Search questions or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
          />
        </div>
        
        <div className="flex flex-wrap gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
          <button
            onClick={() => setActiveCategory('All')}
            className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${activeCategory === 'All' ? 'bg-primary text-primary-foreground' : 'bg-surface text-foreground border border-border hover:bg-secondary'}`}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${activeCategory === cat.id ? 'bg-primary text-primary-foreground' : 'bg-surface text-foreground border border-border hover:bg-secondary'}`}
            >
              {cat.title}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-wrap gap-2 items-center"
      >
        <Filter className="w-4 h-4 text-muted-foreground mr-2" />
        <span className="text-sm text-muted-foreground font-medium mr-2">Difficulty:</span>
        {['All', 'Easy', 'Medium', 'Hard'].map(diff => (
          <button
            key={diff}
            onClick={() => setActiveDifficulty(diff)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${activeDifficulty === diff ? 'bg-foreground text-background' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}
          >
            {diff}
          </button>
        ))}
        
        <div className="h-4 w-px bg-border mx-2" />
        
        <button
          onClick={() => setShowBookmarks(!showBookmarks)}
          className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${showBookmarks ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}
        >
          <Bookmark className="w-3 h-3" />
          {showBookmarks ? 'Bookmarked Only' : 'All Questions'}
        </button>
      </motion.div>

      {/* MAIN CONTENT AREA */}
      {(searchQuery === '' && activeCategory === 'All' && activeDifficulty === 'All' && !showBookmarks) ? (
        // SHOW CATEGORY CARDS WHEN NO FILTERS ARE APPLIED
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {categories.map((cat, index) => (
            <CategoryCard 
              key={cat.id}
              title={cat.title}
              description={cat.description}
              icon={cat.icon}
              progress={cat.progress}
              questionCount={getQuestionCount(cat.id)}
              href={cat.href}
            />
          ))}
        </motion.div>
      ) : (
        // SHOW FILTERED QUESTIONS WHEN FILTERS ARE APPLIED
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {interviewQuestions
            .filter(q => {
              if (activeCategory !== 'All' && q.category !== activeCategory) return false;
              if (activeDifficulty !== 'All' && q.difficulty !== activeDifficulty) return false;
              if (showBookmarks && !bookmarkedIds.includes(q.id)) return false;
              if (searchQuery && !q.question.toLowerCase().includes(searchQuery.toLowerCase()) && !q.topic.toLowerCase().includes(searchQuery.toLowerCase())) return false;
              return true;
            })
            .map(q => (
              <div key={q.id} className="bg-surface border border-border rounded-xl p-5 hover:border-primary/50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-2">
                    <span className="text-xs font-medium px-2 py-1 bg-secondary text-secondary-foreground rounded-md">{q.category}</span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-md ${
                      q.difficulty === 'Easy' ? 'bg-success/10 text-success' :
                      q.difficulty === 'Medium' ? 'bg-warning/10 text-warning' :
                      'bg-error/10 text-error'
                    }`}>
                      {q.difficulty}
                    </span>
                  </div>
                  {bookmarkedIds.includes(q.id) && <Bookmark className="w-4 h-4 fill-primary text-primary" />}
                </div>
                <h4 className="text-lg font-medium text-foreground mb-4">{q.question}</h4>
                <Link 
                  href={`/interview/practice?category=${q.category}&question=${q.id}`}
                  className="text-primary text-sm font-medium hover:underline inline-flex items-center gap-1"
                >
                  Practice this question
                </Link>
              </div>
          ))}
        </motion.div>
      )}

    </div>
  );
}
