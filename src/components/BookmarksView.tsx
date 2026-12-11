import { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search, Trash2 } from 'lucide-react';
import type { BookmarkItem } from '../types/eduVault';

interface BookmarksViewProps {
  bookmarks: BookmarkItem[];
  onOpenBookmark: (bm: BookmarkItem) => void;
  onRemoveBookmark: (bm: BookmarkItem) => Promise<void>;
}

export function BookmarksView({
  bookmarks,
  onOpenBookmark,
  onRemoveBookmark,
}: BookmarksViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookmarks.filter((b) => {
      const matchesType = typeFilter === 'all' || b.contentType === typeFilter;
      const matchesQ =
        !q ||
        b.title.toLowerCase().includes(q) ||
        (b.subtitle || '').toLowerCase().includes(q);
      return matchesType && matchesQ;
    });
  }, [bookmarks, search, typeFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Bookmarks & Saved Materials
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Revisit bookmarked lessons, subjects, learning resources, reviewers, and flashcard sets.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved bookmarks..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="all">All Saved Types</option>
            <option value="lesson">Lessons</option>
            <option value="subject">Subjects</option>
            <option value="resource">Learning Resources</option>
            <option value="reviewer">Reviewers</option>
            <option value="flashcard_set">Flashcard Sets</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Bookmark className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <p className="text-sm text-slate-600">
            No bookmarks saved under this filter yet.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {filtered.map((bm) => (
            <div key={bm.bookmarkId} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-mono text-slate-500 uppercase">
                  {bm.contentType.replace('_', ' ')}
                  {bm.yearNumber ? ` · Year ${bm.yearNumber}` : ''}
                </p>
                <h2 className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                  {bm.title}
                </h2>
                {bm.subtitle && (
                  <p className="text-xs text-slate-500 truncate mt-0.5">{bm.subtitle}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenBookmark(bm)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100"
                >
                  Open
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void onRemoveBookmark(bm)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
