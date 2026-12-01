import type { AppTab } from '../types';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenNewStudent: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'students', label: 'Students' },
  { id: 'reports', label: 'Report Writer' },
  { id: 'lessons', label: 'Lesson Studio' },
  { id: 'grammar', label: 'Grammar Guide' },
];

export function TopNav({ activeTab, onSelectTab, onOpenNewStudent }: TopNavProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#students"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('students');
          }}
          className="flex items-center gap-2 sm:gap-2.5 font-display text-base sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          <img
            src="/logo.jpg"
            alt="Miss Audrey Tutor Deck logo"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg object-contain shrink-0"
          />
          <span>Miss Audrey Tutor Deck</span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                  isActive
                    ? 'text-[#0F4C81]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0F4C81]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenNewStudent}
            className="px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3B66] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F4C81]"
          >
            Add Student
          </button>
        </div>
      </div>
    </header>
  );
}
