import React, { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  ArrowLeft,
  ShieldCheck,
  Receipt,
  Smartphone,
} from 'lucide-react';

const MOBILE_MONEY_PROVIDERS = [
  { id: 'tigo', label: 'Tigo Pesa', paymentMethod: 'Tigo Pesa (Manual)' },
  { id: 'mpesa', label: 'M-Pesa', paymentMethod: 'M-Pesa (Manual)' },
  { id: 'airtel', label: 'Airtel Money', paymentMethod: 'Airtel Money (Manual)' },
  { id: 'halopesa', label: 'Halo Pesa', paymentMethod: 'Halo Pesa (Manual)' },
];

export const PaymentBill = () => {
  const {
    cart,
    cartSubtotal,
    cartFee,
    cartTotal,
    createOrder,
    setActiveView,
  } = useRestaurant();

  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const { language } = useLanguage();
  const isEnglish = language === 'en';

  const text = {
    title: isEnglish ? 'My Bills & Payments' : 'Bili Zangu na Malipo',
    description: isEnglish
      ? 'Choose a mobile network, send payment to the business number, or pay cash upon delivery.'
      : 'Chagua mtandao wa simu, tuma malipo kwa namba ya biashara, au ulipe taslimu unapopokea.',
    back: isEnglish ? 'Back to Cart' : 'Rudi kwenye Kikapu',
    mobilePayment: isEnglish ? 'Mobile Money Payment' : 'Malipo ya Simu',
    manual: isEnglish ? 'Manual Payment' : 'Malipo ya Moja kwa Moja',
    send: isEnglish ? 'Send' : 'Tuma',
    toNumber: isEnglish ? 'to number' : 'kwenda namba',
    networkInstructions: isEnglish
      ? 'Use the option for sending money to other networks if supported. Confirm that the recipient name is Holland Restaurant. This number belongs to Tigo Pesa.'
      : 'Chagua huduma ya kutuma kwenda mitandao mingine ikiwa inaruhusiwa. Thibitisha jina la mpokeaji ni Holland Restaurant. Namba hii ni ya Tigo Pesa.',
    yourPhone: isEnglish ? 'Your phone number' : 'Namba yako ya simu',
    transactionId: isEnglish
      ? 'Transaction ID (from payment SMS):'
      : 'Transaction ID (kutoka kwenye SMS ya malipo):',
    transactionPlaceholder: isEnglish
      ? 'Enter the transaction ID from your SMS'
      : 'Andika transaction ID iliyo kwenye SMS',
    manualNotice: isEnglish
      ? 'Manual payment: your order will wait for admin to verify the transaction. Do not use a fake transaction ID.'
      : 'Malipo ya manual: oda itasubiri admin athibitishe muamala. Usitumie transaction ID ya kubuni.',
    selected: isEnglish ? 'Selected ✓' : 'Imechaguliwa ✓',
    choose: isEnglish ? 'Choose' : 'Chagua',
    payOnDelivery: isEnglish ? 'Pay on Delivery' : 'Lipa Unapopokea',
    cashOnDelivery: isEnglish ? 'Cash on Delivery' : 'Malipo Taslimu Unapopokea',
    cashDescription: isEnglish
      ? 'Pay cash to the delivery staff after your order has arrived.'
      : 'Lipa fedha taslimu kwa mhudumu wa delivery baada ya oda kufikishwa.',
    specialNotes: isEnglish
      ? 'Special Instructions for Holland Restaurant (Optional):'
      : 'Maagizo Maalum kwa Holland Restaurant (Hiari):',
    notesPlaceholder: isEnglish
      ? 'Example: Put the sauce separately, extra chilli, I will receive it at the gate...'
      : 'Mfano: Mchuzi uwe pembeni, pilipili nyingi, nitaipokea getini...',
    breakdown: isEnglish ? 'Bill Breakdown' : 'Mchanganuo wa Bili',
    foodCost: isEnglish ? 'Food Cost:' : 'Gharama ya Vyakula:',
    delivery: isEnglish ? 'Delivery:' : 'Uwasilishaji:',
    free: isEnglish ? 'FREE (Promotion)' : 'BURE (Ofa)',
    onlineFee: isEnglish ? 'Online Payment Fee:' : 'Ada ya Malipo ya Mtandaoni:',
    none: isEnglish ? 'None' : 'Hakuna',
    grandTotal: isEnglish ? 'Grand Total' : 'Jumla Kamili',
    total: isEnglish ? 'Total:' : 'Jumla:',
    sending: isEnglish ? 'Submitting order...' : 'Inatuma oda...',
    paidPlaceOrder: isEnglish ? 'I HAVE PAID / PLACE ORDER' : 'NIMELIPA / WEKA ODA',
    placeOrder: isEnglish ? 'PLACE ORDER' : 'WEKA ODA',
    cancel: isEnglish ? 'Cancel' : 'Batilisha',
    emptyCart: isEnglish
      ? 'Your cart is empty! Please choose food first.'
      : 'Kapu lako halina chakula! Tafadhali chagua chakula kwanza.',
    validPhone: isEnglish
      ? 'Please enter a valid phone number (example: 712345678)'
      : 'Tafadhali weka namba sahihi ya simu (mfano: 712345678)',
    enterTransaction: isEnglish
      ? 'Enter the transaction ID for'
      : 'Weka transaction ID ya',
    orderSent: isEnglish
      ? 'Order'
      : 'Oda',
    paymentPending: isEnglish
      ? 'has been submitted. Payment is awaiting admin verification.'
      : 'imetumwa. Malipo yatasubiri uthibitisho wa admin.',
    cashOrder: isEnglish
      ? 'has been created; you will pay upon delivery.'
      : 'imeundwa; utalipa unapopokea.',
    orderFailed: isEnglish
      ? 'Failed to submit order. Please try again.'
      : 'Imeshindikana kutuma oda. Jaribu tena.',
    confirmCancel: isEnglish
      ? 'Do you want to cancel and return to the Dashboard?'
      : 'Je, unataka kubatilisha na kurudi kwenye Dashboard?',
  };

  const [paymentMethod, setPaymentMethod] = useState('tigo');

  const [mobilePhone, setMobilePhone] = useState(
    currentUser?.phone?.replace(/\D/g, '').slice(-9) || ''
  );
  const [paymentReference, setPaymentReference] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const formatTsh = (val) => Number(val || 0).toLocaleString('en-US');
  const grandTotal = cartTotal;

  const handlePayNow = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      showToast(text.emptyCart, 'error');
      setActiveView('dashboard');
      return;
    }

    if (paymentMethod !== 'cash' && (!mobilePhone || mobilePhone.length < 9)) {
      showToast(text.validPhone, 'error');
      return;
    }

    if (
      paymentMethod !== 'cash' &&
      !/^[A-Z0-9-]{6,40}$/i.test(paymentReference.trim())
    ) {
      const provider = MOBILE_MONEY_PROVIDERS.find(
        (item) => item.id === paymentMethod
      )?.label;

      showToast(`${text.enterTransaction} ${provider} ${isEnglish ? 'after sending money.' : 'baada ya kutuma pesa.'}`, 'error');
      return;
    }

    setIsProcessing(true);

    try {
      const newOrder = await createOrder({
        paymentMethod:
          MOBILE_MONEY_PROVIDERS.find(
            (provider) => provider.id === paymentMethod
          )?.paymentMethod || 'Lipa Baadaye (Cash on Delivery)',
        paymentPhone:
          paymentMethod === 'cash'
            ? currentUser?.phone || ''
            : `+255 ${mobilePhone}`,
        paymentReference:
          paymentMethod === 'cash'
            ? ''
            : paymentReference.trim().toUpperCase(),
        specialNotes,
      });

      showToast(
        paymentMethod !== 'cash'
          ? `${text.orderSent} #${newOrder.id} ${text.paymentPending}`
          : `${text.orderSent} #${newOrder.id} ${text.cashOrder}`,
        'success',
        4000
      );

      setActiveView('my_orders');
    } catch (error) {
      showToast(error.message || text.orderFailed, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm(text.confirmCancel)) {
      setActiveView('dashboard');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-12">
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
            Holland Restaurant
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="w-6 h-6 text-amber-500" />
            <span>{text.title}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {text.description}
          </p>
        </div>

        <button
          onClick={() => setActiveView('updates_orders')}
          className="px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{text.back}</span>
        </button>
      </div>

      <form onSubmit={handlePayNow} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div
            onClick={() =>
              setPaymentMethod((previous) =>
                previous === 'cash' ? 'tigo' : previous
              )
            }
            className={`p-5 rounded-3xl border-2 transition-all cursor-pointer relative flex flex-col justify-between ${
              paymentMethod !== 'cash'
                ? 'bg-amber-50/50 border-amber-500 shadow-md shadow-amber-500/10'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-red-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                    T
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-slate-900 leading-tight">
                      {text.mobilePayment}
                    </h2>
                    <span className="text-xs font-bold text-amber-600">
                      {text.manual}
                    </span>
                  </div>
                </div>

                <input
                  type="radio"
                  name="payment_choice"
                  checked={paymentMethod !== 'cash'}
                  onChange={() => setPaymentMethod('tigo')}
                  className="w-4 h-4 text-amber-600"
                />
              </div>

              <div className="space-y-3 text-xs text-slate-700">
                <div className="grid grid-cols-2 gap-2">
                  {MOBILE_MONEY_PROVIDERS.map((provider) => (
                    <button
                      key={provider.id}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        setPaymentMethod(provider.id);
                      }}
                      className={`rounded-xl border px-3 py-2 font-bold ${
                        paymentMethod === provider.id
                          ? 'border-amber-600 bg-amber-500 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {provider.label}
                    </button>
                  ))}
                </div>

                <p className="rounded-xl bg-white p-3 border border-slate-200">
                  {text.send}{' '}
                  <strong>TSh {formatTsh(grandTotal)}</strong>{' '}
                  {text.toNumber}{' '}
                  <strong className="ml-1 text-base text-slate-900">
                    0657281070
                  </strong>.
                  {' '}{text.networkInstructions}
                </p>

                <label className="block font-bold">
                  {text.yourPhone} ({MOBILE_MONEY_PROVIDERS.find((provider) => provider.id === paymentMethod)?.label}):
                  <input
                    type="tel"
                    value={mobilePhone}
                    onChange={(event) =>
                      setMobilePhone(event.target.value.replace(/\D/g, ''))
                    }
                    placeholder="712345678"
                    maxLength={9}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-normal"
                  />
                </label>

                <label className="block font-bold">
                  {text.transactionId}
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(event) =>
                      setPaymentReference(
                        event.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9-]/g, '')
                          .slice(0, 40)
                      )
                    }
                    placeholder={text.transactionPlaceholder}
                    maxLength={40}
                    required={paymentMethod !== 'cash'}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-normal uppercase"
                  />
                </label>

                <p className="text-amber-800">{text.manualNotice}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <span
                className={`text-xs font-bold px-3 py-1 rounded-xl ${
                  paymentMethod !== 'cash'
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {paymentMethod !== 'cash'
                  ? `${MOBILE_MONEY_PROVIDERS.find((provider) => provider.id === paymentMethod)?.label} ${text.selected}`
                  : text.choose}
              </span>
            </div>
          </div>

          <div
            onClick={() => setPaymentMethod('cash')}
            className={`p-5 rounded-3xl border-2 transition-all cursor-pointer relative flex flex-col justify-between ${
              paymentMethod === 'cash'
                ? 'bg-emerald-50/50 border-emerald-600 shadow-md shadow-emerald-600/10'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-slate-900 leading-tight">
                      {text.payOnDelivery}
                    </h2>
                    <span className="text-xs font-bold text-emerald-700">
                      {text.cashOnDelivery}
                    </span>
                  </div>
                </div>

                <input
                  type="radio"
                  name="payment_choice"
                  checked={paymentMethod === 'cash'}
                  onChange={() => setPaymentMethod('cash')}
                  className="w-4 h-4 text-emerald-600"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600">
                {text.cashDescription}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <span
                className={`text-xs font-bold px-3 py-1 rounded-xl ${
                  paymentMethod === 'cash'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {paymentMethod === 'cash' ? text.selected : text.choose}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80">
          <label className="block text-xs font-bold text-slate-800 mb-1.5">
            {text.specialNotes}
          </label>
          <input
            type="text"
            value={specialNotes}
            onChange={(e) => setSpecialNotes(e.target.value)}
            placeholder={text.notesPlaceholder}
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2">
            {text.breakdown}
          </h2>

          <div className="flex justify-between items-center text-sm font-bold text-slate-700">
            <span>{text.foodCost}</span>
            <span className="font-black text-slate-900">
              TSh {formatTsh(cartSubtotal)}
            </span>
          </div>

          <div className="flex justify-between items-center text-sm font-bold text-slate-700">
            <span>{text.delivery}</span>
            <span className="font-black text-slate-900">
              {cartFee === 0
                ? text.free
                : `TSh ${formatTsh(cartFee)}`}
            </span>
          </div>

          <div className="flex justify-between items-center text-sm font-bold text-slate-700">
            <span>{text.onlineFee}</span>
            <span className="font-black text-slate-900">{text.none}</span>
          </div>

          <div className="pt-3 border-t-2 border-dashed border-slate-200 flex justify-between items-center">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase block">
                {text.grandTotal}
              </span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">
                {text.total}
              </span>
            </div>
            <span className="text-2xl sm:text-3xl font-black text-amber-600">
              TSh {formatTsh(grandTotal)}
            </span>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={isProcessing || cart.length === 0}
              className={`flex-1 py-4 px-6 rounded-2xl font-black text-base transition-all shadow-lg flex items-center justify-center gap-2 ${
                isProcessing || cart.length === 0
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white shadow-emerald-600/25'
              }`}
            >
              {isProcessing ? (
                <span>{text.sending}</span>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>
                    {paymentMethod !== 'cash'
                      ? text.paidPlaceOrder
                      : text.placeOrder}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              className="py-4 px-6 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-all"
            >
              {text.cancel}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
