'use client';

import type { RefObject } from 'react';
import { RotateCcw } from 'lucide-react';
import type { TabId } from '../types/wedding';
import { LanguageToggle, useLanguage } from './LanguageProvider';

interface BottomNavProps {
  visible: boolean;
  navRef: RefObject<HTMLDivElement | null>;
  activeTab: TabId;
  onRestart: () => void;
  onSelectTab: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'info', label: 'Info' },
  { id: 'calendar', label: 'Calendar & Location' },
  { id: 'rsvp', label: 'RSVP' },
  { id: 'contact', label: 'Contact' },
  { id: 'wishes', label: 'Wishes' },
];

export function BottomNav({
  visible,
  navRef,
  activeTab,
  onRestart,
  onSelectTab,
}: BottomNavProps) {
  const { t } = useLanguage();
  if (!visible) return null;

  return (
    <>
      <div className="fixed right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[210] pointer-events-auto sm:right-6 sm:top-6 lg:right-8 lg:top-8">
        <LanguageToggle className="shadow-[0_10px_30px_rgba(74,68,63,0.12)]" />
      </div>
      <nav
        ref={navRef}
        className="fixed inset-x-2 bottom-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center p-1.5 bg-white/40 backdrop-blur-2xl border border-white/60 rounded-full shadow-[0_20px_50px_rgba(214,199,181,0.2)] z-[200] pointer-events-auto sm:inset-x-auto sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:max-w-[90vw]"
      >
      <button
        onClick={onRestart}
        className="ml-1 p-2.5 rounded-full text-[#A39584] transition-all duration-500 group flex-shrink-0 hover:bg-gradient-to-tr hover:from-[#D6C7B5]/30 hover:to-white hover:shadow-[0_0_15px_rgba(214,199,181,0.5)] hover:scale-110 z-10"
      >
        <RotateCcw
          size={16}
          className="group-hover:animate-spin-slow transition-all duration-500"
        />
      </button>

      <div className="w-[1px] h-4 bg-[#A39584]/20 mx-1 flex-shrink-0" />

      <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide flex-1 px-1">
        {NAV_ITEMS.map((tab) => (
          <button
            key={tab.id}
            data-tab={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`px-4 py-2.5 rounded-full text-[8px] font-black uppercase tracking-[0.15em] transition-all duration-500 whitespace-nowrap flex-shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#4A443F] text-white shadow-lg scale-105'
                : 'text-[#A39584]'
            }`}
          >
            {({ info: t('info'), calendar: t('calendarLocation'), rsvp: t('rsvp'), contact: t('contact'), wishes: t('wishes') } as Record<TabId, string>)[tab.id]}
          </button>
        ))}
      </div>
      </nav>
    </>
  );
}
