"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { BulletEditor } from './BulletEditor';

interface ArrayFormProps {
  type: 'experience' | 'education' | 'projects' | 'certifications' | 'achievements';
  items: any[];
  onChange: (items: any[]) => void;
}

export function ArrayForm({ type, items, onChange }: ArrayFormProps) {
  const addItem = () => {
    const newItem = { id: Date.now().toString() };
    if (type === 'experience') {
      Object.assign(newItem, { jobTitle: '', company: '', location: '', startDate: '', endDate: '', description: '' });
    } else if (type === 'education') {
      Object.assign(newItem, { degree: '', institution: '', location: '', startYear: '', endYear: '', score: '' });
    } else if (type === 'projects') {
      Object.assign(newItem, { name: '', description: '', technologies: '', link: '' });
    } else if (type === 'certifications') {
      Object.assign(newItem, { name: '', issuer: '', date: '', link: '' });
    } else if (type === 'achievements') {
      Object.assign(newItem, { description: '' });
    }
    onChange([...items, newItem]);
  };

  const removeItem = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: string, value: string) => {
    onChange(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newItems = [...items];
    const temp = newItems[index];
    newItems[index] = newItems[index - 1];
    newItems[index - 1] = temp;
    onChange(newItems);
  };

  const moveDown = (index: number) => {
    if (index === items.length - 1) return;
    const newItems = [...items];
    const temp = newItems[index];
    newItems[index] = newItems[index + 1];
    newItems[index + 1] = temp;
    onChange(newItems);
  };

  const renderFields = (item: any, index: number) => {
    if (type === 'experience') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Job Title</Label><Input value={item.jobTitle || ''} onChange={(e) => updateItem(item.id, 'jobTitle', e.target.value)} /></div>
          <div className="space-y-1"><Label>Company</Label><Input value={item.company || ''} onChange={(e) => updateItem(item.id, 'company', e.target.value)} /></div>
          <div className="space-y-1"><Label>Location</Label><Input value={item.location || ''} onChange={(e) => updateItem(item.id, 'location', e.target.value)} /></div>
          <div className="space-y-1 grid grid-cols-2 gap-2">
            <div><Label>Start Date</Label><Input placeholder="MM/YYYY" value={item.startDate || ''} onChange={(e) => updateItem(item.id, 'startDate', e.target.value)} /></div>
            <div><Label>End Date</Label><Input placeholder="Present" value={item.endDate || ''} onChange={(e) => updateItem(item.id, 'endDate', e.target.value)} /></div>
          </div>
          <div className="space-y-1 sm:col-span-2">
            <Label>Description</Label>
            <BulletEditor value={item.description || ''} onChange={(v) => updateItem(item.id, 'description', v)} placeholder="Describe your responsibilities and achievements..." />
          </div>
        </div>
      );
    }
    if (type === 'education') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Degree / Major</Label><Input value={item.degree || ''} onChange={(e) => updateItem(item.id, 'degree', e.target.value)} /></div>
          <div className="space-y-1"><Label>Institution</Label><Input value={item.institution || ''} onChange={(e) => updateItem(item.id, 'institution', e.target.value)} /></div>
          <div className="space-y-1"><Label>Location</Label><Input value={item.location || ''} onChange={(e) => updateItem(item.id, 'location', e.target.value)} /></div>
          <div className="space-y-1"><Label>CGPA / Score</Label><Input value={item.score || ''} onChange={(e) => updateItem(item.id, 'score', e.target.value)} /></div>
          <div className="space-y-1 grid grid-cols-2 gap-2 sm:col-span-2">
            <div><Label>Start Year</Label><Input value={item.startYear || ''} onChange={(e) => updateItem(item.id, 'startYear', e.target.value)} /></div>
            <div><Label>End Year (or Expected)</Label><Input value={item.endYear || ''} onChange={(e) => updateItem(item.id, 'endYear', e.target.value)} /></div>
          </div>
        </div>
      );
    }
    if (type === 'projects') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Project Name</Label><Input value={item.name || ''} onChange={(e) => updateItem(item.id, 'name', e.target.value)} /></div>
          <div className="space-y-1"><Label>Project Link (URL)</Label><Input value={item.link || ''} onChange={(e) => updateItem(item.id, 'link', e.target.value)} /></div>
          <div className="space-y-1 sm:col-span-2"><Label>Technologies Used</Label><Input placeholder="React, Node, etc." value={item.technologies || ''} onChange={(e) => updateItem(item.id, 'technologies', e.target.value)} /></div>
          <div className="space-y-1 sm:col-span-2">
            <Label>Description</Label>
            <BulletEditor value={item.description || ''} onChange={(v) => updateItem(item.id, 'description', v)} placeholder="Describe the project and your role..." />
          </div>
        </div>
      );
    }
    if (type === 'certifications') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Certificate Name</Label><Input value={item.name || ''} onChange={(e) => updateItem(item.id, 'name', e.target.value)} /></div>
          <div className="space-y-1"><Label>Issuing Organization</Label><Input value={item.issuer || ''} onChange={(e) => updateItem(item.id, 'issuer', e.target.value)} /></div>
          <div className="space-y-1"><Label>Date</Label><Input value={item.date || ''} onChange={(e) => updateItem(item.id, 'date', e.target.value)} /></div>
          <div className="space-y-1"><Label>Link</Label><Input value={item.link || ''} onChange={(e) => updateItem(item.id, 'link', e.target.value)} /></div>
        </div>
      );
    }
    if (type === 'achievements') {
      return (
        <div className="space-y-1">
          <Label>Achievement Description</Label>
          <textarea value={item.description || ''} onChange={(e) => updateItem(item.id, 'description', e.target.value)} className="w-full min-h-[60px] p-3 rounded-md bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-y text-sm" />
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 pt-4">
      {items.map((item, index) => (
        <div key={item.id} className="p-4 bg-secondary/30 border border-border rounded-lg relative group">
          <div className="absolute top-2 right-2 flex flex-col sm:flex-row gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button onClick={() => moveUp(index)} disabled={index === 0} className="p-1.5 bg-background border border-border rounded-md hover:bg-secondary disabled:opacity-50"><ChevronUp className="w-4 h-4" /></button>
            <button onClick={() => moveDown(index)} disabled={index === items.length - 1} className="p-1.5 bg-background border border-border rounded-md hover:bg-secondary disabled:opacity-50"><ChevronDown className="w-4 h-4" /></button>
            <button onClick={() => removeItem(item.id)} className="p-1.5 bg-error/10 text-error border border-error/20 rounded-md hover:bg-error/20"><Trash2 className="w-4 h-4" /></button>
          </div>
          {renderFields(item, index)}
        </div>
      ))}
      <Button variant="outline" className="w-full border-dashed" onClick={addItem}>
        <Plus className="w-4 h-4 mr-2" /> Add {type.charAt(0).toUpperCase() + type.slice(1)} Entry
      </Button>
    </div>
  );
}
