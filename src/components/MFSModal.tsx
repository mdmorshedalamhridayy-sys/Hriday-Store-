import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, CreditCard, KeyRound, AlertCircle, Smartphone } from 'lucide-react';

interface MFSModalProps {
  isOpen: boolean;
  onClose: () => void;
  method: 'bKash' | 'Nagad' | 'Rocket';
  amount: number;
  onPaymentSuccess: (transactionId: string) => void;
}

export default function MFSModal({ isOpen, onClose, method, amount, onPaymentSuccess }: MFSModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Number entry, 2: OTP Entry, 3: PIN Entry
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(120);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setPhone('');
      setOtp('');
      setPin('');
      setError('');
      setLoading(false);
      setCountdown(120);
    }
  }, [isOpen]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 2 && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((c) => c - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  if (!isOpen) return null;

  // Custom visual theme styling variables per method
  const theme = {
    bKash: {
      color: 'bg-[#e2125d]',
      text: 'text-[#e2125d]',
      border: 'border-[#e2125d]',
      hover: 'hover:bg-[#c11050]',
      lightBg: 'bg-[#fdf0f4]',
      logo: 'bKash',
      accentColor: '#e2125d',
    },
    Nagad: {
      color: 'bg-[#f61a29]',
      text: 'text-[#f61a29]',
      border: 'border-[#f61a29]',
      hover: 'hover:bg-[#d81624]',
      lightBg: 'bg-[#fef1f1]',
      logo: 'Nagad',
      accentColor: '#f61a29',
    },
    Rocket: {
      color: 'bg-[#8c2d19]',
      text: 'text-[#8c2d19]',
      border: 'border-[#8c2d19]',
      hover: 'hover:bg-[#732414]',
      lightBg: 'bg-[#f9f1f0]',
      logo: 'Rocket',
      accentColor: '#8c2d19',
    },
  }[method];

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const regex = /^(?:\+88|88)?(01[3-9]\d{8})$/;
    if (!regex.test(phone)) {
      setError('সঠিক ১১-ডিজিটের মোবাইল নাম্বার লিখুন (যেমন: 01712345678)');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(2);
    }, 1200);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otp.length !== 6) {
      setError('অবশ্যই ৬ ডিজিটের ভেরিফিকেশন কোড (OTP) লিখুন');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(3);
    }, 1000);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (pin.length < 4 || pin.length > 5) {
      setError('সঠিক ৪ বা ৫ ডিজিটের ওয়ালেট পিন লিখুন');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // Generate authentic-looking TxID
      const prefix = { bKash: 'BKX', Nagad: 'NGD', Rocket: 'RCK' }[method];
      const randomPart = Math.random().toString(36).substring(2, 9).toUpperCase();
      const txId = `${prefix}${randomPart}`;
      onPaymentSuccess(txId);
    }, 1800);
  };

  const handleAutoFillOtp = () => {
    setOtp('584920');
  };

  const handleAutoFillPin = () => {
    setPin('55829');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" id="mfs-portal">
      <div className="relative w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl border border-gray-100" id="mfs-dialog">
        
        {/* Gateway Branding Header */}
        <div className={`${theme.color} text-white p-6 flex items-center justify-between`} id="mfs-dialog-header">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-6 h-6 animate-pulse" />
            <div>
              <h3 className="font-serif text-xl font-bold tracking-wide">
                {theme.logo} <span className="text-white/90">পে গেটওয়ে</span>
              </h3>
              <p className="text-[10px] text-white/75 uppercase tracking-wider font-mono font-bold">
                Simulated Secure payment MFS
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-full transition-colors"
            id="close-mfs-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Stepper Bar */}
        <div className="flex items-center justify-around border-b border-gray-100 bg-gray-50 text-[11px] font-bold text-gray-500 py-3 px-4">
          <span className={`flex items-center gap-1 ${step >= 1 ? theme.text : ''}`}>
            ১. ওয়ালেট নম্বর
          </span>
          <span className="text-gray-300">➔</span>
          <span className={`flex items-center gap-1 ${step >= 2 ? theme.text : ''}`}>
            ২. ভেরিফিকেশন (OTP)
          </span>
          <span className="text-gray-300">➔</span>
          <span className={`flex items-center gap-1 ${step >= 3 ? theme.text : ''}`}>
            ৩. পিন নম্বর (PIN)
          </span>
        </div>

        {/* Body panel */}
        <div className="p-6 space-y-5" id="mfs-dialog-body">
          {/* Order info summary */}
          <div className={`${theme.lightBg} border ${theme.border} border-dashed px-4 py-3.5 rounded-xl flex justify-between items-center`} id="mfs-info">
            <div>
              <span className="text-xs text-gray-500 font-medium">প্রদেয় অর্থ (Total Payable):</span>
              <p className="text-lg font-mono font-extrabold text-gray-800 mt-0.5">৳ {amount.toLocaleString()} BDT</p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 bg-green-100 text-green-850 text-[10px] font-bold px-2 py-1 rounded-full border border-green-200">
                <ShieldCheck className="w-3 h-3" />
                ১২৮-বিট এনক্রিপ্টেড
              </span>
            </div>
          </div>

          {/* Validation Errors messages */}
          {error && (
            <div className="flex items-start gap-2 text-xs bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg animate-shake" id="mfs-error">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: MOBILE NUMBER */}
          {step === 1 && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4" id="mfs-form-step-1">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  আপনার {theme.logo} মোবাইল অ্যাকাউন্ট নাম্বার প্রবেশ করান:
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    autoFocus
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg font-mono text-base font-bold tracking-widest focus:ring-2 focus:ring-opacity-20 focus:outline-none"
                    style={{ '--tw-ring-color': theme.accentColor } as React.CSSProperties}
                    id="mfs-phone-input"
                  />
                  <Smartphone className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
                </div>
                <p className="text-[10px] text-gray-400">
                  এই নাম্বারে একটি ৬ ডিজিটের এককালীন ভেরিফিকেশন কোড (OTP) পাঠানো হবে।
                </p>
              </div>

              <div className="flex gap-2 text-xs text-amber-800 bg-amber-50 px-3 py-2.5 border border-amber-200 rounded-lg">
                <Smartphone className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                <span>
                  <strong>সিমুলেশন টিপস:</strong> আপনি দেশের যেকোনো ১১ ডিজিটের মোবাইল নাম্বার ব্যবহার করে পরবর্তী ধাপে যেতে পারেন।
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full ${theme.color} ${theme.hover} text-white font-bold py-3.5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50`}
                id="mfs-submit-1"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span>পরবর্তী ধাপে যান (Next)</span>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: SIMULATED OTP */}
          {step === 2 && (
            <form onSubmit={handleOtpSubmit} className="space-y-4" id="mfs-form-step-2">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-semibold text-gray-700">
                    ৬ ডিজিটের ওটিপি (OTP) ভেরিফিকেশন কোড দিন:
                  </label>
                  <span className="text-[11px] font-mono text-gray-400 font-bold">
                    {Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    maxLength={6}
                    placeholder="******"
                    autoFocus
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg font-mono text-center text-lg font-bold tracking-[8px] focus:ring-2 focus:ring-opacity-20 focus:outline-none"
                    style={{ '--tw-ring-color': theme.accentColor } as React.CSSProperties}
                  />
                  <KeyRound className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
                </div>
                <div className="flex justify-between items-center text-[10px] text-gray-400">
                  <span>মোবাইল: +880 {phone.slice(-10)}</span>
                  <button 
                    type="button" 
                    onClick={handleAutoFillOtp}
                    className={`${theme.text} hover:underline font-bold`}
                    id="otp-autofill-btn"
                  >
                    কোড অটো-ফিল করুন (Auto-Fill)
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full ${theme.color} ${theme.hover} text-white font-bold py-3.5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50`}
                id="mfs-submit-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span>কোড ওটিপি যাচাই করুন`</span>
                )}
              </button>
            </form>
          )}

          {/* STEP 3: WALLET PIN */}
          {step === 3 && (
            <form onSubmit={handlePinSubmit} className="space-y-4" id="mfs-form-step-3">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  আপনার {theme.logo} অ্যাকাউন্টের পিন (PIN) লিখুন:
                </label>
                <div className="relative">
                  <input
                    type="password"
                    maxLength={5}
                    placeholder="•••••"
                    autoFocus
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg font-mono text-center text-xl font-bold tracking-[8px] focus:ring-2 focus:ring-opacity-20 focus:outline-none"
                    style={{ '--tw-ring-color': theme.accentColor } as React.CSSProperties}
                  />
                  <ShieldCheck className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
                </div>
                <div className="flex justify-between items-center text-[10px] text-gray-400">
                  <span>পিন সুরক্ষার জন্য কাউকে শেয়ার করবেন না।</span>
                  <button 
                    type="button" 
                    onClick={handleAutoFillPin}
                    className={`${theme.text} hover:underline font-bold`}
                    id="pin-autofill-btn"
                  >
                    পিন অটো-ফিল করুন (Auto-Fill)
                  </button>
                </div>
              </div>

              <div className="text-xs bg-gray-50 text-gray-500 p-3 rounded-lg border leading-tight">
                <strong>নিরাপত্তা নোটিশ:</strong> এটি একটি সম্পূর্ণ নিরাপদ সিমুলেটেড পেমেন্ট ব্যবস্থা। আপনার মূল পিন বা অর্থ কোনোটাই কর্তন বা সংগৃহীত হচ্ছে না।
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full ${theme.color} ${theme.hover} text-white font-bold py-3.5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50`}
                id="mfs-submit-3"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span>টাকা পেমেন্ট নিশ্চিত করুন (Confirm)</span>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footer info lock */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-center gap-2 border-t border-gray-100" id="mfs-dialog-footer">
          <ShieldCheck className="w-4 h-4 text-green-600" />
          <span className="text-[10px] text-gray-500 font-bold uppercase font-mono tracking-wider">
            Verified SECURE by Bangladesh MFS Standard
          </span>
        </div>

      </div>
    </div>
  );
}
