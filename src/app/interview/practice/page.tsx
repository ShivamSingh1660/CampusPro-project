"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Bookmark, Flag, Lightbulb, Save } from 'lucide-react';
import { interviewQuestions } from '../data/questions';
import { StarHelper } from '../components/StarHelper';
import Link from 'next/link';

function PracticeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const categoryParam = searchParams.get('category');
  const questionParam = searchParams.get('question');
  
  // Filter questions based on category, or use all if not specified
  const filteredQuestions = categoryParam && categoryParam !== 'All' 
    ? interviewQuestions.filter(q => q.category === categoryParam) 
    : interviewQuestions;

  // Find initial index
  const initialIndex = questionParam 
    ? filteredQuestions.findIndex(q => q.id === questionParam) 
    : 0;

  const [currentIndex, setCurrentIndex] = useState(initialIndex >= 0 ? initialIndex : 0);
  const [answer, setAnswer] = useState('');
  const [showTips, setShowTips] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [markedForReview, setMarkedForReview] = useState<string[]>([]);

  useEffect(() => {
    const savedBookmarks = localStorage.getItem('interview-bookmarks');
    if (savedBookmarks) {
      try { setBookmarkedIds(JSON.parse(savedBookmarks)); } catch(e) {}
    }
  }, []);

  const saveBookmarks = (newBookmarks: string[]) => {
    setBookmarkedIds(newBookmarks);
    localStorage.setItem('interview-bookmarks', JSON.stringify(newBookmarks));
  };

  const currentQuestion = filteredQuestions[currentIndex];

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold mb-4">No questions found</h2>
        <Link href="/interview" className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium">
          Go back to Interview Hub
        </Link>
      </div>
    );
  }

  const isBookmarked = bookmarkedIds.includes(currentQuestion.id);
  const isMarked = markedForReview.includes(currentQuestion.id);

  const toggleBookmark = () => {
    if (isBookmarked) {
      saveBookmarks(bookmarkedIds.filter(id => id !== currentQuestion.id));
    } else {
      saveBookmarks([...bookmarkedIds, currentQuestion.id]);
    }
  };

  const toggleMarkForReview = () => {
    if (isMarked) {
      setMarkedForReview(markedForReview.filter(id => id !== currentQuestion.id));
    } else {
      setMarkedForReview([...markedForReview, currentQuestion.id]);
    }
  };

  const handleNext = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setAnswer('');
      setShowTips(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setAnswer('');
      setShowTips(false);
    }
  };

  const wordCount = answer.trim().split(/\s+/).filter(w => w.length > 0).length;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 pt-24 max-w-5xl mx-auto flex flex-col h-full">
      
      {/* Top Nav */}
      <div className="flex items-center justify-between mb-8">
        <Link href="/interview" className="flex items-center text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Hub
        </Link>
        <div className="flex items-center gap-2 text-sm font-medium bg-secondary text-secondary-foreground px-3 py-1.5 rounded-full">
          Question {currentIndex + 1} of {filteredQuestions.length}
        </div>
      </div>

      {/* Main Practice Area */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Question & Guidance */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-surface border border-border rounded-xl p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex gap-2 flex-wrap">
                <span className="text-xs font-medium px-2 py-1 bg-secondary text-secondary-foreground rounded-md">{currentQuestion.category}</span>
                <span className="text-xs font-medium px-2 py-1 bg-secondary text-secondary-foreground rounded-md">{currentQuestion.topic}</span>
                <span className={`text-xs font-medium px-2 py-1 rounded-md ${
                  currentQuestion.difficulty === 'Easy' ? 'bg-success/10 text-success' :
                  currentQuestion.difficulty === 'Medium' ? 'bg-warning/10 text-warning' :
                  'bg-error/10 text-error'
                }`}>
                  {currentQuestion.difficulty}
                </span>
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-foreground mb-6 leading-tight">
              {currentQuestion.question}
            </h2>

            <div className="flex gap-2">
              <button 
                onClick={toggleBookmark}
                className={`flex-1 flex justify-center items-center gap-2 py-2 rounded-lg border font-medium text-sm transition-colors ${isBookmarked ? 'bg-primary/10 border-primary text-primary' : 'bg-transparent border-border text-foreground hover:bg-secondary'}`}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-primary' : ''}`} />
                {isBookmarked ? 'Saved' : 'Save'}
              </button>
              <button 
                onClick={toggleMarkForReview}
                className={`flex-1 flex justify-center items-center gap-2 py-2 rounded-lg border font-medium text-sm transition-colors ${isMarked ? 'bg-warning/10 border-warning text-warning' : 'bg-transparent border-border text-foreground hover:bg-secondary'}`}
              >
                <Flag className={`w-4 h-4 ${isMarked ? 'fill-warning' : ''}`} />
                {isMarked ? 'Reviewing' : 'Mark Review'}
              </button>
            </div>
          </div>

          {/* Guidance Section */}
          <div className="bg-surface border border-border rounded-xl overflow-hidden">
            <button 
              onClick={() => setShowTips(!showTips)}
              className="w-full flex items-center justify-between p-4 font-medium text-foreground hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-warning" />
                How to approach this
              </div>
              <ChevronRight className={`w-5 h-5 transition-transform ${showTips ? 'rotate-90' : ''}`} />
            </button>
            
            <AnimatePresence>
              {showTips && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 pt-0 border-t border-border">
                    {currentQuestion.tips && currentQuestion.tips.length > 0 && (
                      <ul className="list-disc list-inside space-y-2 mb-4 text-sm text-muted-foreground mt-4">
                        {currentQuestion.tips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    )}
                    {currentQuestion.sampleAnswer && (
                      <div className="bg-secondary/50 p-4 rounded-lg">
                        <p className="text-xs font-bold text-muted-foreground mb-1 uppercase tracking-wider">Sample Answer</p>
                        <p className="text-sm text-foreground italic">{currentQuestion.sampleAnswer}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Col: Answer Area */}
        <div className="lg:col-span-2 space-y-6">
          {currentQuestion.category === 'Behavioral' ? (
            <StarHelper questionId={currentQuestion.id} />
          ) : (
            <div className="bg-surface border border-border rounded-xl p-6 h-full flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-foreground">Your Answer</h3>
                <div className="text-sm text-muted-foreground">
                  {wordCount} words | {answer.length} chars
                </div>
              </div>
              <textarea 
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Draft your answer here..."
                className="flex-1 w-full min-h-[300px] p-4 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
              />
              <div className="mt-4 flex justify-end">
                 <button 
                  className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-lg text-sm font-medium transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save Draft
                </button>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex justify-between items-center mt-auto pt-6">
            <button 
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${currentIndex === 0 ? 'text-muted-foreground opacity-50 cursor-not-allowed' : 'text-foreground hover:bg-secondary'}`}
            >
              <ChevronLeft className="w-5 h-5" />
              Previous
            </button>
            <button 
              onClick={handleNext}
              disabled={currentIndex === filteredQuestions.length - 1}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-colors ${currentIndex === filteredQuestions.length - 1 ? 'bg-success text-success-foreground' : 'bg-primary text-primary-foreground hover:bg-primary-hover'}`}
            >
              {currentIndex === filteredQuestions.length - 1 ? 'Finish' : 'Next Question'}
              {currentIndex !== filteredQuestions.length - 1 && <ChevronRight className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-24 text-center">Loading practice session...</div>}>
      <PracticeContent />
    </Suspense>
  );
}
