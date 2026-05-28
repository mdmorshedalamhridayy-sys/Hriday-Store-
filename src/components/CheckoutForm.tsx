import React, { useState } from 'react';
import { ShoppingBag, Truck, CreditCard, ShieldCheck, User, Phone, MapPin, ArrowLeft, Tag, Gift } from 'lucide-react';
import { CartItem } from '../types';

interface CheckoutFormProps {
  cart: CartItem[];
  totalAmount: number;
  onBackToCart: () => void;
  onPlaceOrder: (details: {
    address: string;
    phone: string;
    paymentMethod: 'bKash' | 'Nagad' | 'Rocket' | 'Cash on Delivery';
    paymentStatus: 'Pending' | 'Paid';
    transactionId?: string;
    senderPhone?: string;
    totalAmount?: number;
  }) => void;
  onTriggerMFS: (method: 'bKash' | 'Nagad' | 'Rocket', finalAmount?: number) => void;
  globalSettings?: any;
}

// Common Bangladeshi divisions for authentic shipping lists
const DIVISIONS = [
  'Dhaka (ঢাকা)',
  'Chittagong (চট্টগ্রাম)',
  'Sylhet (সিলেট)',
  'Rajshahi (রাজশাহী)',
  'Khulna (খুলনা)',
  'Barisal (বরিশাল)',
  'Rangpur (রংপুর)',
  'Mymensingh (ময়মনসিংহ)'
];

