"use client";

import React from 'react';
import { ResumeData } from '../../types';
import { Label } from '@/components/ui/label';

interface SettingsFormProps {
  settings: ResumeData['settings'];
  onChange: (settings: ResumeData['settings']) => void;
}

export function SettingsForm({ settings, onChange }: SettingsFormProps) {
  
  const updateSetting = (key: keyof ResumeData['settings'], value: string) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className="space-y-6 pt-4">
      
      <div className="space-y-3">
        <Label>Template Layout</Label>
        <div className="grid grid-cols-3 gap-3">
          {['Classic', 'Modern', 'Minimal'].map((tpl) => (
            <button
              key={tpl}
              onClick={() => updateSetting('template', tpl)}
              className={`py-3 px-2 text-sm font-medium rounded-lg border transition-all ${
                settings.template === tpl 
                  ? 'bg-primary/10 border-primary text-primary shadow-sm' 
                  : 'bg-background border-border text-muted-foreground hover:border-primary/50'
              }`}
            >
              {tpl}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Typography (Font Family)</Label>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => updateSetting('font', 'sans')}
            className={`py-2 px-2 text-sm rounded-lg border font-sans ${
              settings.font === 'sans' ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-border'
            }`}
          >
            Sans-Serif
          </button>
          <button
            onClick={() => updateSetting('font', 'serif')}
            className={`py-2 px-2 text-sm rounded-lg border font-serif ${
              settings.font === 'serif' ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-border'
            }`}
          >
            Serif
          </button>
          <button
            onClick={() => updateSetting('font', 'mono')}
            className={`py-2 px-2 text-sm rounded-lg border font-mono ${
              settings.font === 'mono' ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-border'
            }`}
          >
            Monospace
          </button>
        </div>
      </div>
    </div>
  );
}
