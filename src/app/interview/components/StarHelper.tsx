"use client";

import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface StarHelperProps {
  questionId: string;
}

export function StarHelper({ questionId }: StarHelperProps) {
  return <StarHelperWorkspace key={questionId} questionId={questionId} />;
}

function StarHelperWorkspace({ questionId }: StarHelperProps) {
  const [situation, setSituation] = useState('');
  const [task, setTask] = useState('');
  const [action, setAction] = useState('');
  const [result, setResult] = useState('');

  // Load from local storage asynchronously to avoid synchronous setState in effect and SSR mismatch
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active || typeof window === 'undefined') return;
      const saved = localStorage.getItem(`star-draft-${questionId}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as Partial<
            Record<'situation' | 'task' | 'action' | 'result', string>
          >;
          setSituation(parsed.situation || '');
          setTask(parsed.task || '');
          setAction(parsed.action || '');
          setResult(parsed.result || '');
        } catch (e) {
          console.error('Failed to parse saved STAR draft', e);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [questionId]);

  const handleSave = () => {
    const draft = { situation, task, action, result };
    localStorage.setItem(`star-draft-${questionId}`, JSON.stringify(draft));
    toast.success('Draft saved locally');
  };

  const sectionsFilled = [situation, task, action, result].filter(text => text.trim().length > 10).length;
  const progressPercentage = (sectionsFilled / 4) * 100;

  return (
    <div className="bg-surface border border-border rounded-xl p-5 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-lg font-bold text-foreground">STAR Framework</h4>
          <p className="text-sm text-muted-foreground">Structure your behavioral answer.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Completeness:</span>
            <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-3 py-1.5 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-lg text-sm font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Draft
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div className="space-y-2">
          <label className="flex items-center justify-between font-medium text-foreground">
            <span><span className="text-primary font-bold mr-1">S</span>ituation</span>
            {situation.trim().length > 10 && <CheckCircle2 className="w-4 h-4 text-success" />}
          </label>
          <textarea 
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            placeholder="Set the scene and give the necessary details of your example."
            className="w-full min-h-[100px] p-3 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center justify-between font-medium text-foreground">
            <span><span className="text-primary font-bold mr-1">T</span>ask</span>
            {task.trim().length > 10 && <CheckCircle2 className="w-4 h-4 text-success" />}
          </label>
          <textarea 
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Describe what your responsibility was in that situation."
            className="w-full min-h-[100px] p-3 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center justify-between font-medium text-foreground">
            <span><span className="text-primary font-bold mr-1">A</span>ction</span>
            {action.trim().length > 10 && <CheckCircle2 className="w-4 h-4 text-success" />}
          </label>
          <textarea 
            value={action}
            onChange={(e) => setAction(e.target.value)}
            placeholder="Explain exactly what steps you took to address it."
            className="w-full min-h-[100px] p-3 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center justify-between font-medium text-foreground">
            <span><span className="text-primary font-bold mr-1">R</span>esult</span>
            {result.trim().length > 10 && <CheckCircle2 className="w-4 h-4 text-success" />}
          </label>
          <textarea 
            value={result}
            onChange={(e) => setResult(e.target.value)}
            placeholder="Share what outcomes your actions achieved."
            className="w-full min-h-[100px] p-3 rounded-lg bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none text-sm"
          />
        </div>
      </div>
    </div>
  );
}
