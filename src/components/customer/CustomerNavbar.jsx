import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRestaurant } from '../../context/RestaurantContext';
import { useLanguage } from '../../context/LanguageContext';
import { Menu, ShoppingCart, Search, User } from 'lucide-react';
import { RestaurantLogo } from '../common/RestaurantLogo';

export const CustomerNavbar = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isEnglish = language === 'en';

  const {
    sidebarOpen,
    setSidebarOpen,
    cartCount,
    setIsCartOpen,
    searchQuery,
    setSearchQuery,
    setActiveView,
  } = useRestaurant();

  const text = {
    openMenu: isEnglish ? 'Open Menu' : 'Fungua Menyu',
    restaurant: isEnglish ? 'Our Restaurant' : 'Mgahawa Wetu',
    search: isEnglish
      ? 'Search foods, snacks, drinks...'
      : 'Tafuta vyakula, vitafunio na vinywaji...',
    clear: isEnglish ? 'Clear' : 'Futa',
    viewCart: isEnglish ? 'View Cart' : 'Angalia Kikapu',
    cart: isEnglish ? 'Cart' : 'Kikapu',
    profile: isEnglish ? 'Personal Information' : 'Taarifa za Wasifu',
    customer: isEnglish ? 'Customer' : 'Mteja',
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500"
            title={text.openMenu}
          >
            <Menu className="w-6 h-6" />
          </button>

          <div
            onClick={() => setActiveView('dashboard')}
            className="flex items-center gap-2 cursor-pointer select-none group"
          >
            <RestaurantLogo className="w-10 h-10 border border-amber-200 shadow-sm group-hover:scale-105 transition-transform" />
            <div>
              <span className="block text-[10px] uppercase tracking-widest text-slate-400 font-bold leading-none">
                {text.restaurant}
              </span>
              <span className="text-base sm:text-lg font-black text-slate-900 group-hover:text-amber-600 transition-colors tracking-tight leading-tight">
                HOLLAND RESTAURANT
              </span>
            </div>
          </div>
        </div>

        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={text.search}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-100 border border-transparent text-sm focus:bg-white focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                {text.clear}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2.5 rounded-xl bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 transition-all flex items-center gap-2"
            title={text.viewCart}
          >
            <ShoppingCart className="w-5 h-5 text-amber-700" />
            <span className="hidden sm:inline text-xs font-bold text-amber-900">
              {text.cart}
            </span>
            {cartCount > 0 && (
              <span className="bg-amber-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveView('personal_info')}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-100 border border-slate-200 transition-all text-left"
            title={text.profile}
          >
            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-300 flex items-center justify-center text-amber-700 overflow-hidden shrink-0">
              {currentUser?.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
            <div className="hidden sm:block leading-tight">
              <span className="block text-xs font-bold text-slate-900 truncate max-w-[110px]">
                {currentUser?.username || '@customer'}
              </span>
              <span className="block text-[10px] font-semibold text-amber-600 uppercase tracking-wide">
                {text.customer}
              </span>
            </div>
          </button>
        </div>
      </div>

      <div className="md:hidden px-4 pb-3 pt-1 border-t border-slate-100">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={text.search}
            className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-100 border border-transparent text-sm focus:bg-white focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>
    </header>
  );
};
