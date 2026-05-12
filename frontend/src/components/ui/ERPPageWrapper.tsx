'use client';

import React, { ReactNode } from 'react';
import { RefreshCw, ChevronRight, ArrowLeft } from 'lucide-react';

// Main Page Wrapper Component
export function ERPPageWrapper({ children }: { children: ReactNode }) {
    return (
        <div className="flex flex-col h-full bg-transparent overflow-hidden font-sans">
            {children}
        </div>
    );
}

// ─── Context Header ──────────────────────────────────────────────────────────
interface ContextHeaderProps {
    icon: React.ElementType;
    title: string;
    subtitle: string;
    breadcrumb?: string[];
    onRefresh?: () => void;
    loading?: boolean;
    statusText?: string;
    statusOk?: boolean;
    rightContent?: ReactNode;
    children?: ReactNode;
    onBack?: () => void;
}

export function ContextHeader({
    icon: Icon,
    title,
    subtitle,
    breadcrumb,
    onRefresh,
    loading,
    statusText = 'Online',
    statusOk = true,
    rightContent,
    children,
    onBack,
}: ContextHeaderProps) {
    return (
        <div className="flex items-center justify-between px-2 py-4 shrink-0 transition-all">
            <div className="flex items-center gap-4">
                {onBack ? (
                    <button
                        onClick={onBack}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm"
                    >
                        <ArrowLeft size={18} />
                    </button>
                ) : (
                    <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/20">
                        <Icon size={22} />
                    </div>
                )}
                <div>
                    <div className="flex items-center gap-2 mb-0.5">
                        {breadcrumb?.map((crumb, i) => (
                            <React.Fragment key={i}>
                                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">{crumb}</span>
                                {i < breadcrumb.length - 1 && <ChevronRight size={10} className="text-slate-300" />}
                            </React.Fragment>
                        ))}
                    </div>
                    <h1 className="text-xl font-bold text-slate-900 leading-tight">{title}</h1>
                    <p className="text-[12px] text-slate-500 font-medium">{subtitle}</p>
                </div>
            </div>

            <div className="flex items-center gap-4">
                {children}
                {rightContent}

                {onRefresh && (
                    <button
                        onClick={onRefresh}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm"
                        title="Atualizar dados"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                )}
            </div>
        </div>
    );
}

// ─── Filter Bar ──────────────────────────────────────────────────────────────
interface FilterBarProps {
    searchValue?: string;
    onSearchChange?: (v: string) => void;
    searchPlaceholder?: string;
    children?: ReactNode;    // botões de ação à direita
    leftContent?: ReactNode; // filtros adicionais à esquerda
    totalRecords?: number;
}

export function FilterBar({
    searchValue,
    onSearchChange,
    searchPlaceholder = 'Pesquisar...',
    children,
    leftContent,
    totalRecords,
}: FilterBarProps) {
    return (
        <div className="flex items-center gap-3 px-1 py-3 shrink-0">
            {/* Search Pill */}
            {onSearchChange !== undefined && (
                <div className="flex items-center bg-white border border-slate-200 rounded-full flex-1 max-w-md h-10 shadow-sm focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all px-1">
                    <span className="pl-3 pr-2 text-slate-400">🔍</span>
                    <input
                        className="flex-1 bg-transparent border-none outline-none text-[14px] font-medium text-slate-700 placeholder:text-slate-400"
                        placeholder={searchPlaceholder}
                        value={searchValue ?? ''}
                        onChange={(e) => onSearchChange?.(e.target.value)}
                    />
                </div>
            )}
            {leftContent}
            <div className="flex-1" />
            <div className="flex items-center gap-2">
                {totalRecords !== undefined && (
                    <div className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full text-[12px] font-bold">
                        {totalRecords} <span className="text-slate-400 font-medium">Registros</span>
                    </div>
                )}
                {children}
            </div>
        </div>
    );
}

// ─── Action Button ────────────────────────────────────────────────────────────
interface ActionButtonProps {
    icon?: React.ElementType;
    label: string;
    onClick?: () => void;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    disabled?: boolean;
    title?: string;
    className?: string;
    fullWidth?: boolean;
}

