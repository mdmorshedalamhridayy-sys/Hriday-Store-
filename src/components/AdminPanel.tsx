import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit2, Trash2, CheckCircle2, TrendingUp, Users, ShoppingCart, 
  Package, DollarSign, RefreshCw, X, Image, Tag, Star,
  Settings, Zap, Volume2, Shield, Percent, Trash, CreditCard
} from 'lucide-react';
import { Product, Order, User } from '../types';

interface AdminPanelProps {
  token: string | null;
  onRefreshProducts: () => void;
}

export default function AdminPanel({ token, onRefreshProducts }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'users' | 'settings'>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // New promo input states
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoDiscount, setNewPromoDiscount] = useState(10);
  
  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // Stats selectors
  const totalSales = orders.filter(o => o.paymentStatus === 'Paid').reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrdersCount = orders.length;
  const pendingShipments = orders.filter(o => o.shipmentStatus === 'Pending' || o.shipmentStatus === 'Processing').length;
  const totalUsersCount = users.length;

  const fetchAdminData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      // Fetch products
      const pRes = await fetch('/api/products');
      const pData = await pRes.json();
      setProducts(pData);

      // Fetch orders
      const oRes = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const oData = await oRes.json();
      setOrders(oData);

      // Fetch users
      const uRes = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const uData = await uRes.json();
      setUsers(uData);

      // Fetch dynamic settings
      const sRes = await fetch('/api/settings');
      if (sRes.ok) {
        const sData = await sRes.json();
        setSettings(sData);
      }
    } catch (err) {
      console.error('Error loading admin reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token]);

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !settings) return;
    setSaveLoading(true);
    setSaveSuccess(false);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        
        // Notify any window-bound triggers if there's any
        if (typeof (window as any).refreshGlobalSettings === 'function') {
          (window as any).refreshGlobalSettings();
        }
      }
    } catch (err) {
      console.error('Error saving settings:', err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddPromoCode = () => {
    if (!newPromoCode.trim()) return;
    const code = newPromoCode.trim().toUpperCase();
    
    // Check if code exists
    const exists = settings.promoCodes?.some((p: any) => p.code === code);
    if (exists) {
      alert('এই প্রোমোকোডটি ইতিমধ্যে ব্যবহৃত হচ্ছে!');
      return;
    }

    const updatedPromoCodes = [
      ...(settings.promoCodes || []),
      { code, discount: newPromoDiscount, active: true }
    ];

    setSettings({
      ...settings,
      promoCodes: updatedPromoCodes
    });
    setNewPromoCode('');
  };

  const handleTogglePromoCode = (code: string) => {
    const updated = settings.promoCodes.map((p: any) => 
      p.code === code ? { ...p, active: !p.active } : p
    );
    setSettings({ ...settings, promoCodes: updated });
  };

  const handleDeletePromoCode = (code: string) => {
    const updated = settings.promoCodes.filter((p: any) => p.code !== code);
    setSettings({ ...settings, promoCodes: updated });
  };

  const handleStatusChange = async (orderId: string, updates: { paymentStatus?: string; shipmentStatus?: string }) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error('Error changing order properties:', err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!token) return;
    if (!confirm('আপনি কি নিশ্চিত যে এই পণ্যটি মুছে ফেলতে চান? Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        setProducts(p => p.filter(prod => prod.id !== id));
        onRefreshProducts();
      }
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingProduct) return;

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editingProduct)
      });
      if (res.ok) {
        setIsProductModalOpen(false);
        setEditingProduct(null);
        fetchAdminData();
        onRefreshProducts();
      }
    } catch (err) {
      console.error('Error registering product modifications:', err);
    }
  };

  const getOrderStatusBadge = (status: string) => {
    const map: { [key: string]: string } = {
      'Pending': 'bg-yellow-50 text-yellow-800 border-yellow-200',
      'Processing': 'bg-blue-50 text-blue-800 border-blue-200',
      'Shipped': 'bg-purple-50 text-purple-800 border-purple-200',
      'Delivered': 'bg-green-50 text-green-800 border-green-200',
      'Cancelled': 'bg-red-50 text-red-800 border-red-200',
    };
    return `inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border ${map[status] || 'bg-gray-50'}`;
  };

  const getPaymentStatusBadge = (status: string) => {
    const map: { [key: string]: string } = {
      'Pending': 'bg-amber-50 text-amber-800 border-amber-100',
      'Paid': 'bg-emerald-50 text-emerald-800 border-emerald-150',
      'Failed': 'bg-red-50 text-red-800 border-red-100',
    };
    return `inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded border ${map[status] || 'bg-gray-50'}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="admin-hub-container">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-5 mb-8 gap-4" id="admin-header-row">
        <div>
          <h2 className="text-2xl font-serif font-black text-gray-900 flex items-center gap-1.5">
            <span className="w-2 h-7 bg-bangla-green rounded"></span>
            অ্যাডমিন ড্যাশবোর্ড (Hriday Store Admin Panel)
          </h2>
          <p className="text-xs text-gray-500 font-sans mt-1">
            ম্যানেজ পণ্য তালিকা, গ্রাহকের অর্ডার ট্র্যাকিং এবং সামগ্রিক দেশের ব্যবসা মনিটরিং
          </p>
        </div>
        <button 
          onClick={fetchAdminData}
          disabled={loading}
          className="self-start md:self-auto inline-flex items-center gap-1 bg-gray-100 hover:bg-gray-150 text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer transition-colors"
          id="refresh-admin-btn"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>রিফ্রেশ করুন</span>
        </button>
      </div>

      {/* Overview statistical cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" id="stats-dashboard-grid">
        {/* Sales */}
        <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm flex items-center gap-4" id="stat-sales">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] sm:text-xs text-gray-500 font-bold uppercase block">মোট বিক্রি (Paid Sales):</span>
            <span className="text-lg sm:text-xl font-mono font-black text-gray-950">৳ {totalSales.toLocaleString()}</span>
          </div>
        </div>

        {/* Orders */}
        <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm flex items-center gap-4" id="stat-orders">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] sm:text-xs text-gray-500 font-bold uppercase block">মোট অর্ডার (Orders Count):</span>
            <span className="text-lg sm:text-xl font-mono font-black text-gray-950">{totalOrdersCount} টি</span>
          </div>
        </div>

        {/* Shipments Pending */}
        <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm flex items-center gap-4" id="stat-pending">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] sm:text-xs text-gray-500 font-bold uppercase block">ডেলিভারি পেন্ডিং (Pending Delivery):</span>
            <span className="text-lg sm:text-xl font-mono font-black text-gray-950 text-amber-600">{pendingShipments} টি</span>
          </div>
        </div>

        {/* Users */}
        <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm flex items-center gap-4" id="stat-users">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] sm:text-xs text-gray-500 font-bold uppercase block">মোট গ্রাহক (Total Users):</span>
            <span className="text-lg sm:text-xl font-mono font-black text-gray-950">{totalUsersCount} জন</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-150 mb-6 font-sans text-sm font-bold overflow-x-auto gap-2" id="admin-tabs">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`pb-4 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'dashboard' ? 'border-bangla-green text-bangla-green' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
          id="tab-btn-dash"
        >
          ড্যাশবোর্ড রিপোর্ট
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-4 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'products' ? 'border-bangla-green text-bangla-green' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
          id="tab-btn-prod"
        >
          পণ্য পরিচালনা ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-4 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'orders' ? 'border-bangla-green text-bangla-green' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
          id="tab-btn-ord"
        >
          অর্ডার ট্র্যাকিং ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-4 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'users' ? 'border-bangla-green text-bangla-green' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
          id="tab-btn-usr"
        >
          গ্রাহক তালিকা ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-4 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'settings' ? 'border-bangla-green text-bangla-green' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
          id="tab-btn-settings"
        >
          <Settings className="w-4 h-4" />
          <span>সিস্টেম ও পেমেন্ট সেটিংস</span>
        </button>
      </div>

      {/* TAB CONTENT: DASHBOARD REPORTS */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6" id="dashboard-tab-panel">
          <div className="bg-white p-6 border border-gray-100 rounded-xl shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-800 flex items-center gap-1.5 border-b border-gray-100 pb-3">
              <TrendingUp className="w-5 h-5 text-bangla-green animate-pulse" />
              সম্প্রতি অর্ডার সেলস রিপোর্ট (Recent Sales History)
            </h3>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-400 font-sans py-4">এখনো কোন সেলস অর্ডার পাওয়া যায়নি।</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-sans">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-gray-150">
                      <th className="p-3">অর্ডার আইডি (ID)</th>
                      <th className="p-3">গ্রাহকের নাম (Customer)</th>
                      <th className="p-3">তারিখ ও সময় (Date)</th>
                      <th className="p-3">পদ্ধতি (Method)</th>
                      <th className="p-3">পেমেন্ট (Payment)</th>
                      <th className="p-3">সর্বমোট মাল (Amount)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.slice(-5).reverse().map((o) => (
                      <tr key={o.id} className="hover:bg-gray-50 hover-cell">
                        <td className="p-3 font-mono font-bold text-gray-950">{o.id}</td>
                        <td className="p-3 font-semibold text-gray-800">{o.userName}</td>
                        <td className="p-3 text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td className="p-3"><span className="font-bold text-slate-600">{o.paymentMethod}</span></td>
                        <td className="p-3">{getPaymentStatusBadge(o.paymentStatus)}</td>
                        <td className="p-3 font-mono font-bold text-bangla-green text-sm">৳ {o.totalAmount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: PRODUCTS CONFIG */}
      {activeTab === 'products' && (
        <div className="space-y-6" id="products-tab-panel">
          <div className="flex justify-between items-center bg-white p-4 border border-gray-100 rounded-xl shadow-sm">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wide">
              পণ্য ডেটাবেজ ({products.length} টি আইটেম)
            </span>
            <button
              onClick={() => {
                setEditingProduct({
                  name: '',
                  category: 'Traditional Wear',
                  description: '',
                  price: 1000,
                  image: '',
                  stock: 10,
                  featured: false
                });
                setIsProductModalOpen(true);
              }}
              className="px-4 py-2 bg-bangla-green hover:bg-bangla-green-hover text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer hover:border-bangla-gold border border-transparent transition-all"
              id="admin-add-prod-btn"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন প্রোডাক্ট যোগ করুন</span>
            </button>
          </div>

          {/* Products Table list */}
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden" id="products-admin-list">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-sans">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-gray-150">
                    <th className="p-3 pl-5">ছবি (Photo)</th>
                    <th className="p-3">নাম ও টাইটেল (Product Metadata)</th>
                    <th className="p-3">শ্রেণী (Category)</th>
                    <th className="p-3">দাম (Price BDT)</th>
                    <th className="p-3">স্টক (Stock Remaining)</th>
                    <th className="p-3 pr-5 text-right">মডিফাই অ্যাকশন (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="p-3 pl-5">
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          className="w-12 h-12 rounded object-cover border border-gray-150"
                          referrerPolicy="no-referrer"
                        />
                      </td>
                      <td className="p-3 max-w-[280px]">
                        <p className="font-bold text-gray-900 leading-snug">{p.name}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5 max-w-[260px] truncate">{p.description}</p>
                      </td>
                      <td className="p-3">
                        <span className="bg-green-50 text-bangla-green px-2 py-0.5 rounded border border-green-200 uppercase text-[10px] font-bold">
                          {p.category}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold text-gray-900 text-sm">৳ {p.price.toLocaleString()}</td>
                      <td className="p-3">
                        <span className={`font-mono font-bold text-sm ${p.stock <= 3 ? 'text-bangla-red animate-pulse' : 'text-slate-600'}`}>
                          {p.stock} পিস
                        </span>
                      </td>
                      <td className="p-3 pr-5 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setEditingProduct(p);
                            setIsProductModalOpen(true);
                          }}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md border border-blue-200 transition-colors"
                          title="Edit Product"
                          id={`edit-prod-${p.id}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-bangla-red hover:bg-red-50 rounded-md border border-red-200 transition-colors"
                          title="Delete Product"
                          id={`delete-prod-${p.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ORDERS METADATA AND TRACKING */}
      {activeTab === 'orders' && (
        <div className="space-y-6" id="orders-tab-panel">
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden" id="orders-admin-list">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-sans">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-gray-150">
                    <th className="p-4 pl-5">অর্ডার (ID)</th>
                    <th className="p-4">গ্রাহক ও মোবাইল (Customer Detail)</th>
                    <th className="p-4">পন্যের তালিকা (Items Ordered)</th>
                    <th className="p-4">টাকা (Total)</th>
                    <th className="p-4">পেমেন্ট গেটওয়ে ও ট্রানজেকশন (TxID)</th>
                    <th className="p-4">ডেলিভারি ট্র্যাকিং (Delivery Tracking)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/50 text-[11px]">
                      <td className="p-4 pl-5 font-mono font-bold text-gray-950 text-xs">{o.id}</td>
                      <td className="p-4">
                        <p className="font-bold text-gray-900">{o.userName}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">{o.phone}</p>
                        <p className="text-[9px] text-gray-400 mt-0.5 truncate max-w-[150px]" title={o.address}>{o.address}</p>
                      </td>
                      <td className="p-4">
                        <div className="max-h-20 overflow-y-auto space-y-1">
                          {o.items.map((it, idx) => (
                            <p key={idx} className="font-medium text-gray-700 leading-tight">
                              • {it.name} <span className="text-gray-400">× {it.quantity}</span>
                            </p>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 font-mono font-extrabold text-bangla-green text-sm">৳ {o.totalAmount.toLocaleString()}</td>
                      <td className="p-4 space-y-1">
                        <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold mr-1">{o.paymentMethod}</span>
                        {o.transactionId && o.paymentStatus !== 'Paid' && (
                          <span className="bg-orange-100 text-orange-850 px-1.5 py-0.5 rounded font-bold border border-orange-200 text-[9px] uppercase animate-pulse">
                            Manual Pending Verif.
                          </span>
                        )}
                        <div className="mt-1 flex items-center gap-1.5">
                          {getPaymentStatusBadge(o.paymentStatus)}
                          <select
                            value={o.paymentStatus}
                            onChange={(e) => handleStatusChange(o.id, { paymentStatus: e.target.value })}
                            className="bg-gray-50 border border-gray-200 rounded px-1.5 py-0.5 cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Paid">Paid</option>
                            <option value="Failed">Failed</option>
                          </select>
                        </div>
                        {o.transactionId && (
                          <p className="text-[10px] font-mono text-gray-600 mt-1.5 leading-tight bg-gray-50 p-1.5 rounded border border-gray-150">
                            <strong>TxID:</strong> <span className="text-slate-900 font-extrabold tracking-wide uppercase">{o.transactionId}</span>
                            {o.senderPhone && (
                              <span className="block text-[9px] text-gray-500 mt-0.5">
                                <strong>Sender:</strong> <span className="font-extrabold text-slate-800">{o.senderPhone}</span>
                              </span>
                            )}
                          </p>
                        )}
                        {o.transactionId && o.paymentStatus !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(o.id, { paymentStatus: 'Paid' })}
                            className="mt-2 w-full bg-emerald-600 hover:bg-emerald-750 text-white font-bold text-[10px] py-1.5 px-2 rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-1 shadow-sm font-sans"
                            id={`accept-payment-btn-${o.id}`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            পেমেন্ট অনুমোদন করুন (Accept Payment)
                          </button>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1.5">
                          <div>{getOrderStatusBadge(o.shipmentStatus)}</div>
                          <select
                            value={o.shipmentStatus}
                            onChange={(e) => handleStatusChange(o.id, { shipmentStatus: e.target.value })}
                            className="bg-gray-50 border border-gray-250 rounded font-bold px-2 py-1 cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: USERS LIST */}
      {activeTab === 'users' && (
        <div className="space-y-6" id="users-tab-panel">
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden" id="users-admin-list">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-sans">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-gray-150">
                    <th className="p-4 pl-5">নাম ও ইমেইল (User Details)</th>
                    <th className="p-4">ভূমিকা (Role)</th>
                    <th className="p-4">ফোন নম্বর (Phone)</th>
                    <th className="p-4">নিবন্ধনের ঠিকানা (Registered Address)</th>
                    <th className="p-4 pr-5">যোগদানের তারিখ (Date Joined)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50">
                      <td className="p-4 pl-5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-gray-700">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-gray-950 text-xs">{u.name}</p>
                          <p className="text-[10px] text-gray-450">{u.email}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full border font-semibold text-[10px] uppercase ${
                          u.role === 'admin' 
                            ? 'bg-purple-50 text-purple-700 border-purple-200' 
                            : 'bg-green-50 text-green-700 border-green-200'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-medium text-gray-705">{u.phone || 'N/A'}</td>
                      <td className="p-4 text-gray-500 truncate max-w-[180px]" title={u.address}>{u.address || 'N/A'}</td>
                      <td className="p-4 pr-5 font-mono text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: SYSTEM & PAYMENT SETTINGS */}
      {activeTab === 'settings' && settings && (
        <form onSubmit={handleSettingsSubmit} className="space-y-6 animate-fade-in text-left pb-16" id="settings-tab-panel">
          
          {/* Main system update response notification banner */}
          {saveSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-[#006A4E] p-4 rounded-xl flex items-center gap-2 text-xs font-bold font-sans">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 select-none" />
              <span>অভিনন্দন! আপনার পরিবর্তনসমূহ সফলভাবে সংরক্ষণ এবং সিস্টেমে প্রয়োগ করা হয়েছে। (Settings successfully saved!)</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="settings-grid-layout">
            
            {/* Left side: Gateway toggling panel */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Card 1: Payment Gateway Toggles */}
              <div className="bg-white p-6 border border-gray-100 rounded-2xl shadow-sm space-y-4" id="settings-gateways-card">
                <h3 className="text-base font-bold text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-3 font-serif">
                  <CreditCard className="w-5 h-5 text-bangla-green" />
                  পেমেন্ট গেটওয়ে সচলকরণ ও সুইচিং (Payment Gateway Engine)
                </h3>
                <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                  গ্রাহকদের কাছে চেকআউটে যে যে পেমেন্ট পদ্ধতি দৃশ্যমান বা সচল থাকবে তা টিকচিহ্ন দিয়ে অন বা অফ করুন। অফ করলে ওই মেথডটি চেকআউটে দেখাবে না।
                </p>

                {/* Gateway config grids */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  
                  {/* bKash Toggle card */}
                  <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-slate-50/50 hover:border-bKash/20 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-[#e2125d] flex items-center gap-1.5 font-sans">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#e2125d]"></span>
                        bKash (বিকাশ)
                      </span>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={!!settings.activeGateways?.bKash}
                          onChange={(e) => setSettings({
                            ...settings,
                            activeGateways: { ...settings.activeGateways, bKash: e.target.checked }
                          })}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#e2125d]"></div>
                      </label>
                    </div>
                    <div className="space-y-2 font-sans">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">অফার ট্যাগ (Offer Tag Text)</span>
                        <input 
                          type="text"
                          placeholder="অফার ট্যাগ (যেমন: ৬% ছাড়, ইনস্ট্যান্ট)"
                          value={settings.gatewayDetails?.bKash?.discountText || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det.bKash = { ...det.bKash, discountText: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold focus:border-[#e2125d] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">গেটওয়ে টিপস / বিবরণ (Notification Note)</span>
                        <input 
                          type="text"
                          placeholder="পেমেন্ট গেটওয়ে বিবরণ নোট"
                          value={settings.gatewayDetails?.bKash?.note || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det.bKash = { ...det.bKash, note: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">bKash Personal নম্বর (Hand-Wallet Number)</span>
                        <input 
                          type="text"
                          placeholder="বিকাশ অ্যাকাউন্ট নম্বর (যেমন: ০১৭৮১-৯৭৭৬২৫)"
                          value={settings.gatewayDetails?.bKash?.personalNumber || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det.bKash = { ...det.bKash, personalNumber: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono font-bold text-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Nagad Toggle card */}
                  <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-slate-50/50 hover:border-Nagad/20 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-[#f61a29] flex items-center gap-1.5 font-sans">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#f61a29]"></span>
                        Nagad (নগদ)
                      </span>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={!!settings.activeGateways?.Nagad}
                          onChange={(e) => setSettings({
                            ...settings,
                            activeGateways: { ...settings.activeGateways, Nagad: e.target.checked }
                          })}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#f61a29]"></div>
                      </label>
                    </div>
                    <div className="space-y-2 font-sans">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">অফার ট্যাগ (Offer Tag Text)</span>
                        <input 
                          type="text"
                          placeholder="যেমন: ১ মিনিটে পেমেন্ট"
                          value={settings.gatewayDetails?.Nagad?.discountText || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det.Nagad = { ...det.Nagad, discountText: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold focus:border-[#f61a29] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">গেটওয়ে টিপস / বিবরণ (Notification Note)</span>
                        <input 
                          type="text"
                          placeholder="পেমেন্ট গেটওয়ে বিবরণ নোট"
                          value={settings.gatewayDetails?.Nagad?.note || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det.Nagad = { ...det.Nagad, note: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">Nagad Personal নম্বর (Hand-Wallet Number)</span>
                        <input 
                          type="text"
                          placeholder="নগদ অ্যাকাউন্ট নম্বর (যেমন: ০১৭৮১-৯৭৭৬২৫)"
                          value={settings.gatewayDetails?.Nagad?.personalNumber || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det.Nagad = { ...det.Nagad, personalNumber: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono font-bold text-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Rocket Toggle card */}
                  <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-slate-50/50 hover:border-Rocket/25 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-[#8c2d19] flex items-center gap-1.5 font-sans">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#8c2d19]"></span>
                        Rocket (রকেট)
                      </span>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={!!settings.activeGateways?.Rocket}
                          onChange={(e) => setSettings({
                            ...settings,
                            activeGateways: { ...settings.activeGateways, Rocket: e.target.checked }
                          })}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#8c2d19]"></div>
                      </label>
                    </div>
                    <div className="space-y-2 font-sans">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">অফার ট্যাগ (Offer Tag Text)</span>
                        <input 
                          type="text"
                          placeholder="যেমন: ডাচ-বাংলা ব্যাংক"
                          value={settings.gatewayDetails?.Rocket?.discountText || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det.Rocket = { ...det.Rocket, discountText: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold focus:border-[#8c2d19] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">গেটওয়ে টিপস / বিবরণ (Notification Note)</span>
                        <input 
                          type="text"
                          placeholder="পেমেন্ট গেটওয়ে বিবরণ নোট"
                          value={settings.gatewayDetails?.Rocket?.note || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det.Rocket = { ...det.Rocket, note: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">Rocket Personal নম্বর (Hand-Wallet Number)</span>
                        <input 
                          type="text"
                          placeholder="রকেট অ্যাকাউন্ট নম্বর (যেমন: ০১৭৮১-৯৭৭৬২৫)"
                          value={settings.gatewayDetails?.Rocket?.personalNumber || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det.Rocket = { ...det.Rocket, personalNumber: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-mono font-bold text-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Cash on Delivery Toggle card */}
                  <div className="border border-gray-100 rounded-xl p-4 space-y-3 bg-slate-50/50 hover:border-bangla-green/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-bangla-green flex items-center gap-1.5 font-sans">
                        <span className="w-2.5 h-2.5 rounded-full bg-bangla-green"></span>
                        Cash on Delivery (কুরিয়ার ক্যাশ)
                      </span>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={!!settings.activeGateways?.['Cash on Delivery']}
                          onChange={(e) => setSettings({
                            ...settings,
                            activeGateways: { ...settings.activeGateways, 'Cash on Delivery': e.target.checked }
                          })}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-bangla-green"></div>
                      </label>
                    </div>
                    <div className="space-y-2 font-sans">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">অফার ট্যাগ (Offer Tag Text)</span>
                        <input 
                          type="text"
                          placeholder="যেমন: পণ্য বুঝে মূল্য দিন"
                          value={settings.gatewayDetails?.['Cash on Delivery']?.discountText || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det['Cash on Delivery'] = { ...det['Cash on Delivery'], discountText: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold focus:border-[#006A4E] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-gray-400 font-bold">গেটওয়ে টিপস / বিবরণ (Notification Note)</span>
                        <input 
                          type="text"
                          placeholder="পেমেন্ট গেটওয়ে বিবরণ নোট"
                          value={settings.gatewayDetails?.['Cash on Delivery']?.note || ''}
                          onChange={(e) => {
                            const det = { ...settings.gatewayDetails };
                            det['Cash on Delivery'] = { ...det['Cash on Delivery'], note: e.target.value };
                            setSettings({ ...settings, gatewayDetails: det });
                          }}
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Card 2: Interactive Website Announcements Ribbon editor */}
              <div className="bg-white p-6 border border-gray-100 rounded-2xl shadow-sm space-y-4" id="announcement-banner-card">
                <h3 className="text-base font-bold text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-3 font-serif">
                  <Volume2 className="w-5 h-5 text-bangla-green" />
                  ঘোষণা ও নোটিশ স্ক্রোলিং রিবন (Website Announcement Message Header)
                </h3>
                <p className="text-[11px] text-gray-450 font-sans leading-relaxed">
                  ওয়েবসাইটের সর্বউপরে যে লাল/সবুজ রানিং ক্যাম্পেইন নোটিশ বারটি আছে, তার বার্তা যেকোনো সময় এখান থেকে পরিবর্তন করতে পারেন।
                </p>
                <div className="relative font-sans shadow-inner">
                  <input 
                    type="text"
                    required
                    maxLength={150}
                    value={settings.announcement || ''}
                    onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:border-bangla-green rounded-xl text-xs font-medium"
                    id="announcement-input"
                  />
                  <span className="absolute right-3.5 bottom-3 text-[10px] text-gray-400 font-mono font-bold">
                    {(settings.announcement || '').length} / 150
                  </span>
                </div>
              </div>

              {/* Card 3: Dynamic Delivery Rates */}
              <div className="bg-white p-6 border border-gray-100 rounded-2xl shadow-sm space-y-4" id="shipping-rates-card">
                <h3 className="text-base font-bold text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-3 font-serif">
                  <Package className="w-5 h-5 text-bangla-green" />
                  কুরিয়ার শিপিং চার্জ ও ডেলিভারি ফি কনফিগারেশন
                </h3>
                <div className="grid grid-cols-2 gap-4 font-sans">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold text-gray-700">অনলাইন পেমেন্ট ডেলিভারি চার্জ (Online Gateway Shipping - ৳) *</label>
                    <input 
                      type="number"
                      required
                      min={0}
                      value={settings.shippingCosts?.online || 0}
                      onChange={(e) => setSettings({
                        ...settings,
                        shippingCosts: { ...settings.shippingCosts, online: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-200 focus:bg-white font-semibold rounded-lg text-xs font-mono"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold text-gray-700">ক্যাশ অন ডেলিভারি চার্জ (COD Surcharge Delivery - ৳) *</label>
                    <input 
                      type="number"
                      required
                      min={0}
                      value={settings.shippingCosts?.cod || 0}
                      onChange={(e) => setSettings({
                        ...settings,
                        shippingCosts: { ...settings.shippingCosts, cod: parseInt(e.target.value) || 0 }
                      })}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-200 focus:bg-white font-semibold rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Right side: Dynamic Coupons Generator Panel */}
            <div className="lg:col-span-4 space-y-6">
              
              <div className="bg-white p-6 border border-gray-100 rounded-2xl shadow-sm space-y-4" id="promos-generator-card">
                <h3 className="text-base font-bold text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-3 font-serif">
                  <Tag className="w-5 h-5 text-bangla-green" />
                  উৎসব কুপন ও প্রমোকোড সিস্টেম (Dynamic Promo Coupons)
                </h3>
                
                {/* Coupon inputs */}
                <div className="space-y-3 p-3.5 bg-slate-50 border border-gray-150 rounded-2xl font-sans" id="coupon-creator-subform">
                  <p className="text-[10px] text-gray-500 font-bold uppercase leading-none mb-1">নতুন ডিসকাউন্ট কুপন তৈরি করুন</p>
                  <div className="space-y-2">
                    <input 
                      type="text"
                      placeholder="যেমন: POHELA20"
                      value={newPromoCode}
                      onChange={(e) => setNewPromoCode(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-mono placeholder:font-sans uppercase focus:border-bangla-green focus:outline-none"
                    />
                    <div className="flex gap-1.5">
                      <div className="relative flex-1">
                        <input 
                          type="number"
                          placeholder="১০%"
                          min={1}
                          max={99}
                          value={newPromoDiscount}
                          onChange={(e) => setNewPromoDiscount(parseInt(e.target.value) || 10)}
                          className="w-full pl-8 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-mono focus:border-bangla-green focus:outline-none"
                        />
                        <Percent className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddPromoCode}
                        className="bg-[#006A4E] text-white font-bold text-xs px-3 rounded-lg hover:bg-slate-900 cursor-pointer transition-colors"
                      >
                        তৈরি করুন
                      </button>
                    </div>
                  </div>
                </div>

                {/* List of Coupons */}
                <div className="space-y-2 max-h-[300px] overflow-y-auto" id="coupons-active-list">
                  <span className="text-[10px] text-gray-404 uppercase font-black tracking-wide block mt-3 mb-1">বর্তমানে সচল কুপন কোডগুলো:</span>
                  {(settings.promoCodes || []).length === 0 ? (
                    <p className="text-xs text-gray-405 italic py-3 text-center">কোন কুপন কোড নেই।</p>
                  ) : (
                    <div className="divide-y divide-gray-100 font-sans">
                      {settings.promoCodes.map((p: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between py-2.5 text-xs">
                          <div className="flex items-center gap-1">
                            <span className="font-mono font-bold text-gray-900 bg-slate-100 rounded px-1.5 py-0.5 leading-none">{p.code}</span>
                            <span className="text-[#006A4E] font-extrabold text-[11px]">({p.discount}% ছাড়)</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {/* Toggle active state */}
                            <button
                              type="button"
                              onClick={() => handleTogglePromoCode(p.code)}
                              className={`text-[10px] pb-0.5 pt-1 px-2.5 rounded-full font-bold cursor-pointer transition-all border ${
                                p.active 
                                  ? 'bg-green-50 text-green-700 border-green-200' 
                                  : 'bg-gray-100 text-gray-450 border-gray-200'
                              }`}
                            >
                              {p.active ? 'সচল' : 'বন্ধ'}
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={() => handleDeletePromoCode(p.code)}
                              className="p-1.5 text-bangla-red hover:bg-red-50 rounded-lg border border-transparent hover:border-red-150 cursor-pointer transition-colors"
                              title="কুপন মুছুন"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* Action Button footer */}
              <div className="bg-white p-5 border border-gray-100 rounded-2xl shadow-sm text-center" id="settings-save-pnl">
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="w-full py-3 bg-bangla-red hover:bg-[#A31621] text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-transparent hover:border-bangla-gold focus:outline-none"
                  id="settings-save-btn"
                >
                  {saveLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>সংরক্ষণ হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 text-bangla-gold" />
                      <span>সকল সিস্টেম সেটিংস সেভ করুন (Save Changes)</span>
                    </>
                  )}
                </button>
              </div>

            </div>

          </div>

        </form>
      )}

      {/* FLOAT MODAL: ADD / EDIT PRODUCT */}
      {isProductModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" id="admin-product-modal">
          <form 
            onSubmit={handleProductSubmit} 
            className="relative w-full max-w-lg bg-white rounded-2xl overflow-hidden shadow-2xl border border-gray-100 divide-y divide-gray-100 max-h-[85vh] overflow-y-auto"
            id="admin-product-form"
          >
            {/* Header */}
            <div className="bg-slate-50 p-6 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-1">
                <Package className="w-5 h-5 text-bangla-green" />
                <span>{editingProduct.id ? 'পণ্য সংশোধন করুন (Edit Product)' : 'নতুন পণ্য যোগ করুন (Add Product)'}</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsProductModalOpen(false);
                  setEditingProduct(null);
                }}
                className="text-gray-400 hover:text-gray-700 bg-white shadow-sm border p-1.5 rounded-full cursor-pointer"
                id="close-prod-modal-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Inputs list */}
            <div className="p-6 space-y-4">
              {/* Product title name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">পণ্যের নাম (Product Title) *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: Tangail Handloom Sharee"
                  value={editingProduct.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-bangla-green focus:border-transparent focus:outline-none"
                />
              </div>

              {/* Grid 2x2 Category and Rating */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">শ্রেণী (Category) *</label>
                  <select
                    value={editingProduct.category || 'Traditional Wear'}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-1 focus:ring-bangla-green"
                  >
                    <option value="Traditional Wear">Traditional Wear</option>
                    <option value="Handicrafts & Decor">Handicrafts & Decor</option>
                    <option value="Heritage Food">Heritage Food</option>
                    <option value="Silk & Fabrics">Silk & Fabrics</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">মূল্য (Price in BDT) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingProduct.price || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono font-bold focus:ring-1 focus:ring-bangla-green focus:border-transparent focus:outline-none"
                  />
                </div>
              </div>

              {/* Stock inventory and Photo URL */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">স্টক সংখ্যা (Inventory Stock) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingProduct.stock === undefined ? 10 : editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono focus:ring-1 focus:ring-bangla-green focus:border-transparent focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5 flex flex-col justify-end">
                  <label className="flex items-center gap-1 text-xs font-bold text-gray-700 uppercase cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={!!editingProduct.featured}
                      onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                      className="rounded border-gray-300 text-bangla-green focus:ring-bangla-green"
                    />
                    <span>সেরা পণ্য (Featured)</span>
                  </label>
                </div>
              </div>

              {/* Photo URL */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">ছবির লিংক (Unsplash Photo Link) *</label>
                <div className="relative">
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/..."
                    value={editingProduct.image || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-bangla-green focus:border-transparent focus:outline-none"
                  />
                  <Image className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
                <p className="text-[10px] text-gray-400">
                  উচ্চ মানের ছবির জন্য Unsplash CDN ঠিকানা অথবা সাধারণ কোনো ছবির URL ব্যবহার করুন।
                </p>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">পণ্যের বিবরণ (Description Detail)</label>
                <textarea
                  rows={3}
                  placeholder="যেমন: ঐতিহ্যবাহী কুটির শিল্পীদের হাতের ছোঁয়ায় তৈরিকৃত..."
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium focus:ring-1 focus:ring-bangla-green"
                ></textarea>
              </div>
            </div>

            {/* Bottom Actions footer */}
            <div className="bg-slate-50 px-6 py-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsProductModalOpen(false);
                  setEditingProduct(null);
                }}
                className="px-4 py-2 border border-gray-250 bg-white hover:bg-gray-50 text-xs font-semibold rounded-lg cursor-pointer"
              >
                বাতিল (Cancel)
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-bangla-green hover:bg-bangla-green-hover text-white text-xs font-bold rounded-lg cursor-pointer border border-transparent hover:border-bangla-gold transition-colors"
                id="save-prod-btn"
              >
                পণ্য সংরক্ষণ করুন (Save Product)
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
