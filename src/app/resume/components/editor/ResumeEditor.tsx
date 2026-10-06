"use client";

import React, { useState } from 'react';
import { ResumeData } from '../../types';
import { 
  User, Briefcase, GraduationCap, Code, 
  Settings, Award, CheckCircle, FileText, ChevronDown, ChevronRight, Palette
} from 'lucide-react';

import { AppearanceForm } from './AppearanceForm';
import { PersonalInfoForm } from './PersonalInfoForm';
import { SummaryForm } from './SummaryForm';
import { ArrayForm } from './ArrayForm';
import { SettingsForm } from './SettingsForm';
import { SkillsForm } from './SkillsForm';
import { ResumeQuality } from './ResumeQuality';

interface ResumeEditorProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
}

function AccordionSection({ 
  title, 
  icon, 
  isOpen, 
  onToggle, 
  children 
}: { 
  title: string; 
  icon: React.ReactNode; 
  isOpen: boolean; 
  onToggle: () => void; 
  children: React.ReactNode; 
}) {
  return (
    <div className="border-b border-border">
      <button 
        className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-primary/10 text-primary rounded-md">
            {icon}
          </div>
          <span className="font-semibold text-foreground">{title}</span>
        </div>
        {isOpen ? <ChevronDown className="w-5 h-5 text-muted-foreground" /> : <ChevronRight className="w-5 h-5 text-muted-foreground" />}
      </button>
      {isOpen && (
        <div className="p-4 pt-0 bg-background/50">
          {children}
        </div>
      )}
    </div>
  );
}

export function ResumeEditor({ data, onChange }: ResumeEditorProps) {
  const [openSection, setOpenSection] = useState<string>('appearance');

  const toggleSection = (id: string) => {
    setOpenSection(openSection === id ? '' : id);
  };

  const updateField = (field: keyof ResumeData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="pb-16 p-4">
      <ResumeQuality data={data} />
      
      <div className="border border-border rounded-xl overflow-hidden bg-surface">
        <AccordionSection 
          title="Resume Appearance" 
          icon={<Palette className="w-4 h-4" />} 
          isOpen={openSection === 'appearance'} 
          onToggle={() => toggleSection('appearance')}
        >
        <AppearanceForm settings={data.settings} onChange={(v) => updateField('settings', v)} />
      </AccordionSection>

      <AccordionSection 
        title="Personal Information" 
        icon={<User className="w-4 h-4" />} 
        isOpen={openSection === 'personal'} 
        onToggle={() => toggleSection('personal')}
      >
        <PersonalInfoForm data={data.personalInfo} onChange={(v) => updateField('personalInfo', v)} />
      </AccordionSection>

      <AccordionSection 
        title="Professional Summary" 
        icon={<FileText className="w-4 h-4" />} 
        isOpen={openSection === 'summary'} 
        onToggle={() => toggleSection('summary')}
      >
        <SummaryForm value={data.summary} onChange={(v) => updateField('summary', v)} />
      </AccordionSection>

      <AccordionSection 
        title="Experience" 
        icon={<Briefcase className="w-4 h-4" />} 
        isOpen={openSection === 'experience'} 
        onToggle={() => toggleSection('experience')}
      >
        <ArrayForm 
          type="experience"
          items={data.experience} 
          onChange={(v) => updateField('experience', v)} 
        />
      </AccordionSection>

      <AccordionSection 
        title="Education" 
        icon={<GraduationCap className="w-4 h-4" />} 
        isOpen={openSection === 'education'} 
        onToggle={() => toggleSection('education')}
      >
        <ArrayForm 
          type="education"
          items={data.education} 
          onChange={(v) => updateField('education', v)} 
        />
      </AccordionSection>

      <AccordionSection 
        title="Projects" 
        icon={<Code className="w-4 h-4" />} 
        isOpen={openSection === 'projects'} 
        onToggle={() => toggleSection('projects')}
      >
        <ArrayForm 
          type="projects"
          items={data.projects} 
          onChange={(v) => updateField('projects', v)} 
        />
      </AccordionSection>

      <AccordionSection 
        title="Skills" 
        icon={<CheckCircle className="w-4 h-4" />} 
        isOpen={openSection === 'skills'} 
        onToggle={() => toggleSection('skills')}
      >
        <SkillsForm skills={data.skills} onChange={(v) => updateField('skills', v)} />
      </AccordionSection>

      <AccordionSection 
        title="Certifications & Awards" 
        icon={<Award className="w-4 h-4" />} 
        isOpen={openSection === 'certifications'} 
        onToggle={() => toggleSection('certifications')}
      >
        <ArrayForm 
          type="certifications"
          items={data.certifications} 
          onChange={(v) => updateField('certifications', v)} 
        />
        <div className="mt-8 pt-4 border-t border-border">
          <h4 className="font-semibold mb-4 text-sm text-muted-foreground uppercase">Achievements</h4>
          <ArrayForm 
            type="achievements"
            items={data.achievements} 
            onChange={(v) => updateField('achievements', v)} 
          />
        </div>
      </AccordionSection>

      <AccordionSection 
        title="Resume Settings" 
        icon={<Settings className="w-4 h-4" />} 
        isOpen={openSection === 'settings'} 
        onToggle={() => toggleSection('settings')}
      >
        <SettingsForm settings={data.settings} onChange={(v) => updateField('settings', v)} />
      </AccordionSection>
      </div>
      {/* Extra mobile spacing */}
      <div className="h-12 lg:hidden"></div>
    </div>
  );
}
