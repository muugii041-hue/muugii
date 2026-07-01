import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { CartItem } from '../types';
import { formatPrice } from '../utils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: (total: number) => void;
}

export function CartModal({ isOpen, onClose, items, onUpdateQuantity, onRemove, onCheckout }: Props) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
          />

          {/* Cart Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <ShoppingBag className="w-6 h-6 text-indigo-600" />
                Таны сагс
              </h2>
              <button
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4">
                  <ShoppingBag className="w-16 h-16 opacity-20 mb-2 text-slate-500" />
                  <p className="text-sm font-bold text-slate-500">Сагс хоосон байна</p>
                  <button
                    onClick={onClose}
                    className="mt-2 text-xs font-bold text-indigo-600 underline underline-offset-4 hover:text-indigo-700 transition-colors"
                  >
                    Буцаад дэлгүүр хэсэх
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  <AnimatePresence>
                    {items.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex gap-4 group bg-white p-3 rounded-2xl border border-slate-100 shadow-sm"
                      >
                        <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-50 shrink-0 border border-slate-100 flex items-center justify-center">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div className="flex justify-between items-start gap-2">
                            <h3 className="font-bold text-slate-800 line-clamp-2 text-sm leading-snug">{item.name}</h3>
                            <button
                              onClick={() => onRemove(item.id)}
                              className="text-slate-300 hover:text-red-500 transition-colors p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <span className="font-black text-indigo-600 text-sm">{formatPrice(item.price)}</span>
                            <div className="flex items-center gap-2 bg-slate-50 rounded-lg p-1 border border-slate-100">
                              <button
                                onClick={() => onUpdateQuantity(item.id, -1)}
                                className="p-1 text-slate-600 hover:bg-white hover:shadow-sm hover:text-indigo-600 rounded transition-all disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:shadow-none"
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-4 text-center text-xs font-bold text-slate-800">{item.quantity}</span>
                              <button
                                onClick={() => onUpdateQuantity(item.id, 1)}
                                className="p-1 text-slate-600 hover:bg-white hover:shadow-sm hover:text-indigo-600 rounded transition-all"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-slate-200 bg-white">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">Нийт төлөх дүн:</span>
                  <span className="text-xl font-black text-slate-900">{formatPrice(total)}</span>
                </div>
                <button 
                  onClick={() => onCheckout(total)}
                  className="w-full bg-indigo-600 text-white font-bold text-sm py-3.5 rounded-xl hover:bg-indigo-700 transition-colors active:scale-[0.98] shadow-lg shadow-indigo-600/20">
                  Худалдан авах (Checkout)
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