export function ActionButton({ icon: Icon, label, onClick, variant = 'secondary', disabled, title, className = '', fullWidth }: ActionButtonProps) {
    const base = 'inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-bold rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm active:scale-95';
    const variants = {
        primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200',
        secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50',
        danger: 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100',
        ghost: 'bg-transparent text-slate-600 hover:bg-slate-100',
    };
    const widthClass = fullWidth ? 'w-full justify-center' : '';

    return (
        <button
            className={`${base} ${variants[variant]} ${widthClass} ${className}`}
            onClick={onClick}
            disabled={disabled}
            title={title}
        >
            {Icon && <Icon size={16} />}
            {label}
        </button>
    );
}

// ─── Module Navigation Card ──────────────────────────────────────────────────
interface ModuleCardProps {
    icon: React.ElementType;
    title: string;
    subtitle: string;
    badge?: string;
    badgeColor?: string;
    onClick?: () => void;
    color?: string;
    className?: string;
}

export function ModuleCard({ icon: Icon, title, subtitle, badge, badgeColor = '#2563eb', onClick, color = '#2563eb', className = '' }: ModuleCardProps) {
    return (
        <button
            onClick={onClick}
            className={`w-full text-left bg-white border border-slate-100 rounded-3xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden flex flex-col gap-4 ${className}`}
        >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-50 to-transparent rounded-bl-[100px] opacity-0 group-hover:opacity-100 transition-opacity"></div>

            <div className="flex items-start justify-between relative z-10">
                <div
                    className="w-14 h-14 flex items-center justify-center rounded-2xl transition-all group-hover:scale-110 shadow-lg shadow-blue-500/10"
                    style={{ backgroundColor: `${color}`, color: '#ffffff' }}
                >
                    <Icon size={30} />
                </div>
                {badge && (
                    <span
                        className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full"
                        style={{ color: '#ffffff', backgroundColor: badgeColor }}
                    >
                        {badge}
                    </span>
                )}
            </div>
            <div className="relative z-10">
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{title}</h3>
                <p className="text-[13px] font-medium text-slate-400 mt-1">{subtitle}</p>
            </div>
            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mt-2 relative">
                <div className="absolute top-0 left-0 h-full w-0 group-hover:w-full bg-blue-600 transition-all duration-500"></div>
            </div>
        </button>
    );
}

// ─── KPI Strip Item ──────────────────────────────────────────────────────────
interface KPIItemProps {
    label: string;
    value: string | number;
    subLabel?: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
    highlight?: boolean;
    icon?: React.ElementType;
}

export function KPIItem({ label, value, subLabel, trend, trendValue, highlight, icon: Icon }: KPIItemProps) {
    return (
        <div className={`p-6 bg-white border border-slate-100 rounded-3xl shadow-sm transition-all hover:shadow-md flex items-center justify-between gap-4 ${highlight ? 'ring-2 ring-blue-500/20' : ''}`}>
            <div className="flex flex-col justify-center">
                <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mb-1 leading-none">{label}</p>
                <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black text-slate-800 tracking-tight">
                        {value}
                    </span>
                    {trend && trendValue && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${trend === 'up' ? 'text-emerald-700 bg-emerald-50' :
                            trend === 'down' ? 'text-red-700 bg-red-50' :
                                'text-slate-600 bg-slate-50'
                            }`}>
                            {trend === 'up' ? '▲' : trend === 'down' ? '▼' : '—'} {trendValue}
                        </span>
                    )}
                </div>
                {subLabel && <p className="text-[11px] text-slate-400 font-medium mt-1 leading-none">{subLabel}</p>}
            </div>
            {Icon && (
                <div className={`w-12 h-12 flex items-center justify-center rounded-2xl ${highlight ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-400'}`}>
                    <Icon size={24} strokeWidth={2} />
                </div>
            )}
        </div>
    );
}

// ─── Section Header ──────────────────────────────────────────────────────────
interface SectionHeaderProps {
    icon?: React.ElementType;
    title: string;
    subtitle?: string;
    rightContent?: ReactNode;
}

export function SectionHeader({ icon: Icon, title, subtitle, rightContent }: SectionHeaderProps) {
    return (
        <div className="flex items-center justify-between px-2 py-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
                {Icon && <Icon size={18} className="text-blue-600" />}
                <h3 className="text-[15px] font-bold text-slate-800 tracking-tight">{title}</h3>
                {subtitle && <span className="text-[13px] text-slate-400 font-medium ml-2">{subtitle}</span>}
            </div>
            {rightContent && <div className="flex items-center gap-2">{rightContent}</div>}
        </div>
    );
}

