"use client";

import React from 'react';
import { CheckCircle2, ChevronRight, Play } from 'lucide-react';
import Link from 'next/link';

interface CategoryCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  questionCount: number;
  href: string;
}

export function CategoryCard({ title, description, icon, progress, questionCount, href }: CategoryCardProps) {
  return (
    <div className="glass rounded-xl p-6 flex flex-col hover:border-primary/50 transition-colors group">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-primary/10 text-primary rounded-lg">
          {icon}
        </div>
        <div className="text-sm text-muted-foreground font-medium bg-muted px-2 py-1 rounded-md">
          {questionCount} Qs
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6 flex-1">
        {description}
      </p>

      <div className="space-y-2 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-foreground font-medium">Progress</span>
          <span className="text-primary font-bold">{progress}%</span>
        </div>
        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Link 
        href={href}
        className="flex items-center justify-center w-full py-2.5 px-4 bg-primary text-primary-foreground hover:bg-primary-hover rounded-lg font-medium transition-colors gap-2"
      >
        <Play className="w-4 h-4 fill-current" />
        Continue Practice
      </Link>
    </div>
  );
}
