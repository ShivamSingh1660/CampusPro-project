import React from 'react';
import { ResumeData } from '../../types';
import { Mail, Phone, MapPin, Globe, User } from 'lucide-react';

interface ResumePreviewProps {
  data: ResumeData;
}

export function ResumePreview({ data }: ResumePreviewProps) {
  const { 
    personalInfo, summary, education, experience, 
    projects, skills, certifications, achievements, settings 
  } = data;

  const lang = settings.language || 'en';

  const getSectionTitle = (key: 'Summary' | 'Experience' | 'Education' | 'Projects' | 'Skills' | 'Certifications & Awards' | 'Certifications' | 'Awards') => {
    const translations: Record<string, string> = {
      'Summary': 'सारांश',
      'Experience': 'अनुभव',
      'Education': 'शिक्षा',
      'Projects': 'परियोजनाएँ',
      'Skills': 'कौशल',
      'Certifications & Awards': 'प्रमाणपत्र और पुरस्कार',
      'Certifications': 'प्रमाणपत्र',
      'Awards': 'पुरस्कार'
    };
    
    if (lang === 'hi') return translations[key] || key;
    if (lang === 'bilingual') return `${key} / ${translations[key] || key}`;
    return key;
  };

  const fontClass = 
    settings.font === 'serif' ? 'font-serif' : 
    settings.font === 'mono' ? 'font-mono' : 'font-sans';

  // Helper to render contact info icon + text
  const ContactItem = ({ icon: Icon, text }: { icon: any, text: string }) => {
    if (!text) return null;
    return (
      <div className="flex items-center gap-1.5 text-xs text-slate-600">
        <Icon className="w-3.5 h-3.5" style={{ color: settings.accentColor }} />
        <span>{text}</span>
      </div>
    );
  };

  const RenderDescription = ({ text }: { text: string }) => {
    if (!text) return null;
    const bullets = text.split('\n').filter(t => t.trim().length > 0);
    if (bullets.length === 1) {
      return <p className="text-sm text-slate-700 leading-relaxed">{bullets[0]}</p>;
    }
    return (
      <ul className="list-disc list-inside text-sm text-slate-700 leading-relaxed space-y-1 mt-1">
        {bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}
      </ul>
    );
  };

  // ---------------------------------------------------------
  // TEMPLATE: CLASSIC (Chronological, serif friendly, traditional)
  // ---------------------------------------------------------
  const renderClassic = () => (
    <div className={`text-slate-900 ${fontClass}`}>
      <header className="mb-6 border-b-2 pb-4" style={{ borderColor: settings.accentColor }}>
        <div className={`flex ${settings.photoPreference === 'with-photo' ? 'justify-between items-center text-left' : 'flex-col items-center text-center'} gap-6`}>
          {settings.photoPreference === 'with-photo' && (
            <div className="w-24 h-24 shrink-0 overflow-hidden border-2 bg-slate-50 flex items-center justify-center text-slate-300" style={{ borderColor: settings.accentColor }}>
              {personalInfo.photoUrl ? (
                <img src={personalInfo.photoUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10" />
              )}
            </div>
          )}
          <div className={`flex-1 ${settings.photoPreference === 'with-photo' ? '' : 'flex flex-col items-center'}`}>
            <h1 className="text-3xl font-bold uppercase tracking-wider mb-1" style={{ color: settings.accentColor }}>
              {personalInfo.fullName || 'Your Name'}
            </h1>
            {personalInfo.title && <p className="text-lg font-medium text-slate-700 mb-2">{personalInfo.title}</p>}
            <div className={`flex flex-wrap gap-x-4 gap-y-1 ${settings.photoPreference === 'with-photo' ? 'justify-start' : 'justify-center'}`}>
              <ContactItem icon={Mail} text={personalInfo.email} />
              <ContactItem icon={Phone} text={personalInfo.phone} />
              <ContactItem icon={MapPin} text={personalInfo.location} />
              <ContactItem icon={Globe} text={personalInfo.linkedin} />
              <ContactItem icon={Globe} text={personalInfo.github} />
              <ContactItem icon={Globe} text={personalInfo.portfolio} />
            </div>
          </div>
        </div>
      </header>

      {summary && (
        <section className="mb-5">
          <p className="text-sm text-slate-700 leading-relaxed">{summary}</p>
        </section>
      )}

      {experience.length > 0 && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase mb-3 border-b border-slate-300 pb-1" style={{ color: settings.accentColor }}>{getSectionTitle('Experience')}</h2>
          <div className="space-y-4">
            {experience.map(exp => (
              <div key={exp.id} className="break-inside-avoid">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-slate-800">{exp.jobTitle} <span className="font-normal text-slate-600">| {exp.company}</span></h3>
                  <span className="text-xs text-slate-500 font-medium whitespace-nowrap ml-2">
                    {exp.startDate} {exp.endDate ? `- ${exp.endDate}` : ''}
                  </span>
                </div>
                {exp.location && <p className="text-xs text-slate-500 mb-1">{exp.location}</p>}
                <RenderDescription text={exp.description} />
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase mb-3 border-b border-slate-300 pb-1" style={{ color: settings.accentColor }}>{getSectionTitle('Education')}</h2>
          <div className="space-y-3">
            {education.map(edu => (
              <div key={edu.id} className="flex justify-between items-start break-inside-avoid">
                <div>
                  <h3 className="font-bold text-slate-800">{edu.degree}</h3>
                  <p className="text-sm text-slate-700">{edu.institution}{edu.location ? `, ${edu.location}` : ''}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 font-medium whitespace-nowrap">{edu.startYear} - {edu.endYear}</p>
                  {edu.score && <p className="text-xs text-slate-600 font-medium">{edu.score}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase mb-3 border-b border-slate-300 pb-1" style={{ color: settings.accentColor }}>{getSectionTitle('Projects')}</h2>
          <div className="space-y-4">
            {projects.map(proj => (
              <div key={proj.id} className="break-inside-avoid">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-slate-800">
                    {proj.name} {proj.link && <span className="text-xs font-normal text-blue-600 ml-2">({proj.link})</span>}
                  </h3>
                </div>
                {proj.technologies && <p className="text-xs font-medium text-slate-600 mb-1">Tech: {proj.technologies}</p>}
                <RenderDescription text={proj.description} />
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase mb-3 border-b border-slate-300 pb-1" style={{ color: settings.accentColor }}>{getSectionTitle('Skills')}</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{skills.join(' • ')}</p>
        </section>
      )}

      {(certifications.length > 0 || achievements.length > 0) && (
        <section className="mb-5">
          <h2 className="text-lg font-bold uppercase mb-3 border-b border-slate-300 pb-1" style={{ color: settings.accentColor }}>{getSectionTitle('Certifications & Awards')}</h2>
          <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
            {certifications.map(cert => (
              <li key={cert.id}>{cert.name} - {cert.issuer} ({cert.date})</li>
            ))}
            {achievements.map(ach => (
              <li key={ach.id}>{ach.description}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );

  // ---------------------------------------------------------
  // TEMPLATE: MODERN (Two-column approach for header, bold)
  // ---------------------------------------------------------
  const renderModern = () => (
    <div className={`text-slate-900 ${fontClass}`}>
      <div className="flex items-center gap-6 mb-8">
        {settings.photoPreference === 'with-photo' && (
          <div className="w-24 h-24 rounded-full overflow-hidden shrink-0 border-4 bg-slate-100 flex items-center justify-center text-slate-300" style={{ borderColor: settings.accentColor }}>
            {personalInfo.photoUrl ? (
              <img src={personalInfo.photoUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10" />
            )}
          </div>
        )}
        <div className="flex-1">
          <h1 className="text-4xl font-extrabold tracking-tight mb-1 text-slate-900">
            {personalInfo.fullName || 'Your Name'}
          </h1>
          {personalInfo.title && <p className="text-xl font-medium mb-3" style={{ color: settings.accentColor }}>{personalInfo.title}</p>}
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <ContactItem icon={Mail} text={personalInfo.email} />
            <ContactItem icon={Phone} text={personalInfo.phone} />
            <ContactItem icon={MapPin} text={personalInfo.location} />
            <ContactItem icon={Globe} text={personalInfo.linkedin} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2 space-y-6">
          {summary && (
            <section>
              <h2 className="text-xl font-bold mb-2 text-slate-900 flex items-center gap-2">
                {getSectionTitle('Summary')}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">{summary}</p>
            </section>
          )}

          {experience.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-3 text-slate-900">{getSectionTitle('Experience')}</h2>
              <div className="space-y-4">
                {experience.map(exp => (
                  <div key={exp.id} className="relative pl-4 border-l-2 break-inside-avoid" style={{ borderColor: settings.accentColor }}>
                    <div className="absolute w-2 h-2 rounded-full -left-[5px] top-1.5" style={{ backgroundColor: settings.accentColor }}></div>
                    <h3 className="font-bold text-slate-800">{exp.jobTitle}</h3>
                    <p className="text-sm text-slate-600 font-medium mb-1">{exp.company} | {exp.startDate} - {exp.endDate}</p>
                    <RenderDescription text={exp.description} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-3 text-slate-900">{getSectionTitle('Projects')}</h2>
              <div className="space-y-4">
                {projects.map(proj => (
                  <div key={proj.id} className="bg-slate-50 p-3 rounded-lg border border-slate-100 break-inside-avoid">
                    <h3 className="font-bold text-slate-800">{proj.name}</h3>
                    <p className="text-xs text-slate-500 mb-2">{proj.technologies}</p>
                    <RenderDescription text={proj.description} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="col-span-1 space-y-6">
          {skills.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-3 text-slate-900">{getSectionTitle('Skills')}</h2>
              <div className="flex flex-wrap gap-2">
                {skills.map(skill => (
                  <span key={skill} className="px-2 py-1 text-xs font-medium rounded bg-slate-100 text-slate-800">
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-3 text-slate-900">{getSectionTitle('Education')}</h2>
              <div className="space-y-4">
                {education.map(edu => (
                  <div key={edu.id} className="break-inside-avoid">
                    <h3 className="font-bold text-slate-800 text-sm">{edu.degree}</h3>
                    <p className="text-xs text-slate-600 mb-1">{edu.institution}</p>
                    <p className="text-xs font-medium" style={{ color: settings.accentColor }}>{edu.startYear} - {edu.endYear}</p>
                    {edu.score && <p className="text-xs text-slate-500">{edu.score}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {(certifications.length > 0 || achievements.length > 0) && (
            <section>
              <h2 className="text-xl font-bold mb-3 text-slate-900">{getSectionTitle('Awards')}</h2>
              <ul className="text-sm text-slate-700 space-y-2">
                {certifications.map(cert => (
                  <li key={cert.id} className="border-b border-slate-100 pb-1">
                    <span className="font-medium">{cert.name}</span> <br/>
                    <span className="text-xs text-slate-500">{cert.issuer} ({cert.date})</span>
                  </li>
                ))}
                {achievements.map(ach => (
                  <li key={ach.id} className="border-b border-slate-100 pb-1 text-xs">{ach.description}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );

  // ---------------------------------------------------------
  // TEMPLATE: MINIMAL (Very clean, lots of whitespace)
  // ---------------------------------------------------------
  const renderMinimal = () => (
    <div className={`text-slate-800 ${fontClass} max-w-2xl mx-auto`}>
      <header className="mb-10 text-center">
        <div className={`flex ${settings.photoPreference === 'with-photo' ? 'justify-between items-center text-left' : 'flex-col items-center text-center'} gap-6`}>
          {settings.photoPreference === 'with-photo' && (
            <div className="w-24 h-24 shrink-0 overflow-hidden bg-slate-50 flex items-center justify-center text-slate-300">
              {personalInfo.photoUrl ? (
                <img src={personalInfo.photoUrl} alt="Profile" className="w-full h-full object-cover grayscale" />
              ) : (
                <User className="w-10 h-10" />
              )}
            </div>
          )}
          <div className={`flex-1 ${settings.photoPreference === 'with-photo' ? '' : 'flex flex-col items-center'}`}>
            <h1 className="text-2xl font-light tracking-widest uppercase text-slate-900 mb-2">
              {personalInfo.fullName || 'Your Name'}
            </h1>
            <div className={`flex flex-wrap gap-3 text-xs text-slate-500 tracking-wide ${settings.photoPreference === 'with-photo' ? 'justify-start' : 'justify-center'}`}>
              {personalInfo.email && <span>{personalInfo.email}</span>}
              {personalInfo.phone && <span>• {personalInfo.phone}</span>}
              {personalInfo.location && <span>• {personalInfo.location}</span>}
              {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
            </div>
          </div>
        </div>
      </header>

      {summary && (
        <section className="mb-8">
          <p className="text-sm leading-loose text-slate-600 text-center">{summary}</p>
        </section>
      )}

      {experience.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 text-center">{getSectionTitle('Experience')}</h2>
          <div className="space-y-6">
            {experience.map(exp => (
              <div key={exp.id} className="grid grid-cols-4 gap-4 break-inside-avoid">
                <div className="col-span-1 text-xs text-slate-400 text-right pt-1">
                  {exp.startDate} — <br/>{exp.endDate}
                </div>
                <div className="col-span-3">
                  <h3 className="font-medium text-slate-900">{exp.jobTitle}</h3>
                  <p className="text-sm text-slate-500 mb-2">{exp.company}</p>
                  <RenderDescription text={exp.description} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 text-center">{getSectionTitle('Education')}</h2>
          <div className="space-y-4">
            {education.map(edu => (
              <div key={edu.id} className="grid grid-cols-4 gap-4 break-inside-avoid">
                <div className="col-span-1 text-xs text-slate-400 text-right pt-1">
                  {edu.startYear} — {edu.endYear}
                </div>
                <div className="col-span-3">
                  <h3 className="font-medium text-slate-900">{edu.degree}</h3>
                  <p className="text-sm text-slate-500">{edu.institution} {edu.score ? `(${edu.score})` : ''}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 text-center">{getSectionTitle('Projects')}</h2>
          <div className="space-y-6">
            {projects.map(proj => (
              <div key={proj.id} className="grid grid-cols-4 gap-4 break-inside-avoid">
                <div className="col-span-1 text-xs text-slate-400 text-right pt-1">
                  {proj.technologies}
                </div>
                <div className="col-span-3">
                  <h3 className="font-medium text-slate-900">{proj.name}</h3>
                  <RenderDescription text={proj.description} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="mb-8 text-center">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">{getSectionTitle('Skills')}</h2>
          <p className="text-sm text-slate-700 leading-relaxed max-w-lg mx-auto">{skills.join(', ')}</p>
        </section>
      )}
    </div>
  );

  return (
    <div className="w-full max-w-[800px] min-h-[1131px] bg-white text-black pt-[80px] px-[60px] pb-[60px] shadow-2xl print:shadow-none print:m-0 print:max-w-none print:min-h-0 mx-auto">
      {settings.template === 'Classic' && renderClassic()}
      {settings.template === 'Modern' && renderModern()}
      {settings.template === 'Minimal' && renderMinimal()}
    </div>
  );
}
