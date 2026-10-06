"use client";

import React from 'react';
import { ResumeData } from '../../types';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface AppearanceFormProps {
  settings: ResumeData['settings'];
  onChange: (settings: ResumeData['settings']) => void;
}

export function AppearanceForm({ settings, onChange }: AppearanceFormProps) {
  
  const updateSetting = (updates: Partial<ResumeData['settings']>) => {
    onChange({ ...settings, ...updates });
  };

  const presetColors = [
    { id: 'CampusPro Green', value: '#16a34a' },
    { id: 'Corporate Navy', value: '#1e3a8a' },
    { id: 'Professional Blue', value: '#2563eb' },
    { id: 'Modern Purple', value: '#9333ea' },
    { id: 'Minimal Black', value: '#171717' },
    { id: 'Elegant Teal', value: '#0d9488' },
    { id: 'Burgundy', value: '#9f1239' },
    { id: 'Charcoal', value: '#334155' },
  ];

  const handlePresetSelect = (presetId: string, colorValue: string) => {
    updateSetting({ 
      resumeColor: presetId,
      accentColor: colorValue,
      customColor: '' // Clear custom color when picking a preset
    });
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    updateSetting({
      resumeColor: 'Custom',
      customColor: val,
      accentColor: val
    });
  };

  const currentPhotoPref = settings.photoPreference || 'without-photo';

  return (
    <div className="space-y-6 pt-4">
      
      <div className="space-y-3">
        <Label>Profile Photo</Label>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => updateSetting({ photoPreference: 'without-photo' })}
            className={`py-3 px-2 text-sm font-medium rounded-lg border transition-all ${
              currentPhotoPref === 'without-photo'
                ? 'bg-primary/10 border-primary text-primary shadow-sm' 
                : 'bg-background border-border text-muted-foreground hover:border-primary/50'
            }`}
          >
            Without Photo
          </button>
          <button
            onClick={() => updateSetting({ photoPreference: 'with-photo' })}
            className={`py-3 px-2 text-sm font-medium rounded-lg border transition-all ${
              currentPhotoPref === 'with-photo'
                ? 'bg-primary/10 border-primary text-primary shadow-sm' 
                : 'bg-background border-border text-muted-foreground hover:border-primary/50'
            }`}
          >
            With Photo
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <Label>Resume Color</Label>
        <p className="text-xs text-muted-foreground mb-2">Choose an accent color for your resume.</p>
        <div className="flex flex-wrap gap-3">
          {presetColors.map((color) => (
            <div key={color.id} className="flex flex-col items-center gap-1">
              <button
                onClick={() => handlePresetSelect(color.id, color.value)}
                className={`w-10 h-10 rounded-full shadow-sm ring-offset-background transition-all ${
                  settings.resumeColor === color.id ? 'ring-2 ring-primary ring-offset-2 scale-110' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: color.value }}
                title={color.id}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Custom Color</Label>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md overflow-hidden border border-border shrink-0">
            <Input 
              type="color" 
              value={settings.resumeColor === 'Custom' && settings.customColor ? settings.customColor : settings.accentColor}
              onChange={handleCustomColorChange}
              className="w-16 h-16 -ml-3 -mt-3 cursor-pointer"
            />
          </div>
          <span className="text-sm text-muted-foreground">Pick a custom accent color</span>
        </div>
      </div>

    <div className="space-y-3">
        <Label>Resume Language</Label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => updateSetting({ language: 'en' })}
            className={`py-2 px-2 text-sm rounded-lg border ${
              (settings.language || 'en') === 'en' ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-border'
            }`}
          >
            English
          </button>
          <button
            onClick={() => updateSetting({ language: 'hi' })}
            className={`py-2 px-2 text-sm rounded-lg border ${
              settings.language === 'hi' ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-border'
            }`}
          >
            हिन्दी
          </button>
          <button
            onClick={() => updateSetting({ language: 'bilingual' })}
            className={`py-2 px-2 text-sm rounded-lg border ${
              settings.language === 'bilingual' ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-border'
            }`}
          >
            English + हिन्दी
          </button>
        </div>
      </div>

    </div>
  );
}
