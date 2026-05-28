import { ShoppingBag, User, LayoutDashboard, LogOut, Search, Sparkles } from 'lucide-react';
import { CartItem, User as UserType } from '../types';

interface NavbarProps {
  user: UserType | null;
  cart: CartItem[];
  currentView: 'home' | 'shop' | 'cart' | 'admin' | 'orders';
  onNavigate: (view: 'home' | 'shop' | 'cart' | 'admin' | 'orders') => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  announcement?: string;
}

export default function Navbar({
  user,
  cart,
  currentView,
  onNavigate,
  onOpenAuth,
  onLogout,
  searchQuery,
  onSearchChange,
  announcement
}: NavbarProps) {
  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 bg-bangla-green text-white border-b-4 border-bangla-red shadow-md animate-fade-in" id="store-header">
      {/* Upper Cultural Ribbon */}
      <div className="bg-bangla-green-hover text-white/90 text-xs px-4 py-2 flex justify-between items-center border-b border-white/5" id="cultural-ribbon">
        <span className="flex items-center gap-1 font-sans text-left">
          <Sparkles className="w-3.5 h-3.5 text-bangla-gold animate-pulse" />
          {announcement || "Celebrating Bangladeshi Heritage • Traditional Saree, Panjabi & Handicrafts"}
        </span>
        <div className="flex gap-4 items-center">
          <span className="opacity-90 font-mono hidden sm:inline text-[11px]">ঢাকা GMT+6</span>
          <span className="h-3 w-[1px] bg-white opacity-20 hidden sm:inline"></span>
          <span>হেল্পলাইন: <strong>+880 1700-000000</strong></span>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between" id="navbar-main">
        {/* Brand Logo */}
        <div 
          onClick={() => onNavigate('home')} 
          className="cursor-pointer flex items-center gap-2"
          id="brand-logo"
        >
          <div className="w-10 h-10 rounded-full bg-bangla-red flex items-center justify-center border-2 border-white shadow-md">
            <span className="text-white font-serif text-xl font-bold">হৃ</span>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-serif font-extrabold text-white leading-none block">
              Hriday <span className="text-bangla-gold">Store</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-bangla-gold/90 font-bold font-sans mt-0.5">
              ঐতিহ্য ও আধুনিকতা
            </p>
          </div>
        </div>

        {/* Dynamic Search Controller */}
        {(currentView === 'home' || currentView === 'shop') && (
          <div className="hidden md:flex flex-1 max-w-md mx-8 relative" id="desktop-search-container">
            <input
              type="text"
              placeholder="পণ্য খুঁজুন... Search traditional dresses, food, crafts..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white text-gray-800 rounded-full text-sm outline-none border-2 border-transparent focus:border-bangla-gold transition-all"
              id="search-input-field"
            />
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-bangla-green" />
          </div>
        )}

        {/* Navigation Actions */}
        <nav className="flex items-center gap-1 sm:gap-4" id="navigation-actions">
          <button
            onClick={() => onNavigate('shop')}
            className={`px-3 py-2 text-sm font-semibold rounded-md transition-colors ${
              currentView === 'shop' 
                ? 'text-bangla-gold font-bold bg-white/10' 
                : 'text-white/90 hover:text-bangla-gold'
            }`}
            id="nav-shop-button"
          >
            সব পণ্য (Shop)
          </button>

          {/* Cart Icon button */}
          <button
            onClick={() => onNavigate('cart')}
            className="p-2 text-white/90 hover:text-bangla-gold relative rounded-full hover:bg-white/10 transition-all cursor-pointer"
            id="nav-cart-icon"
            title="Shopping Cart"
          >
            <ShoppingBag className="w-6 h-6" />
            {totalCartItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-bangla-red text-white font-sans text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border border-bangla-green">
                {totalCartItems}
              </span>
            )}
          </button>

          {/* Order history screen link (if logged in) */}
          {user && (
            <button
              onClick={() => onNavigate('orders')}
              className={`px-3 py-2 text-sm font-semibold rounded-md transition-colors ${
                currentView === 'orders' 
                  ? 'text-bangla-gold font-bold bg-white/10' 
                  : 'text-white/90 hover:text-bangla-gold'
              }`}
              id="nav-orders-button"
            >
              অর্ডারসমূহ (Orders)
            </button>
          )}

          {/* Admin panel link */}
          {user && user.role === 'admin' && (
            <button
              onClick={() => onNavigate('admin')}
              className={`flex items-center gap-1 px-3 py-2 text-sm font-semibold rounded-md border ${
                currentView === 'admin'
                  ? 'bg-bangla-red text-white border-bangla-red'
                  : 'text-[#FEF9F2] border-white/20 hover:bg-white/10 hover:text-bangla-gold'
              } transition-all`}
              id="nav-admin-button"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden lg:inline">অ্যাডমিন (Admin)</span>
            </button>
          )}

          {/* User / Authentication Dropdown or Button */}
          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-3 pl-2 border-l border-white/10" id="user-logged-in-profile">
              <div className="text-right hidden xl:block">
                <p className="text-xs font-bold text-white leading-none">{user.name}</p>
                <p className="text-[10px] text-bangla-gold/95 mt-0.5">{user.role === 'admin' ? 'মালিক (Owner)' : 'গ্রাহক (Customer)'}</p>
              </div>
              <div 
                className="w-8 h-8 rounded-full bg-bangla-gold flex items-center justify-center text-bangla-green font-bold text-xs shadow-inner"
                title={`${user.name} (${user.email})`}
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
              <button
                onClick={onLogout}
                className="p-2 text-white/50 hover:text-bangla-red rounded-full hover:bg-white/10 transition-colors"
                id="nav-logout-button"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 bg-bangla-red hover:bg-bangla-red-dark text-white px-4 py-2 text-sm font-bold rounded-lg shadow-sm border border-transparent hover:border-bangla-gold transition-all cursor-pointer"
              id="nav-login-button"
            >
              <User className="w-4 h-4" />
              <span>লগইন (LogIn)</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
