import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Package,
  AlertTriangle,
  Users,
  Wallet,
  ArrowUpRight,
  Plus,
  Layers,
  Boxes,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/StoreContext';
import { formatDate, formatPHP } from '../../utils/format';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal, FormField } from '../../components/ui';

type RangeKey = 'Today' | '7D' | '30D' | '90D' | '1Y' | '3Y' | 'Custom';

const PALETTE = ['#2F5D3A', '#6B8F4E', '#C8553D', '#B08B5B', '#BFD9DE', '#E08A6B'];

export function DashboardPage() {
  const { state, dispatch, showToast } = useStore();
  const navigate = useNavigate();

  const [range, setRange] = useState<RangeKey>('90D');
  const [customStart, setCustomStart] = useState('2026-01-01');
  const [customEnd, setCustomEnd] = useState('2026-12-12');

  const [reorderModal, setReorderModal] = useState<{
    productId: string;
    productName: string;
    supplierId: string;
    volume: string;
    unitCost: number;
  } | null>(null);
  const [reorderQty, setReorderQty] = useState(30);

  const { startMs, endMs, prevStartMs, prevEndMs } = useMemo(() => {
    const now = new Date('2026-12-12T23:59:59Z').getTime();
    const dayMs = 86400000;
    if (range === 'Custom') {
      const s = new Date(customStart).getTime() || now - 30 * dayMs;
      const e = new Date(customEnd + 'T23:59:59Z').getTime() || now;
      const span = Math.max(dayMs, e - s);
      return { startMs: s, endMs: e, prevStartMs: s - span, prevEndMs: s };
    }
    const days =
      range === 'Today'
        ? 1
        : range === '7D'
        ? 7
        : range === '30D'
        ? 30
        : range === '90D'
        ? 90
        : range === '1Y'
        ? 365
        : 1095;
    const s = now - days * dayMs;
    return { startMs: s, endMs: now, prevStartMs: s - days * dayMs, prevEndMs: s };
  }, [range, customStart, customEnd]);

  const { currentOrders, prevOrders } = useMemo(() => {
    const curr = state.orders.filter((o) => {
      const t = new Date(o.createdAt).getTime();
      return t >= startMs && t <= endMs;
    });
    const prev = state.orders.filter((o) => {
      const t = new Date(o.createdAt).getTime();
      return t >= prevStartMs && t < prevEndMs;
    });
    return { currentOrders: curr, prevOrders: prev };
  }, [state.orders, startMs, endMs, prevStartMs, prevEndMs]);

  const kpis = useMemo(() => {
    const calcMetrics = (list: typeof state.orders) => {
      const nonCancelled = list.filter((o) => o.status !== 'Cancelled');
      const revenue = nonCancelled.reduce((s, o) => s + o.total, 0);
      const units = nonCancelled.reduce(
        (s, o) => s + o.items.reduce((is, it) => is + it.qty, 0),
        0
      );
      const aov = nonCancelled.length ? revenue / nonCancelled.length : 0;
      const customers = new Set(nonCancelled.map((o) => o.customerId)).size;
      return { revenue, count: nonCancelled.length, units, aov, customers };
    };

    const curr = calcMetrics(currentOrders);
    const prev = calcMetrics(prevOrders);
    const pct = (a: number, b: number) =>
      b === 0 ? (a > 0 ? 100 : 0) : Math.round(((a - b) / b) * 1000) / 10;

    const todayStr = new Date('2026-12-12T00:00:00Z').toISOString().slice(0, 10);
    const ordersToday = state.orders.filter(
      (o) => o.createdAt.slice(0, 10) === todayStr || o.createdAt.slice(0, 10) === new Date().toISOString().slice(0, 10)
    ).length;

    const lowStockItems = state.products.flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= v.reorderLevel)
        .map((v) => ({
          productId: p.id,
          name: p.name,
          supplierId: p.supplierId,
          volume: v.volume,
          stock: v.stock,
          reorderLevel: v.reorderLevel,
          cost: v.cost,
        }))
    );

    return {
      revenue: curr.revenue,
      revDelta: pct(curr.revenue, prev.revenue),
      ordersToday,
      ordersDelta: pct(curr.count, prev.count),
      unitsSold: curr.units,
      unitsDelta: pct(curr.units, prev.units),
      lowStockItems,
      activeCustomers: state.customers.filter((c) => c.status === 'Active').length,
      custDelta: pct(curr.customers, prev.customers),
      aov: curr.aov,
      aovDelta: pct(curr.aov, prev.aov),
    };
  }, [currentOrders, prevOrders, state.orders, state.products, state.customers]);

  // 12-Month & Period Revenue Trend
  const revenueSeries = useMemo(() => {
    const map = new Map<string, number>();
    const sorted = [...currentOrders]
      .filter((o) => o.status !== 'Cancelled')
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    for (const o of sorted) {
      const key =
        range === 'Today' || range === '7D' || range === '30D'
          ? o.createdAt.slice(5, 10)
          : o.createdAt.slice(0, 7);
      map.set(key, (map.get(key) || 0) + o.total);
    }

    return Array.from(map.entries()).map(([label, revenue]) => ({
      label,
      revenue: Math.round(revenue * 100) / 100,
    }));
  }, [currentOrders, range]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; revenue: number; units: number }>();
    for (const o of currentOrders) {
      if (o.status === 'Cancelled') continue;
      for (const it of o.items) {
        const prod = state.products.find((p) => p.id === it.productId);
        const name = prod ? prod.name : it.productId;
        const prev = map.get(it.productId) || { name, revenue: 0, units: 0 };
        prev.revenue += it.price * it.qty;
        prev.units += it.qty;
        map.set(it.productId, prev);
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map((x) => ({ ...x, shortName: x.name.length > 18 ? x.name.slice(0, 18) + '…' : x.name }));
  }, [currentOrders, state.products]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of currentOrders) {
      if (o.status === 'Cancelled') continue;
      for (const it of o.items) {
        const prod = state.products.find((p) => p.id === it.productId);
        const cat = state.categories.find((c) => c.id === prod?.categoryId);
        const catName = cat?.name || 'Other';
        map.set(catName, (map.get(catName) || 0) + it.price * it.qty);
      }
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [currentOrders, state.products, state.categories]);

  const statusBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of currentOrders) {
      counts.set(o.status, (counts.get(o.status) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([status, count]) => ({ status, count }));
  }, [currentOrders]);

  const handleQuickReorder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reorderModal || reorderQty <= 0) return;
    const poId = `PO-${1005 + state.purchaseOrders.length}`;
    dispatch({
      type: 'CREATE_PO',
      payload: {
        id: poId,
        supplierId: reorderModal.supplierId,
        items: [
          {
            productId: reorderModal.productId,
            volume: reorderModal.volume,
            qty: reorderQty,
            unitCost: reorderModal.unitCost,
          },
        ],
        total: reorderQty * reorderModal.unitCost,
        status: 'Sent',
        createdAt: new Date().toISOString(),
      },
    });
    showToast(`Purchase Order ${poId} sent for ${reorderModal.productName}.`);
    setReorderModal(null);
  };

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatPHP(kpis.revenue),
      delta: kpis.revDelta,
      icon: Wallet,
      accent: 'text-[#2F5D3A] bg-[#2F5D3A]/10',
    },
    {
      label: 'Orders Today',
      value: String(kpis.ordersToday),
      delta: kpis.ordersDelta,
      icon: ShoppingBag,
      accent: 'text-[#C8553D] bg-[#C8553D]/10',
    },
    {
      label: 'Units Sold',
      value: kpis.unitsSold.toLocaleString(),
      delta: kpis.unitsDelta,
      icon: Package,
      accent: 'text-[#6B8F4E] bg-[#6B8F4E]/15',
    },
    {
      label: 'Low-Stock Items',
      value: String(kpis.lowStockItems.length),
      delta: 0,
      icon: AlertTriangle,
      accent: 'text-[#D9902F] bg-[#D9902F]/15',
      hideDelta: true,
    },
    {
      label: 'Active Customers',
      value: String(kpis.activeCustomers),
      delta: kpis.custDelta,
      icon: Users,
      accent: 'text-[#2F5D3A] bg-[#BFD9DE]/45',
    },
    {
      label: 'Avg Order Value',
      value: formatPHP(kpis.aov),
      delta: kpis.aovDelta,
      icon: TrendingUp,
      accent: 'text-[#B08B5B] bg-[#E8DCC4]/70',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header & Date Range Filter */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            Oasis House · Steward Overview
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            Courtyard Pulse &amp; Insights
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            Live transactional telemetry across 3 years of sunlit beverage operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['Today', '7D', '30D', '90D', '1Y', '3Y', 'Custom'] as RangeKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={`px-3.5 py-2 rounded-full text-xs font-medium transition ${
                range === key
                  ? 'bg-[#2F5D3A] text-[#FAF6EE] shadow-sm'
                  : 'bg-white border border-[#E6DDCB] text-[#6F6B60] hover:text-[#2B2B26]'
              }`}
            >
              {key}
            </button>
          ))}
          {range === 'Custom' && (
            <div className="flex items-center gap-2 ml-1">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="oasis-input !min-h-[38px] !py-1 text-xs w-36"
              />
              <span className="text-xs text-[#6F6B60]">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="oasis-input !min-h-[38px] !py-1 text-xs w-36"
              />
            </div>
          )}
        </div>
      </div>

      {/* Workflow Shortcuts */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => navigate('/manager/products?new=1')}
          className="oasis-btn-primary !min-h-[40px] !px-4 text-xs"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          New Beverage
        </button>
        <button
          type="button"
          onClick={() => navigate('/manager/inventory')}
          className="oasis-btn-secondary !min-h-[40px] !px-4 text-xs"
        >
          <Boxes className="w-4 h-4" strokeWidth={1.5} />
          Stock Adjustment
        </button>
        <button
          type="button"
          onClick={() => navigate('/manager/olap')}
          className="oasis-btn-secondary !min-h-[40px] !px-4 text-xs"
        >
          <Layers className="w-4 h-4" strokeWidth={1.5} />
          Explore OLAP Cube
        </button>
      </div>

      {/* 6 KPI Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          const up = card.delta >= 0;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="oasis-card-hover p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6F6B60]">{card.label}</span>
                <span className={`w-9 h-9 rounded-full flex items-center justify-center ${card.accent}`}>
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </span>
              </div>
              <div className="mt-3">
                <div className="font-serif text-2xl font-semibold text-[#2B2B26]">{card.value}</div>
                {!card.hideDelta ? (
                  <div
                    className={`inline-flex items-center gap-1 text-[11px] font-medium mt-1 ${
                      up ? 'text-[#3E7D4A]' : 'text-[#B3382A]'
                    }`}
                  >
                    {up ? (
                      <TrendingUp className="w-3 h-3" strokeWidth={1.5} />
                    ) : (
                      <TrendingDown className="w-3 h-3" strokeWidth={1.5} />
                    )}
                    {up ? '+' : ''}
                    {card.delta}% vs prior period
                  </div>
                ) : (
                  <div className="text-[11px] text-[#C8553D] font-medium mt-1">
                    Needs replenishment
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <div className="lg:col-span-7 oasis-card p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">Revenue Horizon</h2>
              <p className="text-xs text-[#6F6B60]">Net completed &amp; active sales ({range})</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="palmGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2F5D3A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2F5D3A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DDCB" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6F6B60' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6F6B60' }} />
                <Tooltip
                  formatter={(v) => [formatPHP(Number(v)), 'Revenue']}
                  contentStyle={{ borderRadius: 14, borderColor: '#E6DDCB' }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2F5D3A"
                  strokeWidth={2.5}
                  fill="url(#palmGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 oasis-card p-4">
          <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">Top 5 Elixirs</h2>
          <p className="text-xs text-[#6F6B60] mb-4">Highest grossing beverages in selected range</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DDCB" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#6F6B60' }} />
                <YAxis
                  dataKey="shortName"
                  type="category"
                  width={120}
                  tick={{ fontSize: 11, fill: '#2B2B26' }}
                />
                <Tooltip
                  formatter={(v) => [formatPHP(Number(v)), 'Revenue']}
                  contentStyle={{ borderRadius: 14, borderColor: '#E6DDCB' }}
                />
                <Bar dataKey="revenue" fill="#6B8F4E" radius={[0, 10, 10, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <div className="lg:col-span-5 oasis-card p-4">
          <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">Sales by Category</h2>
          <p className="text-xs text-[#6F6B60] mb-3">Revenue share across top collections</p>
          <div className="h-60 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {categoryBreakdown.map((_, i) => (
                    <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatPHP(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 w-44 shrink-0 text-xs">
              {categoryBreakdown.map((c, i) => (
                <div key={c.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate text-[#2B2B26]">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PALETTE[i % PALETTE.length] }}
                    />
                    <span className="truncate">{c.name}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 oasis-card p-4">
          <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">Orders by Status</h2>
          <p className="text-xs text-[#6F6B60] mb-3">Fulfilment distribution in selected window</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DDCB" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#2B2B26' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6F6B60' }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 14, borderColor: '#E6DDCB' }} />
                <Bar dataKey="count" fill="#C8553D" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: 8 Recent Orders + Low-Stock Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5">
        <div className="xl:col-span-8 oasis-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E6DDCB] flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">Recent Courtyard Orders</h2>
              <p className="text-xs text-[#6F6B60]">Latest 8 dispatches across all regions</p>
            </div>
            <Link
              to="/manager/orders"
              className="text-xs font-semibold text-[#2F5D3A] inline-flex items-center gap-1 hover:underline"
            >
              View all orders <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
                <tr>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDCB]/60">
                {state.orders.slice(0, 8).map((order) => {
                  const cust = state.customers.find((c) => c.id === order.customerId);
                  return (
                    <tr key={order.id} className="hover:bg-[#FAF6EE]/70">
                      <td className="py-3 px-4 font-semibold">
                        <Link to={`/manager/orders/${order.id}`} className="text-[#2F5D3A] hover:underline">
                          {order.id}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-[#2B2B26]">{cust?.name || 'Guest'}</td>
                      <td className="py-3 px-4 text-[#6F6B60]">{formatDate(order.createdAt)}</td>
                      <td className="py-3 px-4 font-medium">{formatPHP(order.total)}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 oasis-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">Low-Stock Alerts</h2>
              <p className="text-xs text-[#6F6B60]">Variants at or below reorder level</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#C8553D]/15 text-[#C8553D]">
              {kpis.lowStockItems.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-80 pr-1">
            {kpis.lowStockItems.length === 0 ? (
              <p className="text-sm text-[#6F6B60] py-6 text-center">All shelves calmly stocked.</p>
            ) : (
              kpis.lowStockItems.slice(0, 8).map((item) => (
                <div
                  key={`${item.productId}-${item.volume}`}
                  className="p-3.5 rounded-[14px] bg-[#FAF6EE] border border-[#E6DDCB] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2B2B26] truncate">{item.name}</p>
                    <p className="text-xs text-[#C8553D] font-medium mt-0.5">
                      {item.volume} · Only {item.stock} left (min {item.reorderLevel})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReorderQty(30);
                      setReorderModal({
                        productId: item.productId,
                        productName: item.name,
                        supplierId: item.supplierId,
                        volume: item.volume,
                        unitCost: item.cost,
                      });
                    }}
                    className="shrink-0 px-3.5 py-1.5 rounded-full bg-[#C8553D] text-white text-xs font-medium hover:bg-[#B3382A] transition"
                  >
                    Reorder
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Reorder PO Modal */}
      <Modal
        open={Boolean(reorderModal)}
        onClose={() => setReorderModal(null)}
        title="Replenishment Purchase Order"
        subtitle={reorderModal ? `${reorderModal.productName} (${reorderModal.volume})` : ''}
        maxWidth="max-w-md"
      >
        {reorderModal && (
          <form onSubmit={handleQuickReorder} className="space-y-4">
            <div className="p-3.5 rounded-[14px] bg-[#FAF6EE] border border-[#E6DDCB] text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-[#6F6B60]">Supplier</span>
                <span className="font-semibold text-[#2B2B26]">
                  {state.suppliers.find((s) => s.id === reorderModal.supplierId)?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6F6B60]">Unit Cost</span>
                <span className="font-semibold">{formatPHP(reorderModal.unitCost)}</span>
              </div>
            </div>
            <FormField label="Order Quantity" required>
              <input
                type="number"
                min={1}
                value={reorderQty}
                onChange={(e) => setReorderQty(Math.max(1, Number(e.target.value)))}
                className="oasis-input"
              />
            </FormField>
            <div className="flex items-center justify-between text-sm font-semibold pt-2">
              <span>Estimated Total</span>
              <span className="text-[#2F5D3A]">
                {formatPHP(reorderQty * reorderModal.unitCost)}
              </span>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReorderModal(null)}
                className="oasis-btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="oasis-btn-primary">
                Send Purchase Order
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
