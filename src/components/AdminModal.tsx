import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Trash2, FolderPlus, PackagePlus, ShieldAlert } from 'lucide-react';
import { Product, AppSettings } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  categories: string[];
  settings: AppSettings;
  onAddCategory: (name: string) => void;
  onRemoveCategory: (name: string) => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onRemoveProduct: (id: string) => void;
  onUpdateSettings: (settings: AppSettings) => void;
}

export function AdminModal({
  isOpen, onClose, products, categories, settings,
  onAddCategory, onRemoveCategory, onAddProduct, onRemoveProduct, onUpdateSettings
}: Props) {
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'settings'>('products');
  
  // Category state
  const [newCatName, setNewCatName] = useState('');
  
  // Product state
  const [newProdName, setNewProdName] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCat, setNewProdCat] = useState(categories[0] || '');
  const [newProdImg, setNewProdImg] = useState('');

  // Settings state
  const [bankName, setBankName] = useState(settings.bankName);
  const [accountNumber, setAccountNumber] = useState(settings.accountNumber);
  const [qpayImage, setQpayImage] = useState(settings.qpayImage);

  useEffect(() => {
    setBankName(settings.bankName);
    setAccountNumber(settings.accountNumber);
    setQpayImage(settings.qpayImage);
  }, [settings]);

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCatName.trim()) {
      onAddCategory(newCatName.trim());
      setNewCatName('');
    }
  };

  const handleAddProd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProdName && newProdPrice && newProdCat) {
      onAddProduct({
        name: newProdName,
        description: newProdDesc,
        price: Number(newProdPrice),
        category: newProdCat,
        image: newProdImg || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=400&auto=format&fit=crop'
      });
      setNewProdName('');
      setNewProdDesc('');
      setNewProdPrice('');
      setNewProdImg('');
    }
  };

  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    onUpdateSettings({ bankName, accountNumber, qpayImage });
    setTimeout(() => {
      setIsSaving(false);
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col relative z-10"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-100 shrink-0">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <ShieldAlert className="w-6 h-6 text-indigo-600" />
                Админ Удирдлага
              </h2>
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex border-b border-slate-100 shrink-0">
              <button
                className={`flex-1 py-4 font-bold text-sm transition-colors ${activeTab === 'products' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/30' : 'text-slate-500 hover:text-slate-700'}`}
                onClick={() => setActiveTab('products')}
              >
                Бараанууд
              </button>
              <button
                className={`flex-1 py-4 font-bold text-sm transition-colors ${activeTab === 'categories' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/30' : 'text-slate-500 hover:text-slate-700'}`}
                onClick={() => setActiveTab('categories')}
              >
                Ангилал
              </button>
              <button
                className={`flex-1 py-4 font-bold text-sm transition-colors ${activeTab === 'settings' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/30' : 'text-slate-500 hover:text-slate-700'}`}
                onClick={() => setActiveTab('settings')}
              >
                Тохиргоо
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
              {activeTab === 'categories' && (
                <div className="space-y-8">
                  <form onSubmit={handleAddCat} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex gap-3">
                    <input 
                      type="text" 
                      placeholder="Шинэ ангиллын нэр..."
                      value={newCatName}
                      onChange={e => setNewCatName(e.target.value)}
                      className="flex-1 px-4 py-3 bg-slate-50 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button type="submit" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
                      <FolderPlus className="w-4 h-4" />
                      Нэмэх
                    </button>
                  </form>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {categories.map(cat => (
                      <div key={cat} className="bg-white px-4 py-3 rounded-xl border border-slate-100 flex items-center justify-between group shadow-sm">
                        <span className="font-bold text-sm text-slate-700">{cat}</span>
                        <button onClick={() => onRemoveCategory(cat)} className="text-slate-300 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <div className="space-y-8">
                  <form onSubmit={handleAddProd} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-800 mb-2">Шинэ бараа нэмэх</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input 
                        type="text" placeholder="Нэр" required value={newProdName} onChange={e => setNewProdName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <input 
                        type="number" placeholder="Үнэ (₮)" required value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <select 
                        required value={newProdCat} onChange={e => setNewProdCat(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="" disabled>Ангилал сонгох</option>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input 
                        type="url" placeholder="Зургийн холбоос (URL)" value={newProdImg} onChange={e => setNewProdImg(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <textarea 
                        placeholder="Тайлбар" value={newProdDesc} onChange={e => setNewProdDesc(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 md:col-span-2"
                        rows={2}
                      />
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2">
                      <PackagePlus className="w-4 h-4" />
                      Бараа нэмэх
                    </button>
                  </form>

                  <div className="space-y-3">
                    {products.map(product => (
                      <div key={product.id} className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-4 group shadow-sm">
                        <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded-lg bg-slate-50" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm text-slate-800 truncate">{product.name}</h4>
                          <span className="text-xs text-slate-400 font-medium">{product.category} • ₮{product.price}</span>
                        </div>
                        <button onClick={() => onRemoveProduct(product.id)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activeTab === 'settings' && (
                <div className="space-y-8">
                  <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-800 mb-2">Төлбөрийн тохиргоо</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Хүлээн авагчийн банк</label>
                        <input 
                          type="text" required value={bankName} onChange={e => setBankName(e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Дансны дугаар</label>
                        <input 
                          type="text" required value={accountNumber} onChange={e => setAccountNumber(e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">QPay QR зургийн холбоос</label>
                        <input 
                          type="url" required value={qpayImage} onChange={e => setQpayImage(e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                    <button type="submit" disabled={isSaving} className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors flex items-center justify-center disabled:opacity-50">
                      {isSaving ? 'Хадгалж байна...' : 'Хадгалах'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
