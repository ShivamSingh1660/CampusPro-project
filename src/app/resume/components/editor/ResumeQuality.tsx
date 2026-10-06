import React from 'react';
import { ResumeData } from '../../types';
import { CheckCircle2, Circle, AlertTriangle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface ResumeQualityProps {
  data: ResumeData;
}

export function ResumeQuality({ data }: ResumeQualityProps) {
  // 1. Basic Completeness checks
  const completenessChecks = [
    { label: 'Personal Information', passed: !!(data.personalInfo.fullName && data.personalInfo.email && data.personalInfo.phone) },
    { label: 'Professional Summary', passed: !!data.summary && data.summary.length > 20 },
    { label: 'Experience', passed: data.experience.length > 0 },
    { label: 'Education', passed: data.education.length > 0 },
    { label: 'Skills', passed: data.skills.length > 2 },
    { label: 'Projects', passed: data.projects.length > 0 },
  ];

  const completenessScore = Math.round(
    (completenessChecks.filter(c => c.passed).length / completenessChecks.length) * 100
  );

  // 2. ATS/Quality checks
  const qualityChecks = [
    { label: 'Contact links present (LinkedIn/GitHub/Portfolio)', passed: !!(data.personalInfo.linkedin || data.personalInfo.github || data.personalInfo.portfolio), warning: 'Add a LinkedIn or GitHub link to strengthen your profile.' },
    { label: 'Action-oriented descriptions', passed: data.experience.some(e => e.description && e.description.length > 50) || data.projects.some(p => p.description && p.description.length > 50), warning: 'Consider adding detailed, measurable results to your project/experience descriptions.' },
    { label: 'No empty summary', passed: !!data.summary, warning: 'Your professional summary is currently empty.' },
  ];

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden mb-6">
      <div className="p-4 border-b border-border bg-secondary/20">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-bold text-sm">Resume Completeness</h3>
          <span className="font-bold text-primary">{completenessScore}%</span>
        </div>
        <Progress value={completenessScore} className="h-2" />
      </div>

      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <h4 className="font-semibold text-xs text-muted-foreground uppercase mb-3 tracking-wider">Completeness Checklist</h4>
          <ul className="space-y-2">
            {completenessChecks.map((check, i) => (
              <li key={i} className="flex items-center gap-2 text-sm">
                {check.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-success" />
                ) : (
                  <Circle className="w-4 h-4 text-muted-foreground opacity-50" />
                )}
                <span className={check.passed ? 'text-foreground' : 'text-muted-foreground'}>{check.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-xs text-muted-foreground uppercase mb-3 tracking-wider">Resume Quality Checklist</h4>
          <ul className="space-y-3">
            {qualityChecks.map((check, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                {check.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                )}
                <div>
                  <span className={check.passed ? 'text-foreground' : 'text-foreground font-medium'}>{check.label}</span>
                  {!check.passed && check.warning && (
                    <p className="text-xs text-muted-foreground mt-1">{check.warning}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
