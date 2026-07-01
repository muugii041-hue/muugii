import React from 'react';
import { Plus } from 'lucide-react';
import { Product } from '../types';
import { formatPrice } from '../utils';

interface Props {
  key?: React.Key;
  product: Product;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, onAdd }: Props) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col gap-3 group hover:shadow-md transition-shadow">
      <div className="aspect-square bg-slate-50 rounded-xl flex items-center justify-center relative overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
        />
      </div>
      <div className="space-y-1 flex flex-col flex-grow">
        <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest truncate">{product.category}</div>
        <div className="text-sm font-bold text-slate-800 line-clamp-1" title={product.name}>{product.name}</div>
        <div className="flex justify-between items-center pt-2 mt-auto">
          <span className="text-indigo-600 font-black text-sm">{formatPrice(product.price)}</span>
          <button
            onClick={() => onAdd(product)}
            className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center hover:bg-slate-800 active:scale-95 transition-all"
            aria-label="Сагсанд нэмэх"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
