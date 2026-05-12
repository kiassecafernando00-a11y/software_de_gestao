'use client';

import React from 'react';
import { ChevronDown, MoreHorizontal, CheckCircle2, Clock, XCircle, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

interface Column {
    key: string;
    header: string;
    width?: string;
    align?: 'left' | 'center' | 'right';
    render?: (value: any, row: any) => React.ReactNode;
}

interface ERPTableProps {
    columns: Column[];
    data: any[];
    onRowClick?: (row: any) => void;
    loading?: boolean;
}

export function ERPTable({ columns, data, onRowClick, loading }: ERPTableProps) {
    return (
        <div className="flex flex-col h-full bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-100">
            <div className="flex-1 overflow-auto custom-scrollbar">
                <table className="w-full border-collapse text-[13px] table-fixed font-sans">
                    <thead className="sticky top-0 z-10 bg-slate-50/80 backdrop-blur-md">
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    style={{ width: col.width || 'auto' }}
                                    className="px-5 py-4 text-left font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100"
                                >
                                    <div className={`flex items-center gap-1 ${col.align === 'center' ? 'justify-center' : col.align === 'right' ? 'justify-end' : ''}`}>
                                        {col.header}
                                    </div>
                                </th>
                            ))}
                            <th className="w-12 border-b border-slate-100"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {loading ? (
                            Array.from({ length: 8 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    {columns.map((col) => (
                                        <td key={col.key} className="px-5 py-4">
                                            <div className="h-4 bg-slate-100 rounded-full w-full opacity-60"></div>
                                        </td>
                                    ))}
                                    <td className="px-5 py-4"></td>
                                </tr>
                            ))
                        ) : data.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + 1} className="px-5 py-24 text-center">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                                            <AlertCircle size={32} />
                                        </div>
                                        <span className="text-[14px] font-bold text-slate-400">Nenhum registro disponível</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            data.map((row, rowIndex) => (
                                <tr
                                    key={row.id || rowIndex}
                                    onClick={() => onRowClick?.(row)}
                                    className="group transition-all cursor-pointer hover:bg-blue-50/50"
                                >
                                    {columns.map((col) => (
                                        <td
                                            key={col.key}
                                            className={`
                                              px-5 py-4 text-slate-600 font-semibold tracking-tight
                                              ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''}
                                            `}
                                        >
                                            {col.render ? col.render(row[col.key], row) : row[col.key]}
                                        </td>
                                    ))}
                                    <td className="px-2 text-right">
                                        <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-all">
                                            <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-blue-600 hover:text-white transition-all text-slate-400">
                                                <MoreHorizontal size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination UI - Modern Style */}
            <div className="shrink-0 h-16 bg-white border-t border-slate-50 flex items-center justify-between px-6">
                <div className="flex items-center gap-6">
                    <span className="text-[13px] font-bold text-slate-400 uppercase tracking-widest">
                        Total <span className="text-blue-600 ml-1">{data.length}</span>
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <span className="text-[13px] font-bold text-slate-500">Página 1 de 1</span>
                    <div className="flex gap-2">
                        <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all disabled:opacity-30 shadow-sm" disabled>
                            <ChevronLeft size={18} />
                        </button>
                        <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all disabled:opacity-30 shadow-sm" disabled>
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

