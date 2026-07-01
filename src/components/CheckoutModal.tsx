import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, QrCode, Building2, CheckCircle2, ArrowLeft } from 'lucide-react';
import { formatPrice } from '../utils';
import { AppSettings } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  onSuccess: () => void;
  settings: AppSettings;
}

export function CheckoutModal({ isOpen, onClose, total, onSuccess, settings }: Props) {
  const [step, setStep] = useState<'method' | 'details' | 'success'>('method');
  const [paymentMethod, setPaymentMethod] = useState<'qpay' | 'bank' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleMethodSelect = (method: 'qpay' | 'bank') => {
    setPaymentMethod(method);
    setStep('details');
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setStep('success');
    }, 1500);
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep('method');
      setPaymentMethod(null);
    }, 300);
  };

  const handleDone = () => {
    onSuccess();
    handleClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={step !== 'success' && !isProcessing ? handleClose : undefined}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative z-10 flex flex-col min-h-[400px]"
          >
            {step !== 'success' && (
              <div className="flex items-center justify-between p-6 border-b border-slate-100 shrink-0">
                <div className="flex items-center gap-3">
                  {step === 'details' && (
                    <button onClick={() => setStep('method')} className="p-1 hover:bg-slate-100 rounded-lg transition-colors">
                      <ArrowLeft className="w-5 h-5 text-slate-600" />
                    </button>
                  )}
                  <h2 className="text-xl font-bold text-slate-800">Төлбөр төлөх</h2>
                </div>
                {!isProcessing && (
                  <button onClick={handleClose} className="p-2 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 rounded-full transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}

            <div className="flex-1 p-6 flex flex-col bg-slate-50/50">
              {step === 'method' && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col h-full">
                  <div className="text-center mb-8">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-widest mb-2">Төлөх дүн</p>
                    <p className="text-4xl font-black text-indigo-600">{formatPrice(total)}</p>
                  </div>
                  
                  <div className="space-y-3 mt-auto">
                    <button onClick={() => handleMethodSelect('qpay')} className="w-full bg-white p-4 rounded-2xl border border-slate-200 hover:border-indigo-600 hover:shadow-md transition-all flex items-center gap-4 group">
                      <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                        <QrCode className="w-6 h-6" />
                      </div>
                      <div className="text-left flex-1">
                        <h4 className="font-bold text-slate-800">QPay</h4>
                        <p className="text-xs text-slate-500 font-medium">QR код уншуулах</p>
                      </div>
                    </button>
                    
                    <button onClick={() => handleMethodSelect('bank')} className="w-full bg-white p-4 rounded-2xl border border-slate-200 hover:border-indigo-600 hover:shadow-md transition-all flex items-center gap-4 group">
                      <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <div className="text-left flex-1">
                        <h4 className="font-bold text-slate-800">Банкны шилжүүлэг</h4>
                        <p className="text-xs text-slate-500 font-medium">Дансаар шилжүүлэх</p>
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'details' && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full">
                  <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-6 flex justify-between items-center">
                    <span className="text-slate-500 font-medium text-sm">Төлөх дүн:</span>
                    <span className="font-black text-indigo-600 text-lg">{formatPrice(total)}</span>
                  </div>

                  {paymentMethod === 'qpay' && (
                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <div className="w-48 h-48 bg-white rounded-3xl border border-slate-200 shadow-sm p-4 flex items-center justify-center mb-6 relative overflow-hidden">
                        {isProcessing ? (
                          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                            <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                          </div>
                        ) : null}
                        <img src={settings.qpayImage} alt="QPay QR" className="w-full h-full object-contain opacity-90" />
                      </div>
                      <p className="text-sm text-slate-500 font-medium px-4">
                        Банкны аппликейшнээрээ QR кодыг уншуулж төлбөрөө төлнө үү.
                      </p>
                      <button onClick={handlePay} disabled={isProcessing} className="mt-8 w-full bg-indigo-600 text-white font-bold text-sm py-3.5 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50">
                        {isProcessing ? 'Шалгаж байна...' : 'Төлбөр төлсөн'}
                      </button>
                    </div>
                  )}

                  {paymentMethod === 'bank' && (
                    <div className="flex-1 flex flex-col">
                      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 mb-6">
                        <div>
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-1">Хүлээн авагчийн банк</p>
                          <p className="font-bold text-slate-800">{settings.bankName}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-1">Дансны дугаар</p>
                          <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            <p className="font-mono font-bold text-indigo-600">{settings.accountNumber}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-1">Гүйлгээний утга</p>
                          <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            <p className="font-mono font-bold text-indigo-600 text-sm">Утасны дугаараа бичнэ үү</p>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-slate-500 font-medium text-center">
                        Гүйлгээ хийгдсэний дараа автоматаар баталгаажих болно.
                      </p>
                      <button onClick={handlePay} disabled={isProcessing} className="mt-auto w-full bg-indigo-600 text-white font-bold text-sm py-3.5 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 shadow-lg shadow-indigo-600/20">
                        {isProcessing ? 'Шалгаж байна...' : 'Төлбөр шилжүүлсэн'}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {step === 'success' && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex flex-col items-center justify-center text-center p-6">
                  <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Баярлалаа!</h3>
                  <p className="text-slate-500 font-medium mb-8">
                    Таны төлбөр амжилттай хийгдлээ. Бид тун удахгүй тантай холбогдох болно.
                  </p>
                  <button onClick={handleDone} className="w-full bg-slate-900 text-white font-bold text-sm py-3.5 rounded-xl hover:bg-slate-800 transition-colors">
                    Хаах
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
