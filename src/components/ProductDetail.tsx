import { useState } from 'react';
import { X, Star, ShoppingCart, ShieldCheck, Truck, RefreshCw, Sparkles } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function ProductDetail({ product, onClose, onAddToCart }: ProductDetailProps) {
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const handleIncrement = () => {
    if (qty < product.stock) setQty(qty + 1);
  };

  const handleDecrement = () => {
    if (qty > 1) setQty(qty - 1);
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" id="product-detail-modal">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-gray-100 grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto" id="product-detail-card">
        
        {/* Absolute Close */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full shadow-md hover:scale-105 transition-all border border-gray-100 cursor-pointer"
          id="close-detail-modal-btn"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image Stage (Left side on desktop) */}
        <div className="bg-gray-50 p-6 flex items-center justify-center relative border-r border-gray-100" id="detail-img-stage">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-auto max-h-[400px] object-contain rounded-xl shadow-sm"
            id="detail-expanded-img"
          />
          {product.featured && (
            <span className="absolute top-6 left-6 inline-flex items-center gap-1 bg-yellow-450 border border-yellow-500 text-white font-serif text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              সেরা পণ্য
            </span>
          )}
        </div>

        {/* Product Meta details (Right side on desktop) */}
        <div className="p-8 flex flex-col justify-between space-y-6 bg-white" id="detail-meta-stage">
          <div className="space-y-4">
            {/* Category tag and info */}
            <div className="inline-flex items-center gap-1 bg-green-50 text-bangla-green px-3 py-1 rounded-full text-xs font-bold border border-green-100">
              {product.category}
            </div>

            {/* Title / Name */}
            <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-gray-900 leading-snug">
              {product.name}
            </h2>

            {/* Rating Indicator & Inventory stock count */}
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1 text-amber-500 font-bold bg-amber-50 px-2.5 py-1 rounded-md" id="detail-stars">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-mono">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-gray-300">|</span>
              <span className={`font-semibold ${isOutOfStock ? 'text-bangla-red' : 'text-gray-600'}`}>
                {isOutOfStock ? 'স্টক উপলব্ধ নেই (Sold Out)' : `স্টকে আছে (${product.stock} টি)`}
              </span>
            </div>

            {/* Price Box */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between" id="detail-price-box">
              <div>
                <span className="text-xs text-gray-400 font-bold block uppercase tracking-wider">দাম Price BDT:</span>
                <span className="text-3xl font-mono font-black text-bangla-green">৳ {product.price.toLocaleString()}</span>
              </div>
              <div className="text-right text-xs text-gray-500 font-bold">
                সারাদেশে ক্যাশ অন ডেলিভারি
              </div>
            </div>

            {/* Traditional detailed descriptions */}
            <div className="space-y-1.5" id="detail-description-section">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans block">পণ্য বিবরণী Product Description:</span>
              <p className="text-sm font-sans text-gray-600 leading-relaxed font-medium">
                {product.description}
              </p>
            </div>
          </div>

          {/* Checkout controls */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            {!isOutOfStock && (
              <div className="flex items-center gap-4" id="qty-stepper-row">
                <span className="text-xs font-bold uppercase text-gray-400">পরিমাণ Qty:</span>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50" id="detail-stepper">
                  <button
                    onClick={handleDecrement}
                    className="px-3 py-1.5 text-gray-600 hover:text-bangla-green font-bold text-lg hover:bg-gray-150 transition-colors cursor-pointer"
                    id="qty-decrement-btn"
                  >
                    -
                  </button>
                  <span className="px-4 font-mono font-bold text-gray-900 text-sm" id="qty-current-value">
                    {qty}
                  </span>
                  <button
                    onClick={handleIncrement}
                    className="px-3 py-1.5 text-gray-600 hover:text-bangla-green font-bold text-lg hover:bg-gray-150 transition-colors cursor-pointer"
                    id="qty-increment-btn"
                  >
                    +
                  </button>
                </div>
                {qty === product.stock && (
                  <span className="text-[11px] text-amber-600 font-bold font-sans">সর্বোচ্চ সীমা (Max Limit)</span>
                )}
              </div>
            )}

            {/* Cart Button */}
            <button
              disabled={isOutOfStock}
              onClick={() => {
                onAddToCart(product, qty);
                onClose();
              }}
              className={`w-full py-4 text-base font-bold rounded-xl text-white flex items-center justify-center gap-3 shadow-lg transition-all duration-300 ${
                isOutOfStock 
                  ? 'bg-gray-300 shadow-none cursor-not-allowed' 
                  : 'bg-bangla-green hover:bg-bangla-green-hover shadow-emerald-100 hover:scale-[1.01] cursor-pointer'
              }`}
              id="detail-add-to-cart-cta"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>{isOutOfStock ? 'স্টক শেষ (Out of Stock)' : 'কার্টে যোগ করুন (Add to Cart)'}</span>
            </button>

            {/* Reassurances column */}
            <div className="grid grid-cols-3 gap-2.5 pt-2 text-center text-[10px] font-bold text-gray-500" id="guarantees">
              <div className="flex flex-col items-center gap-1" id="guarantee-shipping">
                <Truck className="w-4 h-4 text-bangla-green" />
                <span>দ্রুত ডেলিভারি</span>
              </div>
              <div className="flex flex-col items-center gap-1" id="guarantee-support">
                <ShieldCheck className="w-4 h-4 text-bangla-gold-dark" />
                <span>১০০% নিরাপদ পে</span>
              </div>
              <div className="flex flex-col items-center gap-1" id="guarantee-returns">
                <RefreshCw className="w-4 h-4 text-bangla-red" />
                <span>সহজ রিটার্ন সুযোগ</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
