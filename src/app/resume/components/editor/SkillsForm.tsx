"use client";

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { X, Plus } from 'lucide-react';

interface SkillsFormProps {
  skills: string[];
  onChange: (skills: string[]) => void;
}

export function SkillsForm({ skills, onChange }: SkillsFormProps) {
  const [newSkill, setNewSkill] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      onChange([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    onChange(skills.filter(s => s !== skillToRemove));
  };

  return (
    <div className="space-y-4 pt-4">
      <form onSubmit={handleAdd} className="flex gap-2">
        <div className="flex-1">
          <Label htmlFor="skillInput" className="sr-only">Add Skill</Label>
          <Input 
            id="skillInput" 
            placeholder="e.g. React, Python, UI Design" 
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          <Plus className="w-4 h-4 mr-1" /> Add
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <div key={skill} className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary text-secondary-foreground rounded-full text-sm font-medium border border-border">
            {skill}
            <button 
              onClick={() => removeSkill(skill)}
              className="text-muted-foreground hover:text-foreground focus:outline-none"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {skills.length === 0 && (
          <p className="text-sm text-muted-foreground italic">No skills added yet.</p>
        )}
      </div>
    </div>
  );
}
