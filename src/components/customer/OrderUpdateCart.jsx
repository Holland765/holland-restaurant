import React, { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { FoodImage } from '../common/FoodImage';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  RefreshCw,
  Truck,
} from 'lucide-react';

export const OrderUpdateCart = () => {
  const {
    menuItems,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartSubtotal,
    cartFee,
    cartTotal,
    setActiveView,
  } = useRestaurant();

  const { showToast } = useToast();
  const { language } = useLanguage();
  const isEnglish = language === 'en';

  const [localSearch, setLocalSearch] = useState('');

  const text = {
    title: isEnglish ? 'Update My Orders' : 'Sasisha Oda Zangu',
    description: isEnglish
      ? 'Add or change food items in your cart before making payment.'
      : 'Ongeza au badilisha vyakula kwenye kapu lako kabla ya kulipa.',
    search: isEnglish
      ? 'Search food, juice or sauces...'
      : 'Tafuta chakula, juisi au michuzi...',
    chooseFoods: isEnglish
      ? 'Choose Food to Add to Cart:'
      : 'Chagua Vyakula vya Kuongeza Kwenye Kapu:',
    addCart: isEnglish ? 'Add to Cart' : 'Ongeza Kikapuni',
    added: isEnglish ? 'has been added!' : 'imeongezwa!',
    cartTitle: isEnglish
      ? 'Cart Items'
      : 'Vyakula Vilivyomo Kwenye Kapu',
    clearAll: isEnglish ? 'Clear All' : 'Futa Vyote',
    clearConfirm: isEnglish
      ? 'Are you sure you want to clear your entire cart?'
      : 'Je, una uhakika unataka kufuta vyote kwenye cart?',
    emptyCart: isEnglish ? 'Your cart is empty' : 'Kapu lako lipo tupu',
    emptyDescription: isEnglish
      ? 'Choose food above and click "Add to Cart".'
      : 'Chagua chakula hapo juu kisha bofya "Ongeza Kikapuni".',
    each: isEnglish ? 'each' : 'kila kimoja',
    remove: isEnglish ? 'Remove' : 'Ondoa',
    subtotal: isEnglish ? 'Subtotal:' : 'Jumla Ndogo:',
    deliveryFee: isEnglish ? 'Delivery Fee:' : 'Ada ya Uwasilishaji:',
    free: isEnglish ? 'FREE' : 'BURE',
    total: isEnglish ? 'Grand Total:' : 'Jumla Yote:',
    proceed: isEnglish ? 'Proceed to Payment' : 'Endelea Kwenye Malipo',
    paymentPage: isEnglish ? 'My Bills' : 'Bili Zangu',
  };

  const formatTsh = (val) => Number(val || 0).toLocaleString('en-US');

  const filteredItems = menuItems.filter(
    (item) =>
      item.name.toLowerCase().includes(localSearch.toLowerCase()) ||
      item.category.toLowerCase().includes(localSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
          Holland Restaurant
        </span>

        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <RefreshCw className="w-6 h-6 text-amber-500" />
          <span>{text.title}</span>
        </h1>

        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {text.description}
        </p>

        {/* Food Search */}
        <div className="mt-4 relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={text.search}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Food Quick Add Grid */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-700 px-1">
          {text.chooseFoods}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col justify-between gap-3 hover:border-amber-300 transition-all"
            >
              <div className="flex gap-3">
                <FoodImage
                  src={item.image}
                  alt={item.name}
                  category={item.category}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />

                <div>
                  <span className="text-[10px] font-bold text-amber-600 uppercase">
                    {item.category}
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-1">
                    {item.name}
                  </h3>
                  <span className="text-xs font-black text-slate-800">
                    TSh {formatTsh(item.price)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  addToCart(item, 1);
                  showToast(`${item.name} ${text.added}`, 'success', 2000);
                }}
                className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{text.addCart}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Section */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-amber-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-amber-600" />
            <h2 className="text-base font-black text-slate-900">
              {text.cartTitle}
            </h2>
          </div>

          {cart.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm(text.clearConfirm)) {
                  clearCart();
                }
              }}
              className="text-xs text-red-500 hover:text-red-700 font-bold"
            >
              {text.clearAll}
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="p-10 text-center">
            <ShoppingCart className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">
              {text.emptyCart}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {text.emptyDescription}
            </p>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div className="divide-y divide-slate-100">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <FoodImage
                      src={item.image}
                      alt={item.name}
                      category={item.category}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />

                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        {item.name}
                      </h4>
                      <p className="text-xs text-slate-500">
                        TSh {formatTsh(item.price)} {text.each}
                      </p>
                    </div>
                  </div>

                  {/* Quantity Controller */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                      <button
                        onClick={() => updateCartQty(item.id, item.quantity - 1)}
                        className="p-1.5 hover:bg-slate-200 text-slate-700 transition-colors"
                        aria-label={isEnglish ? 'Decrease quantity' : 'Punguza idadi'}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <span className="px-3 text-xs font-black text-slate-800">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => updateCartQty(item.id, item.quantity + 1)}
                        className="p-1.5 hover:bg-slate-200 text-slate-700 transition-colors"
                        aria-label={isEnglish ? 'Increase quantity' : 'Ongeza idadi'}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-xs sm:text-sm font-black text-slate-900 w-24 text-right">
                      TSh {formatTsh(item.price * item.quantity)}
                    </span>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                      title={text.remove}
                      aria-label={text.remove}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="pt-4 border-t border-slate-200/80 bg-slate-50 -mx-5 -mb-5 p-5 rounded-b-3xl space-y-3">
              <div className="flex justify-between text-xs text-slate-600">
                <span>{text.subtotal}</span>
                <span className="font-bold">TSh {formatTsh(cartSubtotal)}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-600">
                <span>{text.deliveryFee}</span>
                <span className="font-bold">
                  {cartFee === 0 ? text.free : `TSh ${formatTsh(cartFee)}`}
                </span>
              </div>

              <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                <span>{text.total}</span>
                <span className="text-amber-600">
                  TSh {formatTsh(cartTotal)}
                </span>
              </div>

              <button
                onClick={() => setActiveView('my_bill')}
                className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-lg shadow-amber-500/25 transition-all flex items-center justify-center gap-2"
              >
                <span>{text.proceed} ({text.paymentPage})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
