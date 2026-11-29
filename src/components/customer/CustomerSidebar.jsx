import React from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Receipt,
  Utensils,
  Clock,
  RefreshCw,
  UserCheck,
  MoreHorizontal,
  LogOut,
  X,
  ChevronRight,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { RestaurantLogo } from '../common/RestaurantLogo';

export const CustomerSidebar = () => {
  const {
    sidebarOpen,
    setSidebarOpen,
    activeView,
    setActiveView,
    orders,
    cartCount,
  } = useRestaurant();

  const { currentUser, logout } = useAuth();
  const { showToast } = useToast();
  const { language } = useLanguage();
  const isEnglish = language === 'en';

  const text = {
    dashboard: isEnglish ? 'Dashboard' : 'Dashibodi',
    myBill: isEnglish ? 'My Bill' : 'Bili Yangu',
    foods: isEnglish ? 'Foods, Drinks & Snacks' : 'Vyakula, Vinywaji na Vitafunio',
    myOrders: isEnglish ? 'My Orders' : 'Oda Zangu',
    updates: isEnglish ? 'Update Orders' : 'Sasisha Oda',
    personal: isEnglish ? 'Personal Information' : 'Taarifa za Wasifu',
    others: isEnglish ? 'Others (About Us & Help)' : 'Mengineyo (Kuhusu Sisi na Msaada)',
    logout: isEnglish ? 'You have safely logged out.' : 'Umetoka kwenye akaunti kwa usalama.',
    menu: isEnglish ? 'MENU' : 'MENYU',
    closeMenu: isEnglish ? 'Close Menu' : 'Funga Menyu',
    customer: isEnglish ? 'Holland Customer' : 'Mteja wa Holland',
    logOut: isEnglish ? 'Log out' : 'Toka',
    items: isEnglish ? 'items' : 'vitu',
  };

  const handleNavClick = (viewId) => {
    setActiveView(viewId);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    setSidebarOpen(false);
    logout();
    showToast(text.logout, 'info');
  };

  const navItems = [
    { id: 'dashboard', label: text.dashboard, icon: LayoutDashboard, badge: null },
    { id: 'my_bill', label: text.myBill, icon: Receipt, badge: cartCount > 0 ? `${cartCount} ${text.items}` : null },
    { id: 'foods_drinks_snacks', label: text.foods, icon: Utensils, badge: null },
    { id: 'my_orders', label: text.myOrders, icon: Clock, badge: orders.length > 0 ? orders.length : null },
    { id: 'updates_orders', label: text.updates, icon: RefreshCw, badge: null },
    { id: 'personal_info', label: text.personal, icon: UserCheck, badge: null },
    { id: 'others', label: text.others, icon: MoreHorizontal, badge: null },
  ];

  if (!sidebarOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        onClick={() => setSidebarOpen(false)}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
      />

      <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-fade-in">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-amber-500/10">
          <div className="flex items-center gap-3">
            <RestaurantLogo className="w-12 h-12 border border-amber-200" />
            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-amber-700">
                Holland Restaurant
              </span>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                {text.menu}:
              </h2>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-white/80 transition-colors"
            title={text.closeMenu}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/70">
          <div className="w-11 h-11 rounded-full bg-amber-500 text-white font-bold flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              currentUser?.fullName?.[0] || 'C'
            )}
          </div>
          <div className="overflow-hidden">
            <h3 className="text-sm font-bold text-slate-900 truncate">
              {currentUser?.fullName || text.customer}
            </h3>
            <p className="text-xs text-amber-600 font-semibold truncate">
              {currentUser?.username || '@customer'}
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/25'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-2">
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white text-amber-600'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight
                    className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-300'}`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl text-red-600 bg-red-50 hover:bg-red-100 text-sm font-bold transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>{text.logOut}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
