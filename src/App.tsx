import { useState, useMemo, useEffect } from 'react';
import { ShoppingBag, Store, Settings } from 'lucide-react';
import { ProductCard } from './components/ProductCard';
import { CartModal } from './components/CartModal';
import { AdminModal } from './components/AdminModal';
import { ChatBot } from './components/ChatBot';
import { CheckoutModal } from './components/CheckoutModal';
import { Product, CartItem, AppSettings } from './types';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    bankName: '',
    accountNumber: '',
    qpayImage: ''
  });
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutTotal, setCheckoutTotal] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(data => {
        setProducts(data.products || []);
        setCategories(data.categories || []);
        setSettings(data.settings || { bankName: '', accountNumber: '', qpayImage: '' });
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to load data:', err);
        setIsLoading(false);
      });
  }, []);

  const filteredProducts = selectedCategory
    ? products.filter(p => p.category === selectedCategory)
    : products;

  // Cart logic...
  const handleAddToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQuantity = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const handleRemoveFromCart = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  // Admin Logic...
  const handleAddCategory = async (name: string) => {
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      setCategories(data.categories);
    } catch (error) {
      console.error(error);
    }
  };

  const handleRemoveCategory = async (name: string) => {
    try {
      const res = await fetch(`/api/categories/${encodeURIComponent(name)}`, { method: 'DELETE' });
      const data = await res.json();
      setCategories(data.categories);
      setProducts(data.products);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddProduct = async (product: Omit<Product, 'id'>) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      const data = await res.json();
      setProducts(data.products);
    } catch (error) {
      console.error(error);
    }
  };

  const handleRemoveProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      setProducts(data.products);
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateSettings = async (newSettings: AppSettings) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      const data = await res.json();
      setSettings(data.settings);
    } catch (error) {
      console.error(error);
    }
  };

  const cartItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = (total: number) => {
    setIsCartOpen(false);
    setCheckoutTotal(total);
    setIsCheckoutOpen(true);
  };

  const handleCheckoutSuccess = () => {
    setCartItems([]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header Navigation */}
      <nav className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shrink-0 z-30 sticky top-0">
        <div className="flex items-center gap-10">
          <div className="text-2xl font-black tracking-tighter text-indigo-600 flex items-center gap-2">
            <Store className="w-6 h-6" />
            Цахим Дэлгүүр
          </div>
        </div>
        
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => setIsAdminOpen(true)}
            className="p-2 text-slate-600 hover:text-indigo-600 transition-colors bg-slate-50 hover:bg-indigo-50 rounded-full"
            title="Админ"
          >
            <Settings className="w-5 h-5" />
          </button>
          
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 text-slate-600 hover:text-indigo-600 transition-colors"
            aria-label="Сагс нээх"
          >
            <ShoppingBag className="w-6 h-6" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold shadow-sm">
                {cartItemsCount}
              </span>
            )}
          </button>
        </div>
      </nav>

      <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6 max-w-7xl mx-auto w-full">
        {/* Hero Promotion */}
        <section className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-indigo-500 rounded-3xl p-6 sm:p-10 flex items-center relative overflow-hidden shrink-0 shadow-xl">
          <div className="relative z-10 w-full md:w-1/2 space-y-4">
            <span className="bg-white/20 text-white text-[10px] px-3 py-1 rounded-full uppercase tracking-widest font-bold inline-block">
              Намрын шинэ цуглуулга
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              Өдөр бүрийн хэрэглээ, Өөрийн гэсэн загвар
            </h1>
            <p className="text-indigo-100 text-sm max-w-sm">
              Хамгийн сүүлийн үеийн бараа бүтээгдэхүүнийг нэг дороос, хямд үнээр худалдан аваарай.
            </p>
            <button className="bg-white text-indigo-600 px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg hover:bg-slate-50 transition-colors">
              Одоо үзэх
            </button>
          </div>
          <div className="hidden md:block absolute right-10 -bottom-10 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
          <div className="hidden md:flex absolute -right-5 top-1/2 -translate-y-1/2 w-72 h-72 items-center justify-center">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl w-full h-full border border-white/20 flex items-center justify-center shadow-inner">
               <Store className="text-white/40 w-32 h-32" />
            </div>
          </div>
        </section>

        {/* Categories */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 shrink-0 items-center">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-6 py-2.5 rounded-full whitespace-nowrap text-xs sm:text-sm font-semibold transition-all ${
              selectedCategory === null
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 shadow-sm'
            }`}
          >
            Бүгд
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2.5 rounded-full whitespace-nowrap text-xs sm:text-sm font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 shadow-sm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <section className="flex flex-col gap-4 mb-8">
          <h2 className="text-lg font-bold text-slate-800">Танд санал болгох</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={handleAddToCart}
              />
            ))}
          </div>
          
          {filteredProducts.length === 0 && (
            <div className="text-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-100 shadow-sm mt-4">
              <Store className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <h3 className="text-lg font-bold text-slate-800 mb-1">Бараа олдсонгүй</h3>
              <p className="text-sm">Таны хайсан ангилалд одоогоор бараа байхгүй байна.</p>
            </div>
          )}
        </section>
      </main>

      {/* Bottom Info Strip */}
      <footer className="h-auto py-4 sm:h-12 bg-white border-t border-slate-200 px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between shrink-0 gap-4 sm:gap-0 mt-auto">
        <div className="flex flex-wrap justify-center gap-4 sm:gap-8 text-[10px] text-slate-500 font-medium uppercase tracking-wider">
          <span className="flex items-center gap-1">🛡️ 100% Баталгаатай</span>
          <span className="flex items-center gap-1">🚚 Үнэгүй хүргэлт</span>
          <span className="flex items-center gap-1">🔄 24 цагт буцаалт</span>
        </div>
        <div className="text-[10px] text-slate-400 font-medium text-center">
          © 2024 Цахим Дэлгүүр. Бүх эрх хуулиар хамгаалагдсан.
        </div>
      </footer>

      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleRemoveFromCart}
        onCheckout={handleCheckout}
      />

      <CheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        total={checkoutTotal}
        onSuccess={handleCheckoutSuccess}
        settings={settings}
      />

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        products={products}
        categories={categories}
        settings={settings}
        onAddCategory={handleAddCategory}
        onRemoveCategory={handleRemoveCategory}
        onAddProduct={handleAddProduct}
        onRemoveProduct={handleRemoveProduct}
        onUpdateSettings={handleUpdateSettings}
      />
      
      <ChatBot />
    </div>
  );
}
