import { useState, useEffect } from 'react';
import { 
  ShoppingBag, Search, Eye, ShoppingCart, ShieldCheck, CreditCard, 
  MapPin, CheckCircle2, ChevronRight, Sparkles, Filter, Bookmark, Grid
} from 'lucide-react';
import { Product, CartItem, User, Order } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductDetail from './components/ProductDetail';
import CheckoutForm from './components/CheckoutForm';
import MFSModal from './components/MFSModal';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';

export default function App() {
  // Session Authentication state
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Commerce Inventory states
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Navigation Routing simulations
  const [currentView, setCurrentView] = useState<'home' | 'shop' | 'cart' | 'admin' | 'orders'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Searching & Category filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Trigger overlays
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeMFS, setActiveMFS] = useState<'bKash' | 'Nagad' | 'Rocket' | null>(null);
  const [isCheckoutFlow, setIsCheckoutFlow] = useState(false);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [mfsAmount, setMfsAmount] = useState<number>(0);

  // Dynamic Global system settings
  const [globalSettings, setGlobalSettings] = useState<any>(null);

  const fetchGlobalSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setGlobalSettings(data);
      }
    } catch (err) {
      console.error('Error fetching dynamic settings:', err);
    }
  };

  // Fetch initial products
  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Error fetching storefront products:', err);
    }
  };

  // Restore authenticated states
  useEffect(() => {
    const savedToken = localStorage.getItem('hriday_token');
    if (savedToken) {
      setToken(savedToken);
      // Fetch me session
      fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${savedToken}` }
      })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Stale token session');
      })
      .then(data => {
        setUser(data);
      })
      .catch(() => {
        localStorage.removeItem('hriday_token');
        setToken(null);
        setUser(null);
      });
    }

    // Load static items
    fetchProducts();
    fetchGlobalSettings();
    (window as any).refreshGlobalSettings = fetchGlobalSettings;

    // Restore saved cart
    const savedCart = localStorage.getItem('hriday_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (err) {
        console.error('Error loading localStorage cart data:', err);
      }
    }
  }, []);

  // Sync cart mutations to localStorage
  useEffect(() => {
    localStorage.setItem('hriday_cart', JSON.stringify(cart));
  }, [cart]);

  // Auth logins handler
  const handleAuthSuccess = (newToken: string, authenticatedUser: User) => {
    localStorage.setItem('hriday_token', newToken);
    setToken(newToken);
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('hriday_token');
    setToken(null);
    setUser(null);
    setCurrentView('home');
  };

  // Cart operations
  const handleAddToCart = (product: Product, quantityToAdd: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        // Enforce inventory limit
        const newQty = Math.min(product.stock, existing.quantity + quantityToAdd);
        return prev.map(item => 
          item.productId === product.id ? { ...item, quantity: newQty } : item
        );
      } else {
        const finalQty = Math.min(product.stock, quantityToAdd);
        if (finalQty <= 0) return prev;
        return [...prev, {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: finalQty,
          image: product.image,
          stock: product.stock
        }];
      }
    });
  };

  const handleUpdateQuantity = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      setCart(prev => prev.filter(item => item.productId !== productId));
    } else {
      setCart(prev => prev.map(item => 
        item.productId === productId ? { ...item, quantity: newQty } : item
      ));
    }
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  // Place Order controller
  const handlePlaceOrder = async (details: {
    address: string;
    phone: string;
    paymentMethod: 'bKash' | 'Nagad' | 'Rocket' | 'Cash on Delivery';
    paymentStatus: 'Pending' | 'Paid';
    transactionId?: string;
    senderPhone?: string;
    totalAmount?: number;
  }) => {
    if (!token) {
      setIsAuthModalOpen(true);
      return;
    }

    const orderPayload = {
      items: cart,
      totalAmount: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      ...details
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });
      const resData = await res.json();
      if (!res.ok) {
        alert(resData.error || 'অর্ডার করতে সমস্যা হয়েছে');
        return;
      }

      // Success order!
      setSuccessOrder(resData.order);
      setCart([]); // Reset Cart is secure
      setIsCheckoutFlow(false);
      // Refresh inventory stocks on current view
      fetchProducts();
    } catch (err) {
      console.error('Error recording placing order:', err);
    }
  };

  // Payment simulated completions
  const handleMFSPaymentSuccess = (transactionId: string) => {
    const details = (window as any).pendingCheckoutDetails;
    if (details) {
      handlePlaceOrder({
        address: details.address,
        phone: details.phone,
        paymentMethod: details.paymentMethod,
        paymentStatus: 'Paid',
        transactionId
      });
      delete (window as any).pendingCheckoutDetails;
    }
    setActiveMFS(null);
  };

  // Filter products by searching strings & category selections
  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const featuredProducts = products.filter(p => p.featured).slice(0, 4);
  const categoriesList = ['All', 'Traditional Wear', 'Handicrafts & Decor', 'Heritage Food', 'Silk & Fabrics'];

  return (
    <div className="min-h-screen bg-vibrant-bg text-[#2D2D2D] flex flex-col justify-between selection:bg-bangla-gold selection:text-[#006A4E]" id="main-application-frame">
      {/* Dynamic Header navbar */}
      <Navbar
        user={user}
        cart={cart}
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          setIsCheckoutFlow(false);
          setSuccessOrder(null);
        }}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (currentView !== 'shop') setCurrentView('shop');
        }}
        announcement={globalSettings?.announcement}
      />

      {/* Main viewport router content */}
      <main className="flex-1" id="main-viewport border-t border-gray-100">
        
        {/* SUCCESS ORDER THANK YOU DISPLAY */}
        {successOrder && (
          <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-8" id="success-flow-panel">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-lg border border-emerald-200">
              <CheckCircle2 className="w-12 h-12 animate-bounce" />
            </div>
            
            <div className="space-y-3" id="success-header">
              <h2 className="text-3xl font-serif font-black text-slate-900 leading-tight">
                আপনার অর্ডারটি সফল হয়েছে!
              </h2>
              <p className="text-sm font-sans text-gray-500 font-bold">
                Thank you! Your order has been placed successfully in Hriday Store.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="bg-white rounded-2xl p-6 border border-gray-150 text-left space-y-4 shadow-sm" id="success-receipt">
              <p className="text-xs font-bold text-gray-400 border-b pb-2 uppercase tracking-wide">অর্ডার রসিদ (Order Invoice Summary)</p>
              <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                <div>
                  <span className="text-gray-400 font-semibold block">অর্ডার আইডি (Order ID):</span>
                  <strong className="text-gray-900 font-mono text-sm">{successOrder.id}</strong>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">তারিখ (Date):</span>
                  <strong className="text-gray-900">{new Date(successOrder.createdAt).toLocaleDateString()}</strong>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">প্রদেয় মোট অর্থ (Total Amount BDT):</span>
                  <strong className="text-bangla-green text-sm font-black font-mono">৳ {successOrder.totalAmount.toLocaleString()} BDT</strong>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">পেমেন্ট পদ্ধতি (Method):</span>
                  <strong className="text-slate-800 font-bold">{successOrder.paymentMethod} • <span className="text-emerald-700">{successOrder.paymentStatus}</span></strong>
                </div>
              </div>
              
              {successOrder.transactionId && (
                <div className="bg-[#f0fcf6] border border-green-200 p-3 rounded-lg text-xs flex justify-between items-center mt-3">
                  <span className="text-green-800 font-bold">মোবাইল ট্রানজেকশন আইডি (MFS TxID):</span>
                  <strong className="font-mono text-green-700 bg-white px-2 py-0.5 rounded border border-green-100">{successOrder.transactionId}</strong>
                </div>
              )}
            </div>

            <div className="flex justify-center gap-4" id="success-actions">
              <button
                onClick={() => {
                  setSuccessOrder(null);
                  setCurrentView('shop');
                }}
                className="bg-bangla-green hover:bg-bangla-green-hover text-white px-6 py-3 text-sm font-bold rounded-lg cursor-pointer transition-colors"
              >
                আরো শপিং করুন (Continue Shopping)
              </button>
              <button
                onClick={() => {
                  setSuccessOrder(null);
                  setCurrentView('orders');
                }}
                className="bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 px-6 py-3 text-sm font-semibold rounded-lg cursor-pointer transition-all"
              >
                আগের অর্ডারসমূহ ট্র্যাকিং করুন
              </button>
            </div>
          </div>
        )}

        {/* 1. VIEW HOME SCREEN */}
        {!successOrder && currentView === 'home' && !isCheckoutFlow && (
          <div className="space-y-12" id="home-view-stage">
            {/* Display Hero */}
            <Hero onShopNow={() => setCurrentView('shop')} />

            {/* Category horizontal cards listing */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4" id="home-categories">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-8" id="cat-strip-head">
                <h3 className="text-lg font-bold font-serif text-gray-900 flex items-center gap-2">
                  <Grid className="w-5 h-5 text-bangla-green" />
                  বিভাগ অনুযায়ী ঐতিহ্য (Heritage Categories)
                </h3>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="cat-card-grid">
                {categoriesList.filter(c => c !== 'All').map((cat) => {
                  // Beautiful Unsplash seed icons for categories
                  const cover = {
                    'Traditional Wear': 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&w=300&q=80',
                    'Handicrafts & Decor': 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=300&q=80',
                    'Heritage Food': 'https://images.unsplash.com/photo-1589135304605-707142e7943e?auto=format&fit=crop&w=300&q=80',
                    'Silk & Fabrics': 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=300&q=80',
                  }[cat];
                  return (
                    <div
                      key={cat}
                      onClick={() => {
                        setCategoryFilter(cat);
                        setCurrentView('shop');
                      }}
                      className="cursor-pointer group relative rounded-xl overflow-hidden aspect-[4/3] shadow-sm hover:shadow-md transition-all border border-gray-100"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent z-10"></div>
                      <img 
                        src={cover} 
                        alt={cat} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-4 left-4 z-20 text-white space-y-0.5">
                        <span className="text-[10px] uppercase font-bold text-bangla-gold tracking-widest block">ঐতিহ্যবাহী</span>
                        <h4 className="font-serif text-base font-bold">{cat}</h4>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Featured Best Sellers Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16" id="home-featured">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-8" id="featured-strip-head">
                <h3 className="text-xl font-bold font-serif text-gray-900 flex items-center gap-1.5">
                  <Bookmark className="w-5 h-5 text-bangla-red animate-pulse" />
                  জনপ্রিয় সেরা উপহার (Featured Products)
                </h3>
                <button
                  onClick={() => {
                    setCategoryFilter('All');
                    setCurrentView('shop');
                  }}
                  className="text-sm font-semibold text-bangla-green hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>সব পণ্য দেখুন</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Grid 4 columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="featured-products-grid">
                {featuredProducts.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    onViewDetail={(p) => setSelectedProduct(p)}
                    onAddToCart={(p, e) => {
                      e.stopPropagation();
                      handleAddToCart(p);
                    }}
                  />
                ))}
              </div>
            </div>

            {/* CUSTOMER LOVED FEEDBACK COMPONENT */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16" id="home-testimonials">
              <div className="flex flex-col items-center text-center space-y-3 mb-10">
                <span className="text-xs uppercase font-extrabold text-white tracking-widest bg-bangla-red px-3.5 py-1 rounded-full border border-red-500 shadow-sm">হৃদয় গ্রাহকদের ভালোবাসা</span>
                <h3 className="text-2xl font-bold font-serif text-slate-900 leading-tight">
                  আমাদের সন্তুষ্ট গ্রাহকদের প্রশংসাপত্র
                </h3>
                <p className="text-xs text-gray-400 font-sans max-w-lg">
                  সরাসরি সোনারগাঁ, টাঙ্গাইল এবং রাঙ্গামাটির তাঁতী ও কারিগরদের থেকে সংগৃহীত খাঁটি পণ্যের অভিজ্ঞতায় সন্তুষ্ট আমাদের হাজারো পরিবার।
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in" id="testimonials-grid">
                {[
                  {
                    name: "আসমাউল হুসনা শম্পা",
                    city: "উত্তরা, ঢাকা",
                    stars: 5,
                    date: "৩ দিন আগে",
                    product: "টাঙ্গাইলের জামদানি শাড়ি",
                    comment: "টাঙ্গাইলের লাল পেড়ে কটন শাড়িটা অসাধারণ হয়েছে! সুতোর বুনন এবং রঙের গুণগত মান সত্যিই শতভাগ খাঁটি ও আরামদায়ক। অনলাইনে এত ভালো বাঙালি কাপড়ের সংগ্রহ বিরল।"
                  },
                  {
                    name: "মেহেদী হাসান জাহিদ",
                    city: "হালিশহর, চট্টগ্রাম",
                    stars: 5,
                    date: "১ সপ্তাহ আগে",
                    product: "খাঁটি সুন্দরবনের খলিশা মধু",
                    comment: "খলিশা ফুলের মধুটা একদম খাঁটি। স্বাদ ও গন্ধ চমৎকার। সবচেয়ে বড় কথা কালার এবং থিকনেস দেখে বুঝা যায় কোনো ভেজাল নাই। এছাড়া প্যাকেজিং ও ফাস্ট ডেলিভারি প্রশংসনীয়।"
                  },
                  {
                    name: "ফারহানা ইয়াসমিন রুনা",
                    city: "সিলেট সদর",
                    stars: 5,
                    date: "২ সপ্তাহ আগে",
                    product: "হাতে বোনা কটন শাল",
                    comment: "শালটির সুতা এবং নকশার কাজ মন ছুঁয়ে গেছে। খুবই মার্জিত এবং ঐতিহ্যবাহী লুক। আমি নগদে পেমেন্ট করার ২০ মিনিটের মধ্যেই ট্র্যাকিং লিঙ্ক পেয়ে গেছি! গ্রেট এক্সপেরিয়েন্স।"
                  }
                ].map((test, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between hover:scale-[1.01] hover:shadow-md transition-all relative" id={`test-card-${i}`}>
                    <div className="absolute top-4 right-5 text-gray-100 font-serif text-5xl leading-none select-none pointer-events-none">“</div>
                    <div className="space-y-3">
                      {/* Stars */}
                      <div className="flex gap-0.5 text-bangla-gold">
                        {Array.from({ length: test.stars }).map((_, idx) => (
                          <span key={idx} className="text-sm">★</span>
                        ))}
                      </div>
                      <p className="text-xs text-gray-650 italic leading-relaxed font-sans">
                        "{test.comment}"
                      </p>
                    </div>

                    <div className="border-t border-gray-55 pt-3 mt-4 flex justify-between items-end text-[11px]">
                      <div>
                        <h4 className="font-bold text-gray-800 font-serif text-xs leading-none">{test.name}</h4>
                        <span className="text-gray-400 font-sans text-[10px] block mt-1">{test.city}</span>
                      </div>
                      <div className="text-right leading-tight">
                        <span className="text-bangla-green font-bold block">{test.product}</span>
                        <span className="text-gray-400 font-mono text-[9px]">{test.date}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Big banner visual for safety and delivery */}
            <div className="bg-bangla-green text-white py-12 border-y border-bangla-gold/20 relative" id="bottom-assurance-row">
              <div className="absolute inset-0 opacity-5 pointer-events-none rickshaw-pattern"></div>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left" id="guarantee-block-grid">
                <div className="space-y-2">
                  <h4 className="text-base font-bold font-serif text-bangla-gold">১০০% ক্যাশ অন কুরিয়ার (COD Ready)</h4>
                  <p className="text-xs text-white/80">ঢাকা সহ সমগ্র দেশের ৬৪ জেলাতেই নির্ভরযোগ্য কুরিয়ারের মাধ্যমে ক্যাশ-অন ডেলিভারি সেবা রয়েছে। পণ্য নিশ্চিত হয়ে মূল্য পরিশোধ করুন।</p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-bold font-serif text-bangla-gold">সুরক্ষিত গেটওয়ে পেমেন্ট সুবিধা</h4>
                  <p className="text-xs text-white/80">বিকাশ, রকেট, নগদ ইত্যাদির মাধ্যমে অতি নিরাপদে ভেরিফাইড গেটওয়ে প্রটোকল সম্পন্ন করে অতি দ্রুত অর্ডার প্লেস করতে পারবেন।</p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-bold font-serif text-bangla-gold">হৃদ্যতার ২৫ বছরের কোয়ালিটি বিশ্বাস</h4>
                  <p className="text-xs text-white/80">আমরা সরাসরি কুটির শিল্প এবং তাঁতিদের সাথে ঘনিষ্ঠভাবে জড়িত। ফলে পণ্যের ১০০% খাঁটি মান নিশ্চিত করণে কারিগরি দক্ষতা অতুলনীয়।</p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* 2. VIEW SHOP SCREEN */}
        {!successOrder && currentView === 'shop' && !isCheckoutFlow && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8" id="shop-view-stage">
            
            {/* Left Column Area: Filter control rail */}
            <aside className="w-full lg:w-64 space-y-6 lg:shrink-0" id="shop-left-side-rail">
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4" id="filter-card">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1 border-b pb-2">
                  <Filter className="w-4 h-4 text-bangla-green" />
                  ফিল্টার ক্যাটাগরি (Filters)
                </span>
                
                {/* Categories listings buttons list */}
                <div className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pr-2" id="filter-buttons">
                  {categoriesList.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-2 text-xs font-bold rounded-lg text-left whitespace-nowrap lg:whitespace-normal cursor-pointer transition-all ${
                        categoryFilter === cat
                          ? 'bg-bangla-green text-white shadow-sm'
                          : 'text-gray-550 hover:bg-gray-50'
                      }`}
                    >
                      {cat === 'All' ? 'সব পণ্য একসাথে (All)' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Secure Trust block */}
              <div className="bg-slate-50 border border-dashed rounded-2xl p-5 text-center leading-relaxed" id="shop-help-sidebar">
                <span className="text-xs font-bold text-gray-800 block mb-1">যেকোনো সহযোগিতায়:</span>
                <p className="text-xs text-gray-500">অর্ডার সংক্রান্ত সমস্যায় অনুগ্রহ করে আমাদের কাস্টমার সার্ভিসে কল বা হোয়াটসঅ্যাপ করুন (সকাল ১০ - রাত ১০)</p>
                <strong>+880 1700-000000</strong>
              </div>
            </aside>

            {/* Right Column Area: Grid list */}
            <div className="flex-1 space-y-6" id="shop-right-list-stage">
              {/* Toolbar */}
              <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between text-xs" id="shop-toolbar-row">
                <span className="text-gray-550 font-sans font-semibold">
                  সর্বমোট <strong>{filteredProducts.length}</strong> টি ঐতিহ্যবাহী সমাহার প্রদর্শিত
                </span>
                {categoryFilter !== 'All' && (
                  <button
                    onClick={() => setCategoryFilter('All')}
                    className="text-bangla-red font-bold hover:underline cursor-pointer"
                  >
                    শর্ত বাতিল করুন
                  </button>
                )}
              </div>

              {/* Actual grid list */}
              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-2xl p-16 border border-gray-100 text-center space-y-4" id="shop-empty-search">
                  <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-base font-bold text-gray-700">খোঁজ করা পণ্যটি পাওয়া যায়নি (No Products Found)</p>
                    <p className="text-xs text-gray-400">দয়া করে অন্য কোনো নামে বা অন্য কোণো ক্যাটাগরিতে পণ্যটি অনুসন্ধান করুন।</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in" id="shop-products-grid">
                  {filteredProducts.map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onViewDetail={(p) => setSelectedProduct(p)}
                      onAddToCart={(p, e) => {
                        e.stopPropagation();
                        handleAddToCart(p);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* 3. VIEW SHOPPING CART */}
        {!successOrder && currentView === 'cart' && !isCheckoutFlow && (
          <div className="max-w-4xl mx-auto py-10 px-4" id="cart-view-stage">
            
            <h2 className="text-2xl font-serif font-black text-slate-900 border-b pb-4 mb-8 flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-bangla-green" />
              আপনার শপিং কার্ট (My Shopping Cart)
            </h2>

            {cart.length === 0 ? (
              <div className="bg-white rounded-2xl py-16 px-4 border border-gray-100 text-center space-y-4 shadow-sm" id="cart-empty-panel">
                <div className="w-16 h-16 bg-slate-50 border rounded-full flex items-center justify-center mx-auto text-gray-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="text-base font-bold text-gray-700">আপনার কার্টটি বর্তমানে শূন্য (Your Cart Is Empty)</p>
                  <p className="text-xs text-gray-400 font-sans">হৃদয় স্টোরের সমৃদ্ধ সম্ভার থেকে পছন্দের ঐতিহ্যবাহী পণ্যটি যুক্ত করুন।</p>
                </div>
                <button
                  onClick={() => setCurrentView('shop')}
                  className="bg-bangla-green hover:bg-bangla-green-hover text-white text-xs font-bold px-6 py-3 rounded-lg cursor-pointer transition-colors"
                  id="go-shop-empty-btn"
                >
                  পণ্য ব্রাউজ করতে যান (Browse Shop)
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="cart-full-panel">
                {/* Cart list columns */}
                <div className="lg:col-span-2 space-y-4" id="cart-items-column">
                  {cart.map((item) => (
                    <div key={item.productId} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex gap-4 items-center justify-between" id={`cart-row-${item.productId}`}>
                      <div className="flex gap-3 items-center">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-16 h-16 rounded-lg object-cover border border-gray-150 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <h4 className="text-sm font-bold text-gray-800 line-clamp-1">{item.name}</h4>
                          <p className="text-[11px] text-gray-400 mt-0.5 font-mono">৳ {item.price} BDT</p>
                        </div>
                      </div>

                      {/* Stepper qty controls */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50 scale-90">
                          <button
                            onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                            className="px-2.5 py-1 text-gray-600 font-bold hover:bg-gray-100 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-3 font-mono font-bold text-gray-900 text-xs">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(item.productId, Math.min(item.stock, item.quantity + 1))}
                            className="px-2.5 py-1 text-gray-600 font-bold hover:bg-gray-100 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        
                        {/* Removall cross */}
                        <button
                          onClick={() => handleRemoveFromCart(item.productId)}
                          className="text-xs font-bold text-bangla-red hover:underline pl-2 border-l border-gray-100 cursor-pointer"
                        >
                          মুছুন
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Receipt math & CTA */}
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-5 h-fit" id="cart-formula-column">
                  <h3 className="text-sm font-bold text-gray-900 border-b pb-2">হিসাব বিবরণী (Cart Mathematical Invoice)</h3>
                  
                  <div className="space-y-2 text-xs text-gray-600">
                    <div className="flex justify-between">
                      <span>পণ্যের মোট দাম:</span>
                      <strong className="font-mono text-gray-900">৳ {cart.reduce((s, u) => s + (u.price * u.quantity), 0).toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>ডেলিভারি ফি (Delivery Charge):</span>
                      <span>চেকআউট পাতায় দেখানো হবে</span>
                    </div>
                  </div>

                  <div className="border-t pt-3 flex justify-between items-center text-sm font-bold text-gray-900">
                    <span>পণ্যের উপমোট:</span>
                    <span className="font-mono text-base text-bangla-green">৳ {cart.reduce((s, u) => s + (u.price * u.quantity), 0).toLocaleString()}</span>
                  </div>

                  {user ? (
                    <button
                      onClick={() => setIsCheckoutFlow(true)}
                      className="w-full bg-bangla-green hover:bg-bangla-green-hover text-white text-sm font-bold py-3.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-md"
                      id="proceed-checkout-btn"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>চেকআউট সম্পন্ন করুন</span>
                    </button>
                  ) : (
                    <div className="space-y-3 pt-2">
                      <div className="text-xs text-red-650 bg-red-50 p-3 rounded-lg border leading-tight">
                        <strong>চেকআউট নোটিশ:</strong> পেমেন্ট বা ডেলিভারি ফর্মটি পূরণ করার পূর্বে দয়া করে আপনার অ্যাকাউন্টে লগইন সম্পন্ন করুন।
                      </div>
                      <button
                        onClick={() => setIsAuthModalOpen(true)}
                        className="w-full bg-bangla-green hover:bg-bangla-green-hover text-white text-sm font-bold py-3 rounded-lg cursor-pointer transition-colors"
                        id="cart-login-btn"
                      >
                        লগইন করতে চাপুন
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. VIEW CHECKOUT FLOW FORM CONTAINER */}
        {!successOrder && isCheckoutFlow && (
          <CheckoutForm
            cart={cart}
            totalAmount={cart.reduce((s, it) => s + (it.price * it.quantity), 0)}
            onBackToCart={() => setIsCheckoutFlow(false)}
            onPlaceOrder={handlePlaceOrder}
            onTriggerMFS={(method, finalAmt) => {
              setActiveMFS(method);
              if (finalAmt) {
                setMfsAmount(finalAmt);
              }
            }}
            globalSettings={globalSettings}
          />
        )}

        {/* 5. VIEW ORDER HISTORY PANEL (FOR CUSTOMERS / ALL) */}
        {!successOrder && currentView === 'orders' && (
          <div className="max-w-4xl mx-auto py-10 px-4 space-y-6" id="orders-customer-view">
            <h2 className="text-2xl font-serif font-black text-slate-900 border-b pb-4 mb-8 flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-bangla-green" />
              আপনার পূর্বের অর্ডারসমূহ (My Order History)
            </h2>

            {orders.length === 0 ? (
              <p className="text-sm text-gray-400 font-sans text-center py-12">আপাতত আপনার অ্যাকাউন্টে পূর্বের কোনো সফল অর্ডারের রেকর্ড পাওয়া যায়নি।</p>
            ) : (
              <div className="space-y-6" id="orders-invoice-timeline">
                {orders.map((o) => (
                  <div key={o.id} className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-4" id={`invoice-block-${o.id}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-3 border-gray-100 font-sans gap-2 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-gray-450 font-semibold block">অর্ডার নাম্বার (Order Receipt #):</span>
                        <strong className="text-gray-900 text-sm font-mono">{o.id}</strong>
                      </div>
                      <div>
                        <span className="text-gray-450 font-semibold block sm:text-right">তারিখ (Order Date):</span>
                        <strong className="text-gray-900">{new Date(o.createdAt).toLocaleDateString()}</strong>
                      </div>
                      <div>
                        <span className="text-gray-450 font-semibold block sm:text-right">অর্ডার স্ট্যাটাস (Tracking):</span>
                        <span className="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full border bg-slate-50 text-slate-700 font-sans mt-0.5">{o.shipmentStatus}</span>
                      </div>
                    </div>

                    {/* Items row */}
                    <div className="divide-y divide-gray-50 max-h-40 overflow-y-auto" id="order-historic-items">
                      {o.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between py-2 text-xs items-center">
                          <span className="font-semibold text-gray-800">• {it.name} <span className="text-gray-400">× {it.quantity}</span></span>
                          <span className="font-mono font-bold">৳ {(it.price * it.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>

                    {/* invoice grand total */}
                    <div className="border-t pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs bg-slate-50 p-4 rounded-xl" id="invoice-total">
                      <div className="space-y-1">
                        <p><span className="text-gray-450 font-bold">শিপিং ঠিকানা:</span> <strong className="text-gray-700">{o.address}</strong></p>
                        <p><span className="text-gray-450 font-bold">যোগাযোগ মোবাইল:</span> <strong className="text-gray-700">{o.phone}</strong></p>
                        {o.transactionId && <p><span className="text-gray-450 font-bold">MFS ট্রানজেকশন আইডি:</span> <strong className="font-mono text-slate-700 bg-white px-2 py-0.5 rounded">{o.transactionId}</strong></p>}
                      </div>
                      <div className="sm:text-right">
                        <span className="text-gray-450 block uppercase font-bold tracking-wider text-[10px]">মোট পরিশোধিত মূল্য BDT:</span>
                        <span className="text-lg font-mono font-black text-bangla-green">৳ {o.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. ADMIN COCKPIT PANEL WORKSPACE */}
        {!successOrder && currentView === 'admin' && user && user.role === 'admin' && (
          <AdminPanel
            token={token}
            onRefreshProducts={fetchProducts}
          />
        )}

      </main>

      {/* OVERLAY: PRODUCT DETAIL DIALOG */}
      <ProductDetail
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, q) => handleAddToCart(p, q)}
      />

      {/* OVERLAY: AUTHENTICATION LOGIN REGISTER SHEET */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* OVERLAY: INTERACTIVE BKASH / NAGAD / ROCKET PAYMENT GATEWAYS SIMULATOR */}
      {activeMFS && (
        <MFSModal
          isOpen={!!activeMFS}
          onClose={() => setActiveMFS(null)}
          method={activeMFS}
          amount={mfsAmount || (cart.reduce((s, it) => s + (it.price * it.quantity), 0) + 60)} // Include standard MFS shipping discount cost of 60 BDT
          onPaymentSuccess={handleMFSPaymentSuccess}
        />
      )}

      {/* FOOTER */}
      <footer className="bg-slate-900 text-white pt-16 pb-8 border-t border-slate-800" id="main-application-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12" id="footer-top-grid">
          
          {/* Logo Column */}
          <div className="space-y-4" id="foot-branding">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-bangla-green flex items-center justify-center border border-bangla-gold">
                <span className="text-white font-serif text-lg font-bold">হৃ</span>
              </div>
              <h4 className="text-lg font-serif font-extrabold text-white">Hriday <span className="text-bangla-red">Store</span></h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              বাংলাদেশি প্রাচীন এবং ঐতিহ্যবাহী তাঁতি, কুটির ও গ্রামীণ কারিগরদের উৎপাদিত খাঁটি জামদানি, সিল্ক, মাটির পাত্র, জৈব মধু ও প্রসাধন হস্তশিল্প ছড়িয়ে দেওয়াই আমাদের মূল অঙ্গীকার।
            </p>
          </div>

          {/* Quick links */}
          <div className="space-y-4" id="foot-links">
            <h5 className="text-sm font-bold border-b border-slate-800 pb-2 text-bangla-gold font-serif">দ্রুত মেনু (Navigation)</h5>
            <ul className="space-y-2 text-xs text-slate-400 font-sans">
              <li><button onClick={() => setCurrentView('home')} className="hover:text-white transition-colors cursor-pointer">নীড়পাতা (Home)</button></li>
              <li><button onClick={() => setCurrentView('shop')} className="hover:text-white transition-colors cursor-pointer">সব পণ্য (Shop Store)</button></li>
              <li><button onClick={() => setCurrentView('cart')} className="hover:text-white transition-colors cursor-pointer">আপনার কার্ট (Shopping Cart)</button></li>
              <li><button onClick={() => setIsAuthModalOpen(true)} className="hover:text-white transition-colors cursor-pointer">লগইন করুন / একাউন্ট স্থাপন</button></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4" id="foot-contact">
            <h5 className="text-sm font-bold border-b border-slate-800 pb-2 text-bangla-gold font-serif">যোগাযোগ করুন (Contact)</h5>
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              ধানমণ্ডি ২৭, ঢাকা-১২০৫, বাংলাদেশ<br />
              ইমেইল: <strong className="text-slate-300 font-mono">support@hridaystore.com</strong><br />
              হটলাইন: <strong>+880 1700-000000</strong>
            </p>
          </div>

          {/* Sponsoring security details */}
          <div className="space-y-4" id="foot-verified">
            <h5 className="text-sm font-bold border-b border-slate-800 pb-2 text-bangla-gold font-serif">সিমুলেশন ও ভেরিফিকেশন</h5>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 bg-slate-800 p-2.5 rounded-lg border border-slate-700 text-slate-350 select-none">
                <ShieldCheck className="w-5 h-5 text-green-500 shrink-0" />
                <span className="text-[10px] uppercase font-mono font-bold leading-tight">SSL v3 ENCRYPTED SSL SIMULATOR</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-800 p-2.5 rounded-lg border border-slate-700 text-slate-350 select-none">
                <CreditCard className="w-5 h-5 text-bangla-gold shrink-0" />
                <span className="text-[10px] uppercase font-mono font-bold leading-tight">bKash Nagad Rocket SIM Ready</span>
              </div>
            </div>
          </div>

        </div>

        {/* Lower copyright bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4" id="footer-bottom-bar">
          <p>© {new Date().getFullYear()} Hriday Store. All Rights Reserved. Inspired by Bangladeshi Rich Heritage.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-400">শর্তাবলী</span>
            <span>•</span>
            <span className="hover:text-slate-400">গোপনীয়তা নীতি</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
