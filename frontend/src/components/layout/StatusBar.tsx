'use client';

import React, { useState, useEffect } from 'react';
import { Database, Clock, AlertTriangle, Shield } from 'lucide-react';

export function StatusBar() {
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        setNow(new Date());
        const id = setInterval(() => setNow(new Date()), 60_000);
        return () => clearInterval(id);
    }, []);

    const date = now?.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' }) ?? '···';
    const time = now?.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) ?? '···';

    return (
        <footer
            className="flex items-center justify-between select-none shrink-0"
            style={{
                height: '26px',
                padding: '0 20px 4px',
                background: 'transparent',
            }}
        >
            {/* Left */}
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" style={{ boxShadow: '0 0 4px rgba(52,211,153,0.8)' }} />
                    <span className="text-[10px] font-bold text-slate-500/80">WISEBAT Empresarial Lab · v15.66</span>
                </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-400/70">
                <div className="flex items-center gap-1">
                    <Database size={9} className="text-blue-400/70" />
                    <span>TERMINAL-01</span>
                </div>
                <div className="flex items-center gap-1 text-amber-500/70">
                    <AlertTriangle size={9} />
                    <span>AGT: Não Certificado</span>
                </div>
                <div className="flex items-center gap-1">
                    <Clock size={9} className="text-blue-400/70" />
                    <span style={{ fontFamily: 'monospace' }}>{date} {time}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Shield size={9} className="text-violet-400/70" />
                    <span className="font-black text-violet-400/70">MASTER</span>
                </div>
            </div>
        </footer>
    );
}
