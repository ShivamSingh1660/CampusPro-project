"use client";

import React, { useState, useEffect } from 'react';
import { initialResumeData, ResumeData } from '../types';
import { sampleResumeData } from '../data/sample';
import { ResumePreview } from './preview/ResumePreview';
import { ResumeEditor } from './editor/ResumeEditor';
import { toast } from 'sonner';
import { Printer, RefreshCcw, FileText, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { profileService } from '@/features/profile/services/profileService';
import { mergeProfileIntoResume } from '@/features/profile/services/resumeProfileBridge';

export function ResumeBuilder() {
  const [data, setData] = useState<ResumeData>(initialResumeData);
  const [saveStatus, setSaveStatus] = useState<'Saved' | 'Saving...' | 'Unsaved changes'>('Saved');
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('resume-data');
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse resume data', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Autosave
  useEffect(() => {
    if (!isLoaded) return;
    setSaveStatus('Saving...');
    const timer = setTimeout(() => {
      localStorage.setItem('resume-data', JSON.stringify(data));
      setSaveStatus('Saved');
    }, 1000);
    return () => clearTimeout(timer);
  }, [data, isLoaded]);

  const loadSample = () => {
    setData(sampleResumeData);
    toast.success('Loaded sample resume data');
  };

  const syncFromProfile = async () => {
    try {
      const profile = await profileService.getProfile();
      const { nextResume, addedSkillsCount, addedEducation } = mergeProfileIntoResume(data, profile);
      setData(nextResume);
      const extras: string[] = [];
      if (addedSkillsCount > 0) extras.push(`${addedSkillsCount} skill(s) added`);
      if (addedEducation) extras.push('education added');
      toast.success('Synced contact & skills from Profile', {
        description: extras.length > 0
          ? `Existing resume sections preserved (${extras.join(', ')}).`
          : 'Existing resume sections and edits were preserved.',
      });
    } catch {
      toast.error('Could not load Profile data for sync.');
    }
  };

  const resetResume = () => {
    if (window.confirm('Are you sure you want to reset your resume? This will clear all data in the builder.')) {
      setData(initialResumeData);
      localStorage.removeItem('resume-data');
      toast.success('Resume reset successfully');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isLoaded) return null; // Avoid hydration mismatch

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden print:block print:h-auto print:overflow-visible bg-secondary/30">
      
      {/* TOOLBAR (Hidden when printing) */}
      <div className="flex items-center justify-between p-4 bg-surface border-b border-border print:hidden shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Resume Builder
          </h1>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
            saveStatus === 'Saved' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
          }`}>
            {saveStatus}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Mobile Tab Switcher */}
          <div className="flex lg:hidden bg-secondary rounded-lg p-1 mr-2">
            <button 
              onClick={() => setActiveTab('edit')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${activeTab === 'edit' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground'}`}
            >
              Edit
            </button>
            <button 
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${activeTab === 'preview' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground'}`}
            >
              Preview
            </button>
          </div>

          <Button variant="outline" size="sm" onClick={syncFromProfile} title="Sync contact & skills from Profile">
            <UserCheck className="w-4 h-4 sm:mr-2 text-primary" />
            <span className="hidden sm:inline">Sync Profile</span>
          </Button>
          <Button variant="outline" size="sm" onClick={loadSample} className="hidden sm:flex">
            Load Sample
          </Button>
          <Button variant="ghost" size="sm" onClick={resetResume} className="text-error hover:text-error hover:bg-error/10 hidden sm:flex">
            <RefreshCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Download PDF</span>
            <span className="inline sm:hidden">PDF</span>
          </Button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden print:block print:overflow-visible">
        
        {/* LEFT SIDE: EDITOR */}
        <div className={`w-full lg:w-[45%] border-r border-border bg-surface overflow-y-auto print:hidden ${activeTab === 'edit' ? 'block' : 'hidden lg:block'}`}>
          <ResumeEditor data={data} onChange={setData} />
        </div>

        {/* RIGHT SIDE: PREVIEW */}
        <div className={`w-full lg:w-[55%] bg-muted/30 overflow-y-auto flex justify-center p-4 lg:p-8 print:p-0 print:bg-white print:block print:overflow-visible ${activeTab === 'preview' ? 'block' : 'hidden lg:flex'}`}>
          <div className="print:w-full print:h-auto print:block">
            <ResumePreview data={data} />
          </div>
        </div>

      </div>
    </div>
  );
}
