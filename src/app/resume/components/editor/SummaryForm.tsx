"use client";

import React from 'react';
import { Label } from '@/components/ui/label';

interface SummaryFormProps {
  value: string;
  onChange: (value: string) => void;
}

export function SummaryForm({ value, onChange }: SummaryFormProps) {
  return (
    <div className="space-y-4 pt-4">
      <div className="space-y-1.5">
        <Label htmlFor="summary">Professional Summary</Label>
        <textarea 
          id="summary"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="A brief summary of your professional background, skills, and goals..."
          className="w-full min-h-[150px] p-3 rounded-md bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-y text-sm"
        />
        <p className="text-xs text-muted-foreground text-right">{value.length} characters</p>
      </div>
    </div>
  );
}
