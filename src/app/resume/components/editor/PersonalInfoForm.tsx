"use client";

import React, { useRef } from 'react';
import { PersonalInfo } from '../../types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Image as ImageIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PersonalInfoFormProps {
  data: PersonalInfo;
  onChange: (data: PersonalInfo) => void;
}

export function PersonalInfoForm({ data, onChange }: PersonalInfoFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...data, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange({ ...data, photoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    onChange({ ...data, photoUrl: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4 pt-4">
      
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-6">
        <div className="relative w-24 h-24 rounded-full bg-secondary border border-border flex items-center justify-center overflow-hidden shrink-0 group">
          {data.photoUrl ? (
            <>
              <img src={data.photoUrl} alt="Profile" className="w-full h-full object-cover" />
              <button 
                onClick={removeImage}
                className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </>
          ) : (
            <ImageIcon className="w-8 h-8 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1">
          <Label className="mb-2 block">Profile Photo (Optional)</Label>
          <input 
            type="file" 
            ref={fileInputRef}
            accept="image/*" 
            onChange={handleImageUpload}
            className="hidden" 
          />
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              {data.photoUrl ? 'Replace Photo' : 'Upload Photo'}
            </Button>
            {data.photoUrl && (
              <Button variant="ghost" size="sm" onClick={removeImage} className="text-error">
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-2">Local preview only. Image is not uploaded to any server.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">Full Name <span className="text-error">*</span></Label>
          <Input id="fullName" name="fullName" value={data.fullName} onChange={handleChange} placeholder="e.g. John Doe" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="title">Professional Title</Label>
          <Input id="title" name="title" value={data.title} onChange={handleChange} placeholder="e.g. Software Engineer" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email <span className="text-error">*</span></Label>
          <Input id="email" type="email" name="email" value={data.email} onChange={handleChange} placeholder="e.g. john@example.com" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" value={data.phone} onChange={handleChange} placeholder="e.g. +1 234 567 890" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" name="location" value={data.location} onChange={handleChange} placeholder="e.g. New York, USA" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="linkedin">LinkedIn URL</Label>
          <Input id="linkedin" name="linkedin" value={data.linkedin} onChange={handleChange} placeholder="linkedin.com/in/johndoe" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="github">GitHub URL</Label>
          <Input id="github" name="github" value={data.github} onChange={handleChange} placeholder="github.com/johndoe" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="portfolio">Portfolio URL</Label>
          <Input id="portfolio" name="portfolio" value={data.portfolio} onChange={handleChange} placeholder="johndoe.com" />
        </div>
      </div>
    </div>
  );
}
