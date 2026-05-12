'use client';

import { Search, Box, Tag } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Item } from '@/types/pos';

interface POSProductGridProps {
    loading: boolean;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    handleSearchKeyDown: (e: React.KeyboardEvent) => void;
    filterCategory: string;
    setFilterCategory: (category: string) => void;
    categories: string[];
    filteredItems: Item[];
    onAddToCart: (item: Item) => void;
}

export function POSProductGrid({
    loading,
    searchTerm,
    setSearchTerm,
    handleSearchKeyDown,
    filterCategory,
    setFilterCategory,
    categories,
    filteredItems,
    onAddToCart
}: POSProductGridProps) {
    return (
        <div className="flex flex-col h-full bg-[#f4f6f9] overflow-hidden border-r border-[#c8d0d8] select-none">

            {/* 1. Search Header */}
            <div className="relative border-b border-[#c8d0d8] bg-white shrink-0">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="text-slate-400" size={18} strokeWidth={2.5} />
                </div>
                <input
                    type="text"
                    placeholder="BUSCAR PRODUTO OU CÓDIGO DE BARRAS (CTRL + F)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    className="w-full bg-transparent border-none h-[42px] pl-11 pr-4 text-[11px] font-bold placeholder:text-slate-400 focus:outline-none uppercase tracking-tight text-slate-700"
                    autoFocus
                />
            </div>

            {/* 2. Category Ribbon */}
            <div className="flex items-center px-4 bg-white border-b border-[#c8d0d8] overflow-x-auto scrollbar-hide shrink-0">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setFilterCategory(cat)}
                        className={`
                            px-3 py-2 text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-colors border-b-[3px]
                            ${filterCategory === cat
                                ? 'border-[#1d4ed8] text-[#1d4ed8]'
                                : 'border-transparent text-[#1f2937] hover:text-[#1d4ed8]'}
                        `}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* 3. High-Density Product Grid */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar min-h-0 bg-white">
                {loading ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4 animate-pulse">
                        <Box size={40} strokeWidth={1.5} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Sincronizando Catálogo...</span>
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4">
                        <div className="p-8 bg-slate-50 border-2 border-dashed border-[#c8d0d8]">
                            <Search size={48} strokeWidth={1} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest">Nenhum Registro Localizado</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-[2px] bg-[#c8d0d8] border border-[#c8d0d8]">
                        {filteredItems.map(item => (
                            <ProductCard
                                key={item.id}
                                item={item}
                                onClick={() => onAddToCart(item)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function ProductCard({ item, onClick }: { item: Item; onClick: () => void }) {
    const isService = item.type === 'SERVICE';
    const isOutOfStock = !isService && (item.stock || 0) <= 0;

    return (
        <button
            onClick={onClick}
            disabled={isOutOfStock}
            className={`
                group relative flex flex-col p-3 bg-white transition-colors text-left h-[130px] w-full
                hover:bg-slate-50 active:bg-slate-100
                ${isOutOfStock ? 'opacity-60 grayscale cursor-not-allowed' : ''}
            `}
        >
            {/* Context Header */}
            <div className="flex justify-between items-start w-full mb-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
                    {item.barcode || item.code || 'S/ REF'}
                </span>
                <div className={`
                    px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest leading-none
                    ${isService ? 'bg-sky-100 text-sky-700' : 'bg-[#f4f6f9] text-[#1f2937]'}
                `}>
                    {item.category || (isService ? 'SERVIÇO' : 'GERAL')}
                </div>
            </div>

            {/* Title */}
            <h3 className="text-[12px] font-black text-[#1f2937] leading-[1.1] uppercase tracking-tighter line-clamp-2 mt-1">
                {item.name}
            </h3>

            {/* Footer */}
            <div className="mt-auto flex items-end justify-between w-full">
                <div className="flex flex-col">
                    <span className="text-[8px] font-bold text-slate-400 leading-none mb-0.5 tracking-widest">PREV.</span>
                    <div className="text-[13px] font-black text-slate-900 flex items-baseline gap-1 leading-none tracking-tighter">
                        {new Intl.NumberFormat('pt-AO', { maximumFractionDigits: 0 }).format(item.price)}
                        <span className="text-[9px]">Kz</span>
                    </div>
                </div>

                {!isService && (
                    <div className={`
                        px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest leading-none
                        ${isOutOfStock ? 'bg-red-50 text-red-600' : 'text-slate-500'}
                    `}>
                        {item.stock} UN
                    </div>
                )}
            </div>
        </button>
    );
}
