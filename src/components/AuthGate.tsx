import { useState } from 'react';
import { ArrowRight, BookOpen, Cpu, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/demoCurriculum';
import { SafeImage } from './SafeImage';

interface AuthGateProps {
  onSignIn: () => Promise<void>;
  errorMessage: string | null;
}

export function AuthGate({ onSignIn, errorMessage }: AuthGateProps) {
  const [signingIn, setSigningIn] = useState(false);

  const handleLogin = async () => {
    setSigningIn(true);
    try {
      await onSignIn();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            EDUVAULT AI
          </span>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#curriculum" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Four-Year Access
            </a>
            <a href="#ai-tools" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              AI Study Tools
            </a>
            <a href="#governance" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Admin Controls
            </a>
          </nav>
          <button
            type="button"
            onClick={handleLogin}
            disabled={signingIn}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {signingIn ? 'Signing in...' : 'Sign In with Google'}
          </button>
        </div>
      </header>

      <main className="flex-1 blueprint-grid-light">
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-mono font-medium text-blue-700 mb-3">
                BS Computer Engineering · Open Four-Year Academic Library
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 leading-[1.15] tracking-tight text-balance mb-4">
                Your College Learning Library. One Platform. Four Years of Learning.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
                Explore structured 1st through 4th year Computer Engineering subjects, read lessons at your own pace, analyze uploaded documents, and study independently with Google Gemini AI tutoring, reviewers, quizzes, and flashcards.
              </p>

              {errorMessage && (
                <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleLogin}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
                >
                  {signingIn ? 'Connecting Account...' : 'Continue with Google'}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-xs text-slate-500">
                  Automatic Student profile setup · Verified Admin console access
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-200 bg-white">
                <SafeImage
                  src={HERO_IMAGE_URL}
                  alt="EDUVAULT AI Engineering Library Workspace"
                  className="w-full h-full object-cover"
                  fallbackLabel="EDUVAULT AI Engineering Workspace"
                />
              </div>
            </div>
          </div>

          <section id="curriculum" className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <Layers className="w-5 h-5 text-blue-600 mb-3" />
              <h2 className="font-display text-base font-semibold text-slate-900 mb-1.5">
                Unrestricted 4-Year Library
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every student can explore 1st Year fundamentals up through 4th Year embedded systems and capstone research without year-level locks.
              </p>
            </div>
            <div id="ai-tools" className="bg-white border border-slate-200 rounded-xl p-6">
              <Sparkles className="w-5 h-5 text-indigo-600 mb-3" />
              <h2 className="font-display text-base font-semibold text-slate-900 mb-1.5">
                Lesson-Grounded Gemini AI
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Ask contextual questions inside any lesson, extract real text from PDF/DOCX/TXT files, and generate reviewers, quizzes, and flashcards.
              </p>
            </div>
            <div id="governance" className="bg-white border border-slate-200 rounded-xl p-6">
              <ShieldCheck className="w-5 h-5 text-slate-800 mb-3" />
              <h2 className="font-display text-base font-semibold text-slate-900 mb-1.5">
                Role-Separated Administration
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Dedicated Administrator tools manage academic programs, subjects, structured lessons, content approvals, and verified progress analytics.
              </p>
            </div>
          </section>

          <section className="mt-8 bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Cpu className="w-5 h-5 text-slate-700 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Sample Demonstration Curriculum Included
                </p>
                <p className="text-xs text-slate-500">
                  BS Computer Engineering starter content (12 subjects, 36 lessons) designed for academic demonstration and administrator customization.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-slate-600 tabular-nums shrink-0">
              <BookOpen className="w-4 h-4 text-blue-600" />
              <span>4 Years · 12 Subjects · 36 Lessons</span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
