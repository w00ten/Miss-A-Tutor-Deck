import { BookOpen, GraduationCap, PenLine, Users } from 'lucide-react';
import type { AppTab } from '../types';

interface MobileBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const MOBILE_NAV_ITEMS: {
  id: AppTab;
  label: string;
  Icon: typeof Users;
}[] = [
  { id: 'students', label: 'Students', Icon: Users },
  { id: 'reports', label: 'Reports', Icon: PenLine },
  { id: 'lessons', label: 'Lessons', Icon: BookOpen },
  { id: 'grammar', label: 'Grammar', Icon: GraduationCap },
];

export function MobileBottomNav({
  activeTab,
  onSelectTab,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-4">
        {MOBILE_NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[60px] py-2 px-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F4C81] ${
                isActive
                  ? 'text-[#0F4C81]'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-4 h-0.5 bg-[#0F4C81] rounded-b-full"
                />
              )}
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
              <span
                className={`text-[11px] leading-none tracking-tight ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
