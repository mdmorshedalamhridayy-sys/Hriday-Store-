import React, { useState } from 'react';
import { X, Lock, Mail, User, Phone, MapPin, Sparkles, Key } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (token: string, user: any) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const url = activeTab === 'login' ? '/api/auth/login' : '/api/auth/register';
    const payload = activeTab === 'login' 
      ? { email, password } 
      : { name, email, password, phone, address };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication processing failed');
      }

      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error executing request. Check details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" id="auth-portal">
      <div className="relative w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl border border-gray-150 flex flex-col" id="auth-dialog-card">
        
        {/* Absolute Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-gray-450 hover:text-gray-700 bg-gray-50 border p-1 rounded-full cursor-pointer hover:scale-105 transition-all"
          id="close-auth-btn"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Traditional cultural banner on top */}
        <div className="bg-bangla-green p-6 text-white text-center space-y-2 relative" id="auth-top-banner">
          <div className="absolute inset-0 opacity-10 pointer-events-none rickshaw-pattern"></div>
          <h3 className="text-xl font-serif font-black tracking-wide flex items-center justify-center gap-1">
            <Sparkles className="w-5 h-5 text-bangla-gold animate-pulse" />
            হৃদয় স্টোরে স্বাগতম!
          </h3>
          <p className="text-xs text-white/80">
            {activeTab === 'login' ? 'অ্যাকাউন্টে লগইন করে নিরাপদে কেনাকাটা করুন' : 'নতুন অ্যাকাউন্ট তৈরি করে অংশ হোন ঐতিহ্যের'}
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex border-b border-gray-100 bg-gray-50 text-xs font-bold font-sans text-gray-500" id="auth-tab-row">
          <button
            onClick={() => { setActiveTab('login'); setError(''); }}
            className={`flex-1 py-3 text-center transition-all cursor-pointer ${
              activeTab === 'login' ? 'bg-white text-bangla-green border-t-2 border-t-bangla-green' : 'hover:bg-gray-100'
            }`}
            id="auth-tab-login"
          >
            লগইন (Log In)
          </button>
          <button
            onClick={() => { setActiveTab('register'); setError(''); }}
            className={`flex-1 py-3 text-center transition-all cursor-pointer ${
              activeTab === 'register' ? 'bg-white text-bangla-green border-t-2 border-t-bangla-green' : 'hover:bg-gray-100'
            }`}
            id="auth-tab-register"
          >
            নিবন্ধন করুন (Register)
          </button>
        </div>

        {/* Form Body panel */}
        <div className="p-6 space-y-4" id="auth-body">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-lg leading-snug">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" id="auth-form-submit">
            
            {/* REGISTER ONLY: Name */}
            {activeTab === 'register' && (
              <div className="space-y-1.5" id="reg-name-row">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">নাম (Full Name) *</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="যেমন: Morshed Alam"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-bangla-green focus:outline-none focus:border-transparent"
                  />
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                </div>
              </div>
            )}

            {/* Email (Applicable to both) */}
            <div className="space-y-1.5" id="auth-email-row">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">ইমেইল (Email Address) *</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="যেমন: hriday@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-bangla-green focus:outline-none focus:border-transparent font-medium"
                />
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* Password (Applicable to both) */}
            <div className="space-y-1.5" id="auth-pass-row">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">পাসওয়ার্ড (Password) *</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  minLength={4}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-bangla-green focus:outline-none focus:border-transparent font-mono"
                />
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* REGISTER ONLY: Mobile Telephone */}
            {activeTab === 'register' && (
              <div className="space-y-1.5" id="reg-phone-row">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">মোবাইল নাম্বার (Mobile Phone)</label>
                <div className="relative">
                  <input
                    type="tel"
                    placeholder="যেমন: 017XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-bangla-green focus:outline-none focus:border-transparent font-mono"
                  />
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                </div>
              </div>
            )}

            {/* REGISTER ONLY: Courier Delivery Address */}
            {activeTab === 'register' && (
              <div className="space-y-1.5" id="reg-addr-row">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">ডেলিভারি ঠিকানা (Courier Delivery Address)</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="যেমন: House 12, Road 4, Banani, Dhaka"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-bangla-green focus:outline-none focus:border-transparent"
                  />
                  <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                </div>
              </div>
            )}

            {/* Submit button Trigger */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-bangla-green hover:bg-bangla-green-hover text-white text-xs font-bold py-3.5 rounded-lg shadow-sm hover:shadow transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              id="auth-submit-btn"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>{activeTab === 'login' ? 'লগইন করুন (Sign In)' : 'নিবন্ধন সম্পন্ন করুন (Sign Up)'}</span>
              )}
            </button>
          </form>



        </div>
      </div>
    </div>
  );
}
