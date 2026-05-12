import React from 'react';
import { Sidebar } from './Sidebar';
import { StatusBar } from './StatusBar';
import { TopBar } from './Topbar';

interface ShellProps {
    children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
    return (
        /*
         * Camada 0 — Fundo lavanda (como na imagem de referência UIUX)
         * O padding ao redor cria a "moldura" lavanda visível
         */
        <div
            className="flex flex-col h-screen overflow-hidden"
            style={{ background: '#c5cae9', padding: '12px 12px 0 12px' }}
        >
            {/*
             * Card principal — ocupa tudo abaixo do StatusBar
             * Sidebar escura à esquerda + Conteúdo branco à direita
             * (estrutura idêntica à imagem de referência)
             */}
            <div
                className="flex flex-1 overflow-hidden"
                style={{
                    borderRadius: '18px 18px 0 0',
                    boxShadow: '0 8px 40px rgba(80,90,150,0.20), 0 2px 8px rgba(0,0,0,0.06)',
                    background: '#ffffff',
                    overflow: 'hidden',
                }}
            >
                {/* ── Painel Esquerdo: Sidebar Escura ── */}
                <div
                    className="shrink-0 flex flex-col overflow-hidden"
                    style={{
                        width: '190px',
                        background: 'linear-gradient(180deg, #182133 0%, #151d2d 100%)',
                        borderRadius: '18px 0 0 0',
                    }}
                >
                    <Sidebar />
                </div>

                {/* ── Painel Direito: Conteúdo Branco ── */}
                <div className="flex-1 flex flex-col overflow-hidden bg-white">
                    {/*
                     * TopBar: search + bell + user + window controls
                     * Fica no topo da área branca (como na imagem UIUX)
                     */}
                    <TopBar />

                    {/* Conteúdo rolável das páginas */}
                    <div
                        className="flex-1 overflow-auto"
                        style={{ scrollbarWidth: 'thin', scrollbarColor: '#e2e8f0 transparent' }}
                    >
                        {children}
                    </div>
                </div>
            </div>

            {/* Status Bar minimalista abaixo do card */}
            <StatusBar />
        </div>
    );
}
