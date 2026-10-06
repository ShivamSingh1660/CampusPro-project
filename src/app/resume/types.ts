export interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startYear: string;
  endYear: string;
  score: string; // CGPA or Percentage
}

export interface Experience {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string;
  link: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link: string;
}

export interface Achievement {
  id: string;
  description: string;
}

export interface ExtraActivity {
  id: string;
  description: string;
}

export interface PersonalInfo {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  photoUrl: string; // Base64 data URL for local preview
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  education: Education[];
  skills: string[];
  projects: Project[];
  experience: Experience[];
  certifications: Certification[];
  achievements: Achievement[];
  extraActivities: ExtraActivity[];
  settings: {
    template: 'Classic' | 'Modern' | 'Minimal';
    font: 'sans' | 'serif' | 'mono';
    accentColor: string;
    photoPreference?: 'with-photo' | 'without-photo';
    resumeColor?: string;
    customColor?: string;
    language?: 'en' | 'hi' | 'bilingual';
  };
}

export const initialResumeData: ResumeData = {
  personalInfo: {
    fullName: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
    photoUrl: ''
  },
  summary: '',
  education: [],
  skills: [],
  projects: [],
  experience: [],
  certifications: [],
  achievements: [],
  extraActivities: [],
  settings: {
    template: 'Modern',
    font: 'sans',
    accentColor: '#16a34a',
    photoPreference: 'without-photo',
    resumeColor: 'CampusPro Green',
    language: 'en'
  }
};
