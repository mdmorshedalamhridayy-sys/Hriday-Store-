import React from 'react';
import { Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';

const heroImage = '/src/assets/images/hriday_store_hero_1779931864495.png';

interface HeroProps {
  onShopNow: () => void;
}

export default function Hero({ onShopNow }: HeroProps) {
  return (
    <div className="relative m-4 md:m-6 bg-gradient-to-br from-bangla-green to-[#004d39] rounded-3xl overflow-hidden py-12 md:py-16 shadow-lg border border-white/10 text-white animate-fade-in" id="hero-banner">
      {/* Absolute Decorative Rickshaw elements */}
      <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none rickshaw-pattern w-1/3" id="decorative-bg"></div>
      
      {/* Cultural absolute glow circles */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-bangla-red opacity-10 rounded-full -mr-20 -mt-20 border-8 border-white border-opacity-10"></div>
      <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-bangla-gold opacity-15 rounded-full -mb-10 blur-xl"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative grid grid-cols-1 lg:grid-cols-2 gap-12 items-center" id="hero-grid">
        {/* Left cultural text */}
        <div className="space-y-6" id="hero-lead-text">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-bold text-bangla-gold" id="welcome-badge">
            <Sparkles className="w-4 h-4 text-bangla-gold animate-bounce" />
            <span>বাংলাদেশি ঐতিহ্যবাহী অনলাইন হাব • Celebrating Heritage</span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-black text-white leading-[1.15]" id="hero-heading">
            ঐতিহ্যের স্পর্শে <br />
            <span className="text-bangla-gold font-sans font-extrabold">হৃদয় ছোঁয়া</span> কেনাকাটা
          </h2>
          
          <p className="text-base sm:text-lg font-sans font-medium text-white/90 leading-relaxed max-w-lg" id="hero-subtitle">
            Premium handloom Jamdani, pure silk, handcrafted terracotta, designer Panjabi, and pure Sundarban honey. Sourced directly from local artisans across Bangladesh to your doorstep.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-2" id="hero-cta-group">
            <button
              onClick={onShopNow}
              className="flex items-center justify-center gap-2 bg-bangla-red hover:bg-[#d61d32] text-white text-base font-bold px-8 py-4 rounded-xl shadow-lg hover:shadow-red-900/20 transition-all group cursor-pointer"
              id="hero-primary-btn"
            >
              <span>পণ্যসমূহ দেখুন (Explore Shop)</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onShopNow}
              className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white text-base font-semibold px-8 py-4 rounded-xl border border-white/20 transition-all cursor-pointer"
              id="hero-secondary-btn"
            >
              <ShoppingBag className="w-5 h-5 text-bangla-gold" />
              <span>জনপ্রিয় ক্যাটাগরি (Popular)</span>
            </button>
          </div>

          {/* Core features badges for Bangladesh culture */}
          <div className="grid grid-cols-3 gap-4 pt-6 text-center border-t border-white/10" id="trust-badges">
            <div id="badge-handmade" className="p-2.5 bg-white/5 rounded-lg border border-white/5">
              <span className="block text-lg sm:text-2xl font-bold text-bangla-gold font-serif">১০০%</span>
              <span className="text-[10px] sm:text-xs text-white/80 uppercase font-sans font-bold">খাঁটি দেশী পণ্য</span>
            </div>
            <div id="badge-artisans" className="p-2.5 bg-white/5 rounded-lg border border-white/5">
              <span className="block text-lg sm:text-2xl font-bold text-bangla-red font-serif">৫০০+</span>
              <span className="text-[10px] sm:text-xs text-white/80 uppercase font-sans font-bold">দক্ষ কারিগর</span>
            </div>
            <div id="badge-shipping" className="p-2.5 bg-white/5 rounded-lg border border-white/5">
              <span className="block text-lg sm:text-2xl font-bold text-bangla-gold font-serif">দ্রুত</span>
              <span className="text-[10px] sm:text-xs text-white/80 uppercase font-sans font-bold">সারাদেশে ডেলিভারি</span>
            </div>
          </div>
        </div>

        {/* Right high-fidelity banner image */}
        <div className="relative" id="hero-image-gallery">
          {/* Wave border */}
          <div className="absolute -inset-1.5 bg-gradient-to-r from-bangla-green via-bangla-gold to-bangla-red rounded-2xl blur opacity-35 animate-[pulse_3s_infinite]" id="glow-blur"></div>
          <div className="relative bg-white/10 p-2 rounded-2xl shadow-2xl border border-white/15 backdrop-blur-sm" id="image-frame">
            <img
              src={heroImage}
              alt="Hriday Store Bangla Heritage Illustration Collection"
              referrerPolicy="no-referrer"
              className="w-full h-auto rounded-xl object-cover hover:scale-[1.01] transition-transform duration-500"
              id="generated-hero-image"
            />
            {/* Overlay Rickshaw Art Tag */}
            <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-sm shadow-md py-2.5 px-4 rounded-xl border-l-[4px] border-l-bangla-gold flex items-center gap-2.5" id="rickshaw-watermark">
              <span className="w-2.5 h-2.5 bg-bangla-green rounded-full animate-ping"></span>
              <span className="text-xs font-bold text-gray-800">
                রিকশা আর্ট ও ঐতিহ্যবাহী হস্তশিল্প
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