// ─── Form Field ──────────────────────────────────────────────────────────────
interface FormFieldProps {
    label: string;
    required?: boolean;
    hint?: string;
    children: ReactNode;
    fullWidth?: boolean;
}

export function FormField({ label, required, hint, children, fullWidth }: FormFieldProps) {
    return (
        <div className={`flex flex-col gap-2 ${fullWidth ? 'col-span-full' : ''}`}>
            <label className="text-[13px] font-bold text-slate-700 pl-1 capitalize">
                {label}{required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {children}
            {hint && <p className="text-[11px] text-slate-400 pl-1">{hint}</p>}
        </div>
    );
}

// ─── ERP Input ───────────────────────────────────────────────────────────────
interface ERPInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    mono?: boolean;
}

export function ERPInput({ mono, className = '', ...props }: ERPInputProps) {
    return (
        <input
            {...props}
            className={`w-full h-11 px-4 text-[14px] bg-white border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all ${mono ? 'font-mono' : 'font-semibold'} ${props.disabled ? 'bg-slate-50 text-slate-400' : ''} ${className}`}
        />
    );
}

// ─── ERP Select ──────────────────────────────────────────────────────────────
interface ERPSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> { }

export function ERPSelect({ className = '', children, ...props }: ERPSelectProps) {
    return (
        <div className="relative w-full">
            <select
                {...props}
                className={`w-full h-11 px-4 text-[14px] font-semibold bg-white border border-slate-200 rounded-xl text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer ${props.disabled ? 'bg-slate-50 text-slate-400' : ''} ${className}`}
            >
                {children}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <ChevronRight size={16} className="rotate-90" />
            </div>
        </div>
    );
}

// ─── ERP Textarea ────────────────────────────────────────────────────────────
interface ERPTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    mono?: boolean;
}

export function ERPTextarea({ mono, className = '', ...props }: ERPTextareaProps) {
    return (
        <textarea
            {...props}
            className={`w-full px-4 py-3 text-[14px] bg-white border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all resize-none min-h-[100px] ${mono ? 'font-mono' : 'font-semibold'} ${className}`}
        />
    );
}

// ─── Status Badge ────────────────────────────────────────────────────────────
type StatusType = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'danger';

const STATUS_STYLES: Record<StatusType, string> = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    warning: 'bg-amber-50 text-amber-700 border-amber-100',
    error: 'bg-red-50 text-red-700 border-red-100',
    danger: 'bg-rose-50 text-rose-700 border-rose-100',
    info: 'bg-blue-50 text-blue-700 border-blue-100',
    neutral: 'bg-slate-50 text-slate-600 border-slate-100',
};

interface StatusBadgeProps {
    status: StatusType;
    label: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
    return (
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide border ${STATUS_STYLES[status]} shadow-sm`}>
            {label}
        </span>
    );
}

// ─── ERP Table Padronizada (Legacy wrapper for newer design) ─────────────────
interface ERPTableProps {
    headers?: string[];
    children: ReactNode;
    loading?: boolean;
    headerColor?: string;
    className?: string;
}

export function ERPTable({ headers, children, loading, headerColor = 'bg-slate-50', className = '' }: ERPTableProps) {
    return (
        <div className={`overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl ${className}`}>
            <table className="w-full border-collapse">
                {headers && (
                    <thead className={`${headerColor}`}>
                        <tr>
                            {headers.map((h, i) => (
                                <th key={i} className="px-5 py-4 text-left text-[12px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100">{h}</th>
                            ))}
                        </tr>
                    </thead>
                )}
                <tbody className="divide-y divide-slate-50">
                    {loading ? (
                        <tr>
                            <td colSpan={headers?.length || 1} className="py-20 text-center">
                                <div className="flex flex-col items-center gap-4">
                                    <RefreshCw className="animate-spin text-blue-400" size={40} />
                                    <span className="text-[13px] font-bold text-slate-400 uppercase tracking-widest">Processando...</span>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        children
                    )}
                </tbody>
            </table>
        </div>
    );
}