export default function CheckoutForm({
  cart,
  totalAmount,
  onBackToCart,
  onPlaceOrder,
  onTriggerMFS,
  globalSettings
}: CheckoutFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState(DIVISIONS[0]);
  const [streetAddress, setStreetAddress] = useState('');
  
  // Dynamic default payment method selecting the first enabled gateway
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Rocket' | 'Cash on Delivery'>(() => {
    if (globalSettings?.activeGateways) {
      if (globalSettings.activeGateways.bKash !== false) return 'bKash';
      if (globalSettings.activeGateways.Nagad !== false) return 'Nagad';
      if (globalSettings.activeGateways.Rocket !== false) return 'Rocket';
      if (globalSettings.activeGateways['Cash on Delivery'] !== false) return 'Cash on Delivery';
    }
    return 'bKash';
  });

  const [phoneError, setPhoneError] = useState('');
  const [addressError, setAddressError] = useState('');

  // Promo Code States
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [discountPct, setDiscountPct] = useState(0);
  const [promoError, setPromoError] = useState('');

  // Manual Payment States
  const [paymentType, setPaymentType] = useState<'automated' | 'manual'>('automated');
  const [manualSenderPhone, setManualSenderPhone] = useState('');
  const [manualTxId, setManualTxId] = useState('');
  const [manualError, setManualError] = useState('');

  // Auto-switch payment method if selected one gets soft-disabled by administrator
  React.useEffect(() => {
    if (globalSettings?.activeGateways) {
      const g = globalSettings.activeGateways;
      if (paymentMethod === 'bKash' && g.bKash === false) {
        if (g.Nagad !== false) setPaymentMethod('Nagad');
        else if (g.Rocket !== false) setPaymentMethod('Rocket');
        else if (g['Cash on Delivery'] !== false) setPaymentMethod('Cash on Delivery');
      } else if (paymentMethod === 'Nagad' && g.Nagad === false) {
        if (g.bKash !== false) setPaymentMethod('bKash');
        else if (g.Rocket !== false) setPaymentMethod('Rocket');
        else if (g['Cash on Delivery'] !== false) setPaymentMethod('Cash on Delivery');
      } else if (paymentMethod === 'Rocket' && g.Rocket === false) {
        if (g.bKash !== false) setPaymentMethod('bKash');
        else if (g.Nagad !== false) setPaymentMethod('Nagad');
        else if (g['Cash on Delivery'] !== false) setPaymentMethod('Cash on Delivery');
      } else if (paymentMethod === 'Cash on Delivery' && g['Cash on Delivery'] === false) {
        if (g.bKash !== false) setPaymentMethod('bKash');
        else if (g.Nagad !== false) setPaymentMethod('Nagad');
        else if (g.Rocket !== false) setPaymentMethod('Rocket');
      }
    }
  }, [globalSettings, paymentMethod]);

  // Read dynamic courier shipment fees
  const onlineShipping = globalSettings?.shippingCosts?.online !== undefined ? Number(globalSettings.shippingCosts.online) : 60;
  const codShipping = globalSettings?.shippingCosts?.cod !== undefined ? Number(globalSettings.shippingCosts.cod) : 120;
  const shippingCost = paymentMethod === 'Cash on Delivery' ? codShipping : onlineShipping;
  
  const discountAmount = Math.round(totalAmount * (discountPct / 100));
  const grandTotal = totalAmount - discountAmount + shippingCost;

  const handleApplyPromo = () => {
    setPromoError('');
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    // Check dynamic promo codes list
    if (globalSettings?.promoCodes && Array.isArray(globalSettings.promoCodes)) {
      const dynamicMatch = globalSettings.promoCodes.find(
        (p: any) => p.code.toUpperCase() === code && p.active
      );
      if (dynamicMatch) {
        setAppliedPromo(dynamicMatch.code);
        setDiscountPct(dynamicMatch.discount);
        return;
      }
    }

    // Fallbacks
    if (code === 'BOISHAKHI25') {
      setAppliedPromo('BOISHAKHI25');
      setDiscountPct(25);
    } else if (code === 'HERITAGE10') {
      setAppliedPromo('HERITAGE10');
      setDiscountPct(10);
    } else {
      setPromoError('অকার্যকর বা নিষ্ক্রিয় প্রমোকোড! (Invalid or inactive discount coupon!)');
      setAppliedPromo('');
      setDiscountPct(0);
    }
  };

  const handleRemovePromo = () => {
    setPromoInput('');
    setAppliedPromo('');
    setDiscountPct(0);
    setPromoError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError('');
    setAddressError('');
    setManualError('');

    // Form parameter validation
    const bdPhoneRegex = /^(?:\+88|88)?(01[3-9]\d{8})$/;
    if (!bdPhoneRegex.test(phone)) {
      setPhoneError('১২ ডিজিট সমৃদ্ধ সঠিক সচল বাংলাদেশী মোবাইল দিন (যেমন: 01712345678)');
      return;
    }

    if (streetAddress.trim().length < 8) {
      setAddressError('দয়া করে আপনার পূর্ণাঙ্গ ঠিকানা প্রদান করুন (পূর্ণ বাড়ি/রোড/এলাকা)');
      return;
    }

    const fullAddress = `${streetAddress.trim()}, Division: ${division}, Bangladesh`;

    if (paymentMethod === 'Cash on Delivery') {
      // Cash on delivery is immediate
      onPlaceOrder({
        address: fullAddress,
        phone,
        paymentMethod,
        paymentStatus: 'Pending',
        totalAmount: grandTotal
      });
    } else if (paymentType === 'manual') {
      // Validate manual fields
      if (!manualSenderPhone || !bdPhoneRegex.test(manualSenderPhone)) {
        setManualError('দয়া করে আপনার সঠিক ১১-ডিজিটের পেমেন্ট মোবাইল নম্বরটি দিন (sender number)');
        return;
      }
      if (!manualTxId.trim() || manualTxId.trim().length < 4) {
        setManualError('দয়া করে সঠিক ট্রানজেকশন আইডি (Transaction ID) প্রদান করুন।');
        return;
      }

      onPlaceOrder({
        address: fullAddress,
        phone,
        paymentMethod,
        paymentStatus: 'Pending',
        transactionId: manualTxId.trim().toUpperCase(),
        senderPhone: manualSenderPhone.trim(),
        totalAmount: grandTotal
      });
    } else {
      // Direct payment triggers simulated bKash/Nagad/Rocket modals
      onTriggerMFS(paymentMethod, grandTotal);
      // Wait, we will save these shipping details inside calling scope in App parent state
      (window as any).pendingCheckoutDetails = {
        address: fullAddress,
        phone,
        paymentMethod,
        totalAmount: grandTotal
      };
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4" id="checkout-container">
      {/* Back button link */}
      <button
        onClick={onBackToCart}
        className="inline-flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-bangla-green mb-6 cursor-pointer"
        id="back-to-cart-lnk"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>কার্টে ফিরে যান (Back to Cart)</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="checkout-grid">
        
        {/* Left Side: Delivery details Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6" id="checkout-ship-form">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5" id="ship-details-card">
            <h3 className="text-lg font-bold font-serif text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
              <Truck className="w-5 h-5 text-bangla-green" />
              শিপিং ও ডেলিভারি তথ্য (Delivery Info)
            </h3>

            {/* Recipient Full Name */}
            <div className="space-y-2" id="input-recipient-name">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                গ্রাহকের নাম (Recipient Name) *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="যেমন: মোরশেদ আলম"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-bangla-green focus:border-transparent transition-all"
                />
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* Recipient Phone with Bangladesh specific validations */}
            <div className="space-y-2" id="input-recipient-phone">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                মোবাইল নাম্বার (Mobile Number) *
              </label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  placeholder="যেমন: 017XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\s/g, ''))}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-bangla-green focus:border-transparent transition-all"
                />
                <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
              </div>
              {phoneError && (
                <p className="text-xs text-bangla-red font-semibold">{phoneError}</p>
              )}
            </div>

            {/* Divison Selector */}
            <div className="space-y-2" id="input-recipient-division">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                বিভাগ (Division) *
              </label>
              <select
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-bangla-green focus:border-transparent transition-all"
              >
                {DIVISIONS.map((div) => (
                  <option key={div} value={div}>
                    {div}
                  </option>
                ))}
              </select>
            </div>

            {/* Detailed Street Address */}
            <div className="space-y-2" id="input-recipient-street">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                পূর্ণ ঠিকানা (Full Street Address & Area) *
              </label>
              <div className="relative">
                <textarea
                  required
                  rows={3}
                  placeholder="যেমন: বাসা #১২, রোড #০৪, ধানমণ্ডি, ঢাকা"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-bangla-green focus:border-transparent transition-all"
                ></textarea>
                <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
              </div>
              {addressError && (
                <p className="text-xs text-bangla-red font-semibold">{addressError}</p>
              )}
            </div>
          </div>

          {/* Secure Payment Gateway Selector */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5" id="pmet-details-card">
            <h3 className="text-lg font-bold font-serif text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-bangla-green" />
              পেমেন্ট পদ্ধতি নির্বাচন করুন (Payment Option)
            </h3>

            {/* Radio Selectors grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="payment-gateways-grid">
              
              {/* bKash Radio */}
              {(globalSettings?.activeGateways ? globalSettings.activeGateways.bKash !== false : true) && (
                <label 
                  className={`relative flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer hover:border-[#e2125d]/50 transition-all ${
                    paymentMethod === 'bKash' ? 'bg-[#fdf0f4] border-[#e2125d] text-[#e2125d]' : 'bg-white border-gray-100 text-gray-700'
                  }`}
                  id="label-pm-bkash"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bKash"
                    checked={paymentMethod === 'bKash'}
                    onChange={() => setPaymentMethod('bKash')}
                    className="absolute right-4 top-4 text-[#e2125d] focus:ring-[#e2125d] w-4 h-4"
                  />
                  <div>
                    <span className="block font-bold text-sm">bKash (বিকাশ)</span>
                    <span className="text-[10px] text-gray-500 block mt-0.5">
                      {globalSettings?.gatewayDetails?.bKash?.discountText || '৬% ছাড়, ইনস্ট্যান্ট'}
                    </span>
                  </div>
                </label>
              )}
 
              {/* Nagad Radio */}
              {(globalSettings?.activeGateways ? globalSettings.activeGateways.Nagad !== false : true) && (
                <label 
                  className={`relative flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer hover:border-[#f61a29]/50 transition-all ${
                    paymentMethod === 'Nagad' ? 'bg-[#fef1f1] border-[#f61a29] text-[#f61a29]' : 'bg-white border-gray-100 text-gray-700'
                  }`}
                  id="label-pm-nagad"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Nagad"
                    checked={paymentMethod === 'Nagad'}
                    onChange={() => setPaymentMethod('Nagad')}
                    className="absolute right-4 top-4 text-[#f61a29] focus:ring-[#f61a29] w-4 h-4"
                  />
                  <div>
                    <span className="block font-bold text-sm">Nagad (নগদ)</span>
                    <span className="text-[10px] text-gray-500 block mt-0.5">
                      {globalSettings?.gatewayDetails?.Nagad?.discountText || 'সেকেন্ডে পেমেন্ট'}
                    </span>
                  </div>
                </label>
              )}
 
              {/* Rocket Radio */}
              {(globalSettings?.activeGateways ? globalSettings.activeGateways.Rocket !== false : true) && (
                <label 
                  className={`relative flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer hover:border-[#8c2d19]/50 transition-all ${
                    paymentMethod === 'Rocket' ? 'bg-[#f9f1f0] border-[#8c2d19] text-[#8c2d19]' : 'bg-white border-gray-100 text-gray-700'
                  }`}
                  id="label-pm-rocket"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Rocket"
                    checked={paymentMethod === 'Rocket'}
                    onChange={() => setPaymentMethod('Rocket')}
                    className="absolute right-4 top-4 text-[#8c2d19] focus:ring-[#8c2d19] w-4 h-4"
                  />
                  <div>
                    <span className="block font-bold text-sm">Rocket (রকেট)</span>
                    <span className="text-[10px] text-gray-500 block mt-0.5">
                      {globalSettings?.gatewayDetails?.Rocket?.discountText || 'ডাচ-বাংলা ব্যাংক'}
                    </span>
                  </div>
                </label>
              )}
 
              {/* Cash On Delivery Radio */}
              {(globalSettings?.activeGateways ? globalSettings.activeGateways['Cash on Delivery'] !== false : true) && (
                <label 
                  className={`relative flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer hover:border-bangla-green/55 transition-all ${
                    paymentMethod === 'Cash on Delivery' ? 'bg-green-50/50 border-bangla-green text-bangla-green' : 'bg-white border-gray-100 text-gray-700'
                  }`}
                  id="label-pm-cod"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Cash on Delivery"
                    checked={paymentMethod === 'Cash on Delivery'}
                    onChange={() => setPaymentMethod('Cash on Delivery')}
                    className="absolute right-4 top-4 text-bangla-green focus:ring-bangla-green w-4 h-4"
                  />
                  <div>
                    <span className="block font-bold text-sm">Cash on Delivery</span>
                    <span className="text-[10px] text-gray-400 block mt-0.5">
                      {globalSettings?.gatewayDetails?.['Cash on Delivery']?.discountText || 'কুরিয়ার ডেলিভারি চার্জপ্রযোজ্য'}
                    </span>
                  </div>
                </label>
              )}
 
            </div>
 
            {paymentMethod !== 'Cash on Delivery' && (
              <div className="bg-slate-50 p-2.5 rounded-xl border border-gray-150 grid grid-cols-2 gap-2 text-center text-xs font-bold font-sans">
                <button
                  type="button"
                  onClick={() => setPaymentType('automated')}
                  className={`py-2 px-3 rounded-lg transition-all cursor-pointer ${
                    paymentType === 'automated' 
                      ? 'bg-white shadow-sm text-bangla-green border border-gray-200' 
                      : 'text-gray-550 hover:text-gray-800'
                  }`}
                >
                  ⚡ স্বয়ংক্রিয় গেটওয়ে (Simulated Gateway)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentType('manual')}
                  className={`py-2 px-3 rounded-lg transition-all cursor-pointer ${
                    paymentType === 'manual' 
                      ? 'bg-white shadow-sm text-[#e2125d] border border-gray-200' 
                      : 'text-gray-550 hover:text-gray-800'
                  }`}
                >
                  ✍️ ম্যানুয়াল পেমেন্ট (Manual Send Money)
                </button>
              </div>
            )}

            {paymentMethod !== 'Cash on Delivery' && paymentType === 'manual' && (
              <div className="bg-orange-50/70 border border-orange-200 p-5 rounded-2xl space-y-4 animate-fade-in text-xs font-sans">
                <div className="space-y-1 text-left">
                  <h4 className="font-bold text-orange-950 text-sm flex items-center gap-1.5">
                    📥 ম্যানুয়াল {paymentMethod} পেমেন্ট নির্দেশাবলী (Payment Instructions)
                  </h4>
                  <p className="text-gray-700 leading-relaxed font-medium">
                    দয়া করে আমাদের প্রাতিষ্ঠানিক <strong>{paymentMethod} Personal</strong> নম্বরে মোট প্রদেয় অর্থ ৳<strong>{grandTotal.toLocaleString()} BDT</strong> সেন্ড মানি করুন।
                  </p>
                  <div className="bg-white/80 p-3.5 rounded-xl border border-orange-100 flex flex-col gap-1 sm:flex-row sm:justify-between sm:items-center font-bold font-mono text-xs">
                    <div>
                      <span className="text-[10px] text-gray-450 uppercase block font-sans tracking-wide">আমাদের {paymentMethod} নম্বর</span>
                      <span className="text-orange-900 text-sm">{globalSettings?.gatewayDetails?.[paymentMethod]?.personalNumber || '০১৭৮১-৯৭৭৬২৫'} (Personal)</span>
                    </div>
                    <div className="text-left sm:text-right mt-1.5 sm:mt-0">
                      <span className="text-[10px] text-gray-450 uppercase block font-sans tracking-wide">প্রদেয় সর্বমোট টাকা</span>
                      <span className="text-slate-800 text-sm">৳ {grandTotal.toLocaleString()} BDT</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-amber-850 bg-amber-100/40 p-2 rounded border border-amber-200 leading-normal">
                    * সেন্ড মানি করার পর যে নম্বর থেকে টাকা পাঠিয়েছেন (Sender Mobile) এবং বিকাশ/নগদ/রকেটের ফিরতি এসএমএস-এ প্রাপ্ত ট্রানজেকশন আইডিটি (TxID) নিচের বক্সে দিয়ে 'কুরিয়ার অর্ডার করুন' বাটনে চাপ দিন। একজন এডমিন পেমেন্ট যাচাই করে অর্ডারটি প্রসেসিং করবেন।
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                  <div className="space-y-1">
                    <label className="block font-bold text-gray-750">যে নম্বর থেকে টাকা পাঠিয়েছেন (Sender Mobile):</label>
                    <input
                      type="tel"
                      placeholder="01XXXXXXXXX"
                      value={manualSenderPhone}
                      onChange={(e) => setManualSenderPhone(e.target.value)}
                      className="w-full bg-white border border-gray-250 rounded-lg px-3 py-2.5 font-bold font-mono tracking-wider focus:outline-none focus:border-orange-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-bold text-gray-750">ফিরতি ট্রানজেকশন আইডি (Transaction ID - TxID):</label>
                    <input
                      type="text"
                      placeholder="যেমন: BKX5D7Y9A"
                      value={manualTxId}
                      onChange={(e) => setManualTxId(e.target.value)}
                      className="w-full bg-white border border-gray-255 rounded-lg px-3 py-2.5 font-extrabold font-mono tracking-widest text-slate-800 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal focus:outline-none focus:border-orange-400"
                    />
                  </div>
                </div>

                {manualError && (
                  <p className="text-xs text-red-600 font-bold bg-white border border-red-105 p-2.5 rounded-lg animate-shake text-left">{manualError}</p>
                )}
              </div>
            )}
 
            {/* Note depending on method */}
            <div className="text-xs bg-gray-50 text-gray-650 p-4 rounded-xl border leading-relaxed font-sans shadow-inner">
              {paymentMethod === 'Cash on Delivery' ? (
                <span>
                  <strong>ক্যাশ অন ডেলিভারি নোট:</strong> {globalSettings?.gatewayDetails?.['Cash on Delivery']?.note || 'পার্সেল হাতে পেয়ে ডেলিভারিম্যানকে মূল্য পরিশোধ করবেন।'} কুরিয়ার চার্জ ৳{shippingCost} BDT।
                </span>
              ) : (
                <span>
                  <strong>{paymentType === 'manual' ? 'ম্যানুয়াল পেমেন্ট যাচাই:' : 'ইনস্ট্যান্ট গেটওয়ে পেমেন্ট:'}</strong> {paymentType === 'manual' ? `আপনার সাবমিট করা ট্রানজেকশন আইডিটি অ্যাডমিন প্যানেলে ম্যানুয়ালি ভেরিফিকেশন করার পর অর্ডার সফলভাবে প্রসিড হবে। কুরিয়ার চার্জ ৳${shippingCost} BDT।` : (globalSettings?.gatewayDetails?.[paymentMethod]?.note || 'অর্ডার করার বোতাম চাপলে সুরক্ষিত পিন সিমুলেশন পপআপ খোলে ভেরিফিকেশন হবে এবং পেমেন্ট সম্পন্ন হবে।')}
                </span>
              )}
            </div>
          </div>
        </form>

        {/* Right Side: Order Summary sticky */}
        <div className="lg:col-span-5" id="checkout-sidebar">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm sticky top-28 space-y-6" id="summary-card">
            <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-1.5">
              <ShoppingBag className="w-5 h-5 text-bangla-green" />
              আপনার অর্ডারসমূহ (Order Summary)
            </h3>

            {/* Cart Items list */}
            <div className="max-h-60 overflow-y-auto divide-y divide-gray-100 pr-1 space-y-3" id="summary-items">
              {cart.map((item) => (
                <div key={item.productId} className="flex gap-3 py-3 items-center justify-between text-xs font-sans">
                  <div className="flex gap-2.5 items-center">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-10 h-10 rounded object-cover border border-gray-150"
                      referrerPolicy="no-referrer"
                    />
                    <div className="max-w-[140px]">
                      <p className="font-bold text-gray-900 truncate leading-snug">{item.name}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{item.quantity} পিস (pcs) × ৳ {item.price}</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-gray-900">৳ {(item.quantity * item.price).toLocaleString()}</span>
                </div>
              ))}
            </div>

            {/* Promo Code Campaign widget */}
            <div className="border-t border-gray-100 pt-4 space-y-3" id="payment-promo-section">
              <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-bangla-green" />
                উৎসব প্রমোকোড (Campaign Offers & Coupons)
              </span>

              {appliedPromo ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 flex items-center justify-between text-xs font-sans">
                  <div className="space-y-0.5">
                    <p className="font-bold flex items-center gap-1 text-emerald-950">
                      <Gift className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {appliedPromo} Applied!
                    </p>
                    <p className="text-[10px] text-emerald-700 font-bold leading-none">({discountPct}% উৎসবের বিশেষ ছাড় সঞ্চয় হয়েছে!)</p>
                  </div>
                  <button 
                    type="button" 
                    onClick={handleRemovePromo}
                    className="text-emerald-700 hover:text-red-750 hover:bg-white border border-emerald-200 hover:border-red-250 rounded px-2 py-0.5 text-[10px] font-bold cursor-pointer transition-all"
                  >
                    মুছুন (Remove)
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="যেমন: BOISHAKHI25"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono tracking-wide placeholder:font-sans focus:outline-none focus:border-bangla-green focus:bg-white"
                      id="promo-input-field"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
                      id="submit-promo-btn"
                    >
                      প্রয়োগ করুন
                    </button>
                  </div>
                  {promoError && (
                    <p className="text-[10px] font-bold text-red-650 leading-tight">{promoError}</p>
                  )}
                  {/* Preset Quick Coupon suggestions card */}
                  <div className="flex flex-wrap gap-1.5 pt-1 pb-0.5">
                    <button
                      type="button"
                      onClick={() => { setPromoInput('BOISHAKHI25'); setPromoError(''); }}
                      className="text-[10px] font-bold text-gray-550 border border-gray-200 hover:border-bangla-green rounded-md px-2 py-1 cursor-pointer transition-colors bg-white hover:bg-emerald-50"
                    >
                      BOISHAKHI25 <span className="text-[9px] text-bangla-green font-bold">(২৫% ছাড়)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPromoInput('HERITAGE10'); setPromoError(''); }}
                      className="text-[10px] font-bold text-gray-550 border border-gray-200 hover:border-bangla-green rounded-md px-2 py-1 cursor-pointer transition-colors bg-white hover:bg-emerald-50"
                    >
                      HERITAGE10 <span className="text-[9px] text-bangla-green font-bold">(১০% ছাড়)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Total Math calculations */}
            <div className="space-y-3 border-t border-gray-100 pt-4" id="pricing-tiers">
              <div className="flex justify-between text-sm text-gray-650">
                <span>পণ্যের মূল্য (Subtotal):</span>
                <span className="font-mono font-bold">৳ {totalAmount.toLocaleString()}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-emerald-800 font-bold bg-emerald-50/50 p-2 rounded-lg border border-dashed border-emerald-200 animate-fade-in">
                  <span className="flex items-center gap-1">
                    <Gift className="w-3.5 h-3.5 text-emerald-600" />
                    উৎসব ছাড় ({appliedPromo}):
                  </span>
                  <span className="font-mono">- ৳ {discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-650">
                <span>ডেলিভারি ফি (Delivery Charge):</span>
                <span className="font-mono font-bold">৳ {shippingCost}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#006A4E] border-t border-gray-100 pt-4">
                <span>সর্বমোট (Grand Total):</span>
                <span className="font-mono text-lg text-bangla-green">৳ {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            {/* Submit button Trigger */}
            <button
              onClick={() => {
                const form = document.getElementById('checkout-ship-form') as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              className="w-full bg-bangla-green hover:bg-bangla-green-hover text-white text-base font-bold py-4 rounded-xl shadow-lg hover:shadow-emerald-100 transition-all cursor-pointer flex items-center justify-center gap-2"
              id="confirm-checkout-btn"
            >
              <CreditCard className="w-5 h-5" />
              <span>
                {paymentMethod === 'Cash on Delivery' 
                  ? 'অর্ডার নিশ্চিত করুন (Confirm Order)' 
                  : `${paymentMethod}-এ পেমেন্ট করুন`
                }
              </span>
            </button>

            {/* Shield Check banner */}
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center pt-2">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span>Secure Checkout SSL Sim</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
