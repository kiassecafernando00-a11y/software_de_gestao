'use client';

import { useState, useRef, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { languages, languagesByRegion } from '@/i18n/config';
import { ChevronDown, Check, Search, X } from 'lucide-react';
import styles from './LanguageSelector.module.css';
import { createPortal } from 'react-dom';

export function LanguageSelector() {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [mounted, setMounted] = useState(false);
    const locale = useLocale();
    const inputRef = useRef<HTMLInputElement>(null);

    const currentLanguage = languages.find(l => l.code === locale);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (isOpen) {
            // Bloquear scroll do body quando aberto
            document.body.style.overflow = 'hidden';
            setTimeout(() => inputRef.current?.focus(), 100);
        } else {
            document.body.style.overflow = '';
            setSearch('');
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    const changeLanguage = (newLocale: string) => {
        // 1. Set Cookie
        document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;

        // 2. Refresh agressivo
        window.location.assign(window.location.href);

        setIsOpen(false);
    };

    const filteredRegions = Object.entries(languagesByRegion).reduce((acc, [region, langs]) => {
        const filtered = langs.filter(
            l => l.name.toLowerCase().includes(search.toLowerCase()) ||
                l.nativeName.toLowerCase().includes(search.toLowerCase()) ||
                l.code.toLowerCase().includes(search.toLowerCase())
        );
        if (filtered.length > 0) {
            acc[region] = filtered;
        }
        return acc;
    }, {} as Record<string, typeof languages>);

    const regionNames: Record<string, string> = {
        Africa: 'África',
        Europe: 'Europa',
        Americas: 'Américas',
        Asia: 'Ásia'
    };

    // Renderiza o menu via Portal (direto no body) para escapar de qualquer overflow:hidden
    const MenuContent = (
        <>
            <div className={styles.overlay} onClick={() => setIsOpen(false)} />

            <div className={styles.dropdown}>
                {/* Header */}
                <div className={styles.header}>
                    <div className={styles.searchWrapper}>
                        <Search className={styles.searchIcon} />
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder="Buscar idioma..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className={styles.searchInput}
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                style={{ position: 'absolute', right: '0.5rem', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    <div className={styles.statsRow}>
                        <span>{Object.values(filteredRegions).flat().length} Idiomas</span>
                        <span style={{ color: '#38bdf8' }}>{currentLanguage?.region}</span>
                    </div>
                </div>

                {/* Lista */}
                <div className={styles.listContainer}>
                    {Object.keys(filteredRegions).length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.875rem' }}>
                            Nenhum idioma encontrado
                        </div>
                    ) : (
                        Object.entries(filteredRegions).map(([region, langs]) => (
                            <div key={region} className={styles.regionGroup}>
                                <div className={styles.regionTitle}>
                                    {regionNames[region] || region}
                                </div>

                                <div>
                                    {langs.map((lang) => {
                                        const isSelected = locale === lang.code;
                                        return (
                                            <button
                                                key={lang.code}
                                                onClick={() => changeLanguage(lang.code)}
                                                className={`${styles.langButton} ${isSelected ? styles.selected : ''}`}
                                            >
                                                <span className={styles.flagIcon}>{lang.flag}</span>
                                                <div className={styles.langInfo}>
                                                    <span className={styles.nativeName}>{lang.nativeName}</span>
                                                    <span className={styles.englishName}>{lang.name}</span>
                                                </div>
                                                {isSelected && <Check size={16} color="#38bdf8" strokeWidth={3} />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className={styles.footer}>
                    Kiasoft Global • {currentLanguage?.nativeName}
                </div>
            </div>
        </>
    );

    return (
        <div className={styles.container}>
            {/* Botão Principal */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`${styles.toggleButton} ${isOpen ? styles.active : ''}`}
                title="Alterar Idioma"
            >
                <span className={styles.flagIcon}>{currentLanguage?.flag}</span>
                <span className={styles.toggleText}>
                    {locale.split('-')[1] || locale.split('-')[0]}
                </span>
                <ChevronDown className={styles.chevron} size={14} />
            </button>

            {/* Portal para renderizar fora do Sidebar */}
            {isOpen && mounted && createPortal(MenuContent, document.body)}
        </div>
    );
}
