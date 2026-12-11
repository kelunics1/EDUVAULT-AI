import React, { useEffect, useState } from 'react';
import { LogOut, Save, Shield, User } from 'lucide-react';
import { updateUserProfileFields } from '../lib/firestoreService';
import type { ProgramItem, UserProfile } from '../types/eduVault';

interface SettingsViewProps {
  profile: UserProfile;
  programs: ProgramItem[];
  onProfileUpdated: (next: UserProfile) => void;
  onSignOut: () => Promise<void>;
}

export function SettingsView({
  profile,
  programs,
  onProfileUpdated,
  onSignOut,
}: SettingsViewProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [academicProgram, setAcademicProgram] = useState(profile.academicProgram);
  const [selectedYear, setSelectedYear] = useState(profile.selectedYear);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile.fullName);
    setAcademicProgram(profile.academicProgram);
    setSelectedYear(profile.selectedYear);
  }, [profile.uid, profile.fullName, profile.academicProgram, profile.selectedYear]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Full name cannot be empty.');
      return;
    }
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      await updateUserProfileFields(profile.uid, {
        fullName: fullName.trim().slice(0, 120),
        academicProgram: academicProgram.slice(0, 120),
        selectedYear,
      });
      onProfileUpdated({
        ...profile,
        fullName: fullName.trim(),
        academicProgram,
        selectedYear,
      });
      setSavedMsg('Profile preferences saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Account Settings</h1>
        <p className="text-sm text-slate-600 mt-1">
          Personalize your academic program and year focus. All four academic years remain open regardless of your selected year.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <User className="w-5 h-5 text-blue-600" />
          <div>
            <p className="text-sm font-semibold text-slate-900">{profile.email}</p>
            <p className="text-xs text-slate-500 capitalize">
              Role: {profile.role} · Status: {profile.accountStatus}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}
        {savedMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {savedMsg}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            maxLength={120}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Academic Program
          </label>
          <select
            value={academicProgram}
            onChange={(e) => setAcademicProgram(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            {programs.length > 0 ? (
              programs.map((p) => (
                <option key={p.programId} value={p.programName}>
                  {p.programName}
                </option>
              ))
            ) : (
              <option value="Bachelor of Science in Computer Engineering">
                Bachelor of Science in Computer Engineering
              </option>
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Selected Academic Year (Personalizes Dashboard Recommendations)
          </label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value={1}>1st Year College</option>
            <option value={2}>2nd Year College</option>
            <option value={3}>3rd Year College</option>
            <option value={4}>4th Year College</option>
          </select>
        </div>

        <div className="pt-2 flex items-center justify-between gap-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3">
        <Shield className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-600 leading-relaxed">
          <p className="font-semibold text-slate-900 mb-1">Authentication & Data Isolation</p>
          <p>
            Your account authenticates through Google Sign-In via Firebase Authentication. Password resets and account recovery are handled securely by Google. Private progress, bookmarks, quizzes, reviewers, and chat history are isolated to your account via Firestore Security Rules.
          </p>
        </div>
      </div>
    </div>
  );
}
