'use client';

import { useEffect, useState } from 'react';
import {
  TrendingUp,
  FileText,
  AlertCircle,
  Users,
  Zap,
  ShoppingBag,
  Box,
  Landmark,
  ArrowRight,
  PlusCircle,
  List,
  FileBarChart,
  RefreshCw,
  Target,
  Clock,
  ChevronRight,
  ShieldCheck,
  LayoutDashboard,
  Activity,
  BarChart3,
  Monitor
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ERPTable } from '@/components/ui/ERPTable';

interface DailyCashFlow {
  cashReceived: number;
  tpaReceived: number;
  expenses: number;
  netBalance: number;
  recentSales: Array<{ id: number; invoiceNo: string; amount: number; time: string; paymentMethod: string }>;
  topProducts: Array<{ name: string; quantity: number; total: number }>;
  alerts: Array<{ type: string; message: string }>;
  previousDayStats: { sales: number; growth: number };
  dailyGoal: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DailyCashFlow>({
    cashReceived: 0, tpaReceived: 0, expenses: 0, netBalance: 0,
    recentSales: [], topProducts: [], alerts: [],
    previousDayStats: { sales: 0, growth: 0 }, dailyGoal: 500000
  });

  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/daily-cash-flow');
      if (res.ok) {
        const result = await res.json();
        setData(result);
      }
    } catch (error) {
      toast.error('Erro ao conectar ao servidor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalSales = data.cashReceived + data.tpaReceived;
  const goalProgress = Math.min((totalSales / data.dailyGoal) * 100, 100);

  return (
    <div className="flex-1 flex flex-col bg-[#f4f6f9] overflow-hidden antialiased font-sans animate-fade-in" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Dashboard Content Container */}
      <div className="flex-1 p-[30px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-[30px]">
          {/* Faturação Bruta */}
          <div className="bg-white p-5 rounded-[16px] shadow-[0_6px_20px_rgba(0,0,0,0.02)] border border-gray-100 relative overflow-hidden group">
            <h3 className="text-[14px] text-[#6b7280] font-medium">Faturação Bruta</h3>
            <div className="flex items-baseline gap-2 mt-2.5">
              <h2 className="text-[24px] font-bold text-gray-900 tracking-tight">
                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(totalSales)}
              </h2>
            </div>
            <TrendingUp size={40} className="absolute -bottom-3 -right-3 text-slate-100 opacity-50 group-hover:opacity-100 transition-opacity" />
          </div>

          {/* Despesas */}
          <div className="bg-white p-5 rounded-[16px] shadow-[0_6px_20px_rgba(0,0,0,0.02)] border border-gray-100 relative overflow-hidden group">
            <h3 className="text-[14px] text-[#6b7280] font-medium">Despesas</h3>
            <h2 className="text-[24px] font-bold text-gray-900 tracking-tight mt-2.5">
              {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(data.expenses)}
            </h2>
            <ShoppingBag size={40} className="absolute -bottom-3 -right-3 text-slate-100 opacity-50 group-hover:opacity-100 transition-opacity" />
          </div>

          {/* Lucro Líquido */}
          <div className="bg-white p-5 rounded-[16px] shadow-[0_6px_20px_rgba(0,0,0,0.02)] border border-gray-100 relative overflow-hidden group">
            <h3 className="text-[14px] text-[#6b7280] font-medium">Disponibilidade Líquida</h3>
            <h2 className="text-[24px] font-bold text-[#2563eb] tracking-tight mt-2.5">
              {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(data.netBalance)}
            </h2>
            <Landmark size={40} className="absolute -bottom-3 -right-3 text-blue-50 opacity-50 group-hover:opacity-100 transition-opacity" />
          </div>

          {/* Meta KPI */}
          <div className="bg-white p-5 rounded-[16px] shadow-[0_6px_20px_rgba(0,0,0,0.02)] border border-gray-100 flex flex-col justify-center">
            <h3 className="text-[14px] text-[#6b7280] font-medium flex items-center justify-between">
              Meta KPI <span className="font-bold text-[#2563eb]">{goalProgress.toFixed(1)}%</span>
            </h3>
            <div className="w-full h-2.5 bg-gray-100 rounded-full mt-4 overflow-hidden">
              <div
                className="h-full bg-[#2563eb] rounded-full transition-all duration-1000"
                style={{ width: `${goalProgress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: TABLE + ALERTS */}
        <div className="flex flex-col lg:flex-row gap-5">

          {/* Main Table Container */}
          <div className="flex-1 bg-white p-6 rounded-[16px] shadow-[0_6px_20px_rgba(0,0,0,0.02)] border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-bold text-gray-800 flex items-center gap-2">
                <Activity size={18} className="text-[#2563eb]" /> Telemetria de Vendas
              </h3>
              <button
                onClick={fetchData}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Atualizar Dados"
              >
                <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f9fafb]">
                    <th className="p-3 text-[13px] font-semibold text-gray-600 rounded-tl-lg">Operação</th>
                    <th className="p-3 text-[13px] font-semibold text-gray-600">Tempo / ID</th>
                    <th className="p-3 text-[13px] font-semibold text-gray-600">Valor Bruto</th>
                    <th className="p-3 text-[13px] font-semibold text-gray-600 rounded-tr-lg">Estado Fiscal</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentSales.length > 0 ? (
                    data.recentSales.map((sale, i) => (
                      <tr key={i} className="hover:bg-[#f3f4f6] transition-colors border-b border-[#eee] last:border-0">
                        <td className="p-3 text-[14px] font-semibold text-gray-800 uppercase text-xs">{sale.invoiceNo}</td>
                        <td className="p-3 text-[13px] text-gray-500">{sale.time}</td>
                        <td className="p-3 text-[14px] font-bold text-gray-900">
                          {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(sale.amount)}
                        </td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 rounded-md uppercase tracking-wider">
                            Concluído
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="p-10 text-center text-[13px] text-gray-400 font-medium">
                        Nenhuma venda registada até ao momento.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Side Panel: Top Products & Shortcuts */}
          <div className="w-full lg:w-[340px] flex flex-col gap-5">
            {/* Top Products */}
            <div className="bg-white p-5 rounded-[16px] shadow-[0_6px_20px_rgba(0,0,0,0.02)] border border-gray-100">
              <h3 className="text-[14px] font-bold text-gray-800 flex items-center gap-2 mb-4">
                <BarChart3 size={16} className="text-[#2563eb]" /> Top Artigos
              </h3>
              <div className="flex flex-col gap-2">
                {data.topProducts.length > 0 ? (
                  data.topProducts.map((product, i) => (
                    <div key={i} className="flex flex-col p-3 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-gray-800 truncate pr-2">{product.name}</span>
                        <span className="text-[13px] font-bold text-[#2563eb] whitespace-nowrap">{product.quantity} un</span>
                      </div>
                      <span className="text-[11px] text-gray-400 mt-1">Giro de Stock Activo</span>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-[12px] text-gray-400">Sem dados operacionais</div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => router.push('/pos')}
                className="bg-[#2563eb] text-white p-4 rounded-[12px] hover:bg-blue-700 transition-all flex flex-col items-center gap-2 shadow-sm"
              >
                <Monitor size={22} />
                <span className="text-[12px] font-medium">PDV POS</span>
              </button>
              <button
                onClick={() => router.push('/vendas')}
                className="bg-white border border-gray-200 text-gray-700 p-4 rounded-[12px] hover:border-[#2563eb] hover:text-[#2563eb] transition-all flex flex-col items-center gap-2 shadow-sm"
              >
                <PlusCircle size={22} />
                <span className="text-[12px] font-medium">Nova Venda</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
