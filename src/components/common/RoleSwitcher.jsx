import React from 'react';
import { Languages, Shield, UserRound, Bike } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { RestaurantLogo } from './RestaurantLogo';

const roleIcon = { customer: UserRound, admin: Shield, delivery: Bike };

export const RoleSwitcher = () => {
  const { currentRole, currentUser } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const RoleIcon = roleIcon[currentRole] || UserRound;

  return (
    <aside aria-label="System controls" className="bg-slate-900 text-white border-b border-slate-800 px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
      <div className="flex items-center gap-2">
        <RestaurantLogo className="w-9 h-9 border border-amber-400" />
        <span className="font-semibold tracking-wide text-amber-400 uppercase flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Holland Restaurant
        </span>
        <span className="hidden md:inline-block text-slate-400">|</span>
        <span className="hidden md:flex items-center gap-1.5 text-slate-300">
          <RoleIcon className="w-3.5 h-3.5" />
          {t('signedInAs')}: <strong>{currentUser?.fullName || t(currentRole)}</strong> ({t(currentRole)})
        </span>
      </div>

      <div className="flex items-center gap-2">
        <label
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-slate-200 shadow-sm transition hover:border-amber-400/60 hover:bg-slate-800 focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-400/20"
          title={t('language')}
        >
          <Languages className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t('language')}
          </span>
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            aria-label={t('language')}
            className="cursor-pointer bg-transparent text-sm font-semibold text-white outline-none"
          >
            <option className="bg-slate-900 text-white" value="sw">Kiswahili</option>
            <option className="bg-slate-900 text-white" value="en">English</option>
          </select>
        </label>

      </div>
    </aside>
  );
};
