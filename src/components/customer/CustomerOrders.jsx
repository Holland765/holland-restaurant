import React, { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Clock,
  CheckCircle2,
  Bike,
  ChefHat,
  AlertCircle,
  Calendar,
  Plus,
  RefreshCw,
} from 'lucide-react';

export const CustomerOrders = () => {
  const { orders, updateOrderStatus, setActiveView } = useRestaurant();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const { language } = useLanguage();
  const isEnglish = language === 'en';

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [updateNotes, setUpdateNotes] = useState('');

  const text = {
    myOrders: isEnglish ? 'My Orders' : 'Oda Zangu',
    description: isEnglish
      ? 'Track your food from the kitchen to your doorstep.'
      : 'Fuatilia hatua za chakula chako kuanzia jikoni hadi mlangoni kwako.',
    newOrder: isEnglish ? 'Place New Order' : 'Weka Oda Mpya',
    orderList: isEnglish ? 'Order List' : 'Orodha ya Oda',
    updateHint: isEnglish
      ? 'Click "Updates" to edit or view details'
      : 'Bofya "Updates" kurekebisha au kuona maelezo',
    noOrders: isEnglish ? 'You have no orders yet' : 'Huna oda yoyote kwa sasa',
    noOrdersDescription: isEnglish
      ? 'Choose food and place your order now.'
      : 'Chagua vyakula na uweke oda sasa.',
    goToMenu: isEnglish ? 'Go to Menu' : 'Nenda Kwenye Menu',
    pending: isEnglish ? 'Pending' : 'Inasubiri',
    preparing: isEnglish ? 'Preparing' : 'Inapikwa Jikoni',
    onTheWay: isEnglish ? 'On the way' : 'Njiani Inakuja',
    delivered: isEnglish ? 'Delivered' : 'Imekabidhiwa',
    received: isEnglish ? 'Received' : 'Imepokelewa na mteja',
    cancelled: isEnglish ? 'Cancelled' : 'Imeghairiwa',
    food: isEnglish ? 'Food' : 'Chakula',
    date: isEnglish ? 'Date:' : 'Tarehe:',
    time: isEnglish ? 'Time:' : 'Muda:',
    total: isEnglish ? 'Total:' : 'Jumla:',
    payment: isEnglish ? 'Payment:' : 'Malipo:',
    paid: isEnglish ? 'Paid' : 'Imelipwa',
    unpaid: isEnglish ? 'Unpaid' : 'Haijalipwa',
    rider: isEnglish ? 'Rider:' : 'Dereva:',
    notes: isEnglish ? 'Notes:' : 'Maelezo:',
    transactionId: isEnglish ? 'Payment Transaction ID:' : 'Transaction ID ya malipo:',
    updates: isEnglish ? 'Updates' : 'Marekebisho',
    trackMap: isEnglish ? 'Track Order' : 'Fuatilia Oda',
    tracking: isEnglish ? 'Order Tracking' : 'Ufuatiliaji wa Oda',
    step1: isEnglish ? '1. Order Received' : '1. Oda Imepokelewa',
    step1Desc: isEnglish
      ? 'Your order has been placed and payment verified.'
      : 'Mteja ameweka oda na malipo yamehakikiwa.',
    step2: isEnglish ? '2. Preparing in Kitchen' : '2. Inapikwa Jikoni',
    step2Desc: isEnglish
      ? 'Holland Restaurant chefs are preparing fresh food.'
      : 'Wapishi wa Holland Restaurant wanaandaa chakula safi.',
    step3: isEnglish ? '3. On the Way' : '3. Njiani Inakuja',
    step3Desc: isEnglish
      ? `Rider ${'RIDER'} is bringing your order.`
      : `Rider ${'RIDER'} anakuja na oda yako.`,
    step4: isEnglish ? '4. Delivered' : '4. Imekabidhiwa',
    step4Desc: isEnglish
      ? 'The delivery staff has handed over your order.'
      : 'Delivery amekabidhi oda yako.',
    step5: isEnglish ? '5. Receipt Confirmed' : '5. Umethibitisha kupokea',
    step5Desc: isEnglish
      ? 'You have confirmed that you received your order safely.'
      : 'Umethibitisha kuwa umepokea oda salama.',
    orderedItems: isEnglish ? 'Ordered Food:' : 'Vyakula Vilivyoagizwa:',
    confirmReceived: isEnglish ? 'I Received My Order' : 'Nimepokea oda yangu',
    editOrder: isEnglish ? 'Edit Order' : 'Fanya Marekebisho',
    close: isEnglish ? 'Close' : 'Funga',
    confirmPrompt: isEnglish
      ? 'Confirm that you have received this order?'
      : 'Thibitisha kuwa umepokea oda hii?',
    receiveSuccess: isEnglish
      ? 'You have confirmed receipt of your order. Thank you!'
      : 'Umethibitisha kupokea oda yako. Asante!',
    receiveError: isEnglish
      ? 'Could not confirm receipt of the order.'
      : 'Imeshindikana kuthibitisha kupokea oda.',
    updateSuccess: isEnglish
      ? 'Order information updated successfully!'
      : 'Taarifa za oda zimebadilishwa kikamilifu!',
    updateError: isEnglish
      ? 'Failed to update order.'
      : 'Imeshindikana kusasisha oda',
    updateTitle: isEnglish ? 'Update Order' : 'Sasisha Oda',
    updatePlaceholder: isEnglish
      ? 'Enter your order update notes...'
      : 'Andika maelezo ya marekebisho ya oda...',
    save: isEnglish ? 'Save Changes' : 'Hifadhi Mabadiliko',
    cancel: isEnglish ? 'Cancel' : 'Ghairi',
  };

  const formatTsh = (val) => Number(val || 0).toLocaleString('en-US');

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          icon: Clock,
          label: text.pending,
        };
      case 'Preparing':
        return {
          bg: 'bg-blue-50 text-blue-800 border-blue-200',
          icon: ChefHat,
          label: text.preparing,
        };
      case 'Out for Delivery':
        return {
          bg: 'bg-purple-50 text-purple-800 border-purple-200',
          icon: Bike,
          label: text.onTheWay,
        };
      case 'Delivered':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          icon: CheckCircle2,
          label: text.delivered,
        };
      case 'Received':
        return {
          bg: 'bg-green-50 text-green-800 border-green-200',
          icon: CheckCircle2,
          label: text.received,
        };
      case 'Cancelled':
        return {
          bg: 'bg-red-50 text-red-800 border-red-200',
          icon: AlertCircle,
          label: text.cancelled,
        };
      default:
        return {
          bg: 'bg-slate-50 text-slate-800 border-slate-200',
          icon: Clock,
          label: status,
        };
    }
  };

  const handleOpenUpdate = (order) => {
    setSelectedOrder(order);
    setUpdateNotes(order.specialNotes || '');
    setUpdateModalOpen(true);
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      await updateOrderStatus(selectedOrder.id, selectedOrder.status, {
        specialNotes: updateNotes,
      });
      showToast(`${text.updateSuccess} (#${selectedOrder.id})`, 'success');
      setUpdateModalOpen(false);
    } catch (error) {
      showToast(error.message || text.updateError, 'error');
    }
  };

  const handleConfirmReceived = async () => {
    if (!selectedOrder || selectedOrder.status !== 'Delivered') return;
    if (!window.confirm(text.confirmPrompt)) return;

    try {
      const updatedOrder = await updateOrderStatus(selectedOrder.id, 'Received');
      setSelectedOrder(updatedOrder);
      showToast(text.receiveSuccess, 'success');
    } catch (error) {
      showToast(error.message || text.receiveError, 'error');
    }
  };

  const steps = (order) => [
    { step: 'Pending', title: text.step1, desc: text.step1Desc },
    { step: 'Preparing', title: text.step2, desc: text.step2Desc },
    {
      step: 'Out for Delivery',
      title: text.step3,
      desc: text.step3Desc.replace('RIDER', order.assignedTo || (isEnglish ? 'Holland rider' : 'wa Holland')),
    },
    { step: 'Delivered', title: text.step4, desc: text.step4Desc },
    { step: 'Received', title: text.step5, desc: text.step5Desc },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
            Holland Restaurant
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Clock className="w-6 h-6 text-amber-500" />
            <span>{text.myOrders}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {text.description}
          </p>
        </div>

        <button
          onClick={() => setActiveView('dashboard')}
          className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{text.newOrder}</span>
        </button>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            {text.orderList} ({orders.length})
          </h2>
          <span className="text-[11px] text-slate-500 font-medium">
            {text.updateHint}
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="p-12 text-center">
            <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700">{text.noOrders}</h3>
            <p className="text-xs text-slate-500 mt-1">{text.noOrdersDescription}</p>
            <button
              onClick={() => setActiveView('dashboard')}
              className="mt-4 px-4 py-2 bg-amber-500 text-white text-xs font-bold rounded-xl"
            >
              {text.goToMenu}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.map((order, index) => {
              const badge = getStatusBadge(order.status);
              const BadgeIcon = badge.icon;

              return (
                <div
                  key={order.id}
                  className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">
                          #{order.id}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">
                          {order.items?.map((i) => i.name).join(', ') || text.food}
                        </h3>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${badge.bg}`}>
                          <BadgeIcon className="w-3 h-3" />
                          <span>{badge.label}</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{text.date} {order.date}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{text.time} {order.time}</span>
                        </span>
                        <span className="text-slate-700 font-bold">
                          {text.total} TSh {formatTsh(order.total)}
                        </span>
                        <span className={`font-bold ${order.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {text.payment} {order.paymentStatus === 'Paid' ? text.paid : text.unpaid}
                        </span>
                        {order.assignedTo && order.assignedTo !== 'Unassigned' && (
                          <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md font-semibold text-[11px] flex items-center gap-1">
                            <Bike className="w-3 h-3" />
                            <span>{text.rider} {order.assignedTo} ({order.deliveryPhone})</span>
                          </span>
                        )}
                      </div>

                      {order.specialNotes && (
                        <p className="text-[11px] text-amber-800 bg-amber-50/70 px-2.5 py-1 rounded-lg inline-block border border-amber-200/60 mt-1">
                          {text.notes} "{order.specialNotes}"
                        </p>
                      )}

                      {order.paymentReference && (
                        <p className="text-[11px] text-slate-600 mt-1">
                          {text.transactionId} <strong>{order.paymentReference}</strong>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    {order.status === 'Pending' && (
                      <button
                        onClick={() => handleOpenUpdate(order)}
                        className="px-4 py-2 rounded-2xl bg-white hover:bg-slate-100 text-slate-800 border-2 border-slate-300 font-bold text-xs transition-all shadow-xs flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
                        <span>{text.updates}</span>
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="px-3.5 py-2 rounded-2xl bg-amber-50 text-amber-900 hover:bg-amber-100 font-bold text-xs transition-all"
                    >
                      {text.trackMap}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Tracking Modal */}
      {selectedOrder && !updateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-fade-in space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                  {text.tracking}
                </span>
                <h3 className="text-lg font-black text-slate-900">
                  {text.myOrders} #{selectedOrder.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-600 p-1 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {steps(selectedOrder).map((s, idx) => {
                const statuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Received'];
                const currentIdx = statuses.indexOf(selectedOrder.status);
                const isCompleted = currentIdx >= idx;
                const isCurrent = currentIdx === idx;

                return (
                  <div key={s.step} className="flex items-start gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      isCompleted
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}>
                      {isCompleted ? '✓' : idx + 1}
                    </div>
                    <div>
                      <h4 className={`text-xs font-bold ${
                        isCurrent ? 'text-amber-600 text-sm' : isCompleted ? 'text-slate-900' : 'text-slate-400'
                      }`}>
                        {s.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 leading-snug">{s.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-xs space-y-2">
              <div className="font-bold text-slate-800">{text.orderedItems}</div>
              {selectedOrder.items?.map((item) => (
                <div key={item.id} className="flex justify-between text-slate-600">
                  <span>{item.quantity}x {item.name}</span>
                  <span className="font-semibold">TSh {formatTsh(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-slate-900">
                <span>{text.total}</span>
                <span>TSh {formatTsh(selectedOrder.total)}</span>
              </div>
            </div>

            <div className="flex gap-2">
              {selectedOrder.status === 'Pending' && (
                <button
                  onClick={() => handleOpenUpdate(selectedOrder)}
                  className="flex-1 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs"
                >
                  {text.editOrder}
                </button>
              )}

              {selectedOrder.status === 'Delivered' && (
                <button
                  onClick={handleConfirmReceived}
                  className="flex-1 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                >
                  {text.confirmReceived}
                </button>
              )}

              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs"
              >
                {text.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Order Modal */}
      {updateModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <form
            onSubmit={handleSaveUpdate}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-black text-slate-900">
              {text.updateTitle} #{selectedOrder.id}
            </h3>
            <textarea
              value={updateNotes}
              onChange={(e) => setUpdateNotes(e.target.value)}
              placeholder={text.updatePlaceholder}
              rows={4}
              className="w-full border border-slate-300 rounded-xl p-3 text-sm outline-none focus:border-amber-500"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUpdateModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
              >
                {text.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-amber-500 text-white font-bold text-xs"
              >
                {text.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
