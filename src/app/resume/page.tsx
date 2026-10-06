import { ResumeBuilder } from './components/ResumeBuilder';

export default function ResumePage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-16 print:pt-0 print:min-h-0 print:bg-white">
      <ResumeBuilder />
    </div>
  );
}
