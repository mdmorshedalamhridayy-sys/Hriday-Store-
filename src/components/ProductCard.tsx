import React from 'react';
import { Star, ShoppingCart, Eye, Tag } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: any;
  product: Product;
  onViewDetail: (product: Product) => void;
  onAddToCart: (product: Product, e: any) => void;
}

export default function ProductCard({ product, onViewDetail, onAddToCart }: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;

  return (
    <div 
      onClick={() => onViewDetail(product)}
      className="bg-white rounded-2xl border border-gray-100 hover:border-bangla-gold/60 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col h-full group cursor-pointer relative"
      id={`product-card-${product.id}`}
    >
      {/* Category Tag on top left */}
      <div className="absolute top-3 left-3 z-10" id="category-badge">
        <span className="inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm text-bangla-green text-[10px] font-bold px-2.5 py-1 rounded-md shadow-sm border border-gray-100">
          <Tag className="w-2.5 h-2.5 text-bangla-red animate-pulse" />
          {product.category}
        </span>
      </div>

      {/* Product Image Stage */}
      <div className="relative aspect-square overflow-hidden bg-gray-50 flex items-center justify-center" id="img-stage">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          id={`product-img-${product.id}`}
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center" id="oos-shade">
            <span className="bg-bangla-red text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-white/20 uppercase tracking-wider">
              স্টক শেষ (Stock Out)
            </span>
          </div>
        )}
        {product.featured && !isOutOfStock && (
          <div className="absolute top-3 right-3 z-10" id="featured-tag">
            <span className="bg-bangla-red text-white font-bold text-[9px] uppercase px-2 py-1 rounded shadow-sm tracking-wider">
              BESTSELLER
            </span>
          </div>
        )}
      </div>

      {/* Main product meta */}
      <div className="p-4 flex-1 flex flex-col justify-between" id="card-meta">
        <div className="space-y-1.5" id="card-upper-meta">
          <div className="flex items-center gap-1 text-xs text-amber-500 font-bold" id="rating-row">
            <Star className="w-3.5 h-3.5 fill-current text-bangla-gold" />
            <span className="font-mono text-gray-700">{product.rating.toFixed(1)}</span>
            <span className="text-gray-300">•</span>
            <span className="text-[10px] text-gray-500 font-sans">{product.stock} টি স্টক আছে</span>
          </div>

          <h3 className="line-clamp-2 text-sm font-bold text-gray-900 group-hover:text-bangla-green transition-colors" id="card-title">
            {product.name}
          </h3>
        </div>

        {/* Lower Price and CTA row */}
        <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between" id="card-lower-meta">
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-sans block">দাম Price:</span>
            <span className="text-lg font-mono font-extrabold text-bangla-green">৳ {product.price.toLocaleString()}</span>
          </div>
          
          <div className="flex gap-1.5" id="card-btns">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewDetail(product);
              }}
              className="p-2 text-gray-400 hover:text-bangla-green hover:bg-green-50 rounded-lg border border-gray-200 hover:border-transparent transition-all"
              title="View Details"
              id={`detail-btn-${product.id}`}
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              disabled={isOutOfStock}
              onClick={(e) => onAddToCart(product, e)}
              className={`p-2 rounded-lg transition-all duration-200 flex items-center justify-center cursor-pointer ${
                isOutOfStock 
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                  : 'bg-bangla-gold hover:bg-bangla-gold-dark text-bangla-green hover:scale-105 active:scale-95 shadow-sm'
              }`}
              title="Add to Cart"
              id={`add-btn-${product.id}`}
            >
              <ShoppingCart className="w-4 h-4 text-bangla-green" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
