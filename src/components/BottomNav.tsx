import { BookOpen, List, Search, Bookmark } from 'lucide-react';
import type { ActiveTab } from '../types/article';

interface BottomNavProps {
  activeTab: ActiveTab;
  vocabCount: number;
  hidden: boolean;
  onChangeTab: (tab: ActiveTab) => void;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: typeof BookOpen }> = [
  { id: 'toc', label: '目录', icon: List },
  { id: 'reader', label: '精读', icon: BookOpen },
  { id: 'search', label: '搜索', icon: Search },
  { id: 'vocab', label: '生词本', icon: Bookmark },
];

export function BottomNav({ activeTab, vocabCount, hidden, onChangeTab }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 safe-bottom transition-transform duration-200 ease-out font-sans"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderTop: '1px solid var(--border-subtle)',
        transform: hidden ? 'translateY(100%)' : 'translateY(0)',
      }}
      aria-label="主导航"
    >
      <div className="grid grid-cols-4 h-14 max-w-2xl mx-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              className="relative flex flex-col items-center justify-center gap-0.5 transition-colors"
              style={{
                color: active ? 'var(--accent-cinnabar)' : 'var(--text-secondary)',
              }}
            >
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
                {id === 'vocab' && vocabCount > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--accent-cinnabar)',
                      color: '#FAF7F0',
                    }}
                  >
                    {vocabCount > 99 ? '99+' : vocabCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
