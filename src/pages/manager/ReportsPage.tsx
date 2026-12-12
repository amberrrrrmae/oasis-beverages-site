import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Download, Printer, Database, Table2 } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { buildSalesFacts } from '../../store/calculations';
import { exportToCSV, formatDate, formatPHP } from '../../utils/format';
import { Modal } from '../../components/ui/Modal';

const PALETTE = ['#2F5D3A', '#6B8F4E', '#C8553D', '#B08B5B', '#BFD9DE', '#E08A6B'];

type ReportTab = 'sales' | 'inventory' | 'suppliers' | 'customers' | 'returns';

export function ReportsPage() {
  const { state, showToast } = useStore();
  const [tab, setTab] = useState<ReportTab>('sales');
  const [dateRange, setDateRange] = useState<'30D' | '90D' | '1Y' | '3Y'>('3Y');
  const [catFilter, setCatFilter] = useState('');
  const [prodFilter, setProdFilter] = useState('');
  const [activeDim, setActiveDim] = useState<string | null>(null);

  const facts = useMemo(() => buildSalesFacts(state.orders, state.products), [state.orders, state.products]);

  const filteredFacts = useMemo(() => {
    const now = new Date('2026-12-12T23:59:59Z').getTime();
    const days = dateRange === '30D' ? 30 : dateRange === '90D' ? 90 : dateRange === '1Y' ? 365 : 1095;
    const minTs = now - days * 86400000;
    return facts.filter((f) => {
      if (new Date(f.dateId).getTime() < minTs) return false;
      if (catFilter && f.categoryId !== catFilter) return false;
      if (prodFilter && f.productId !== prodFilter) return false;
      return true;
    });
  }, [facts, dateRange, catFilter, prodFilter]);

  const salesByMonth = useMemo(() => {
    const map = new Map<string, { month: string; revenue: number; cost: number; profit: number }>();
    for (const f of filteredFacts) {
      const m = f.dateId.slice(0, 7);
      const curr = map.get(m) || { month: m, revenue: 0, cost: 0, profit: 0 };
      curr.revenue += f.revenue;
      curr.cost += f.cost;
      curr.profit += f.profit;
      map.set(m, curr);
    }
    return Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredFacts]);

  const salesByCategory = useMemo(() => {
    const map = new Map<string, { name: string; revenue: number; profit: number; units: number }>();
    for (const f of filteredFacts) {
      const cat = state.categories.find((c) => c.id === f.categoryId)?.name || 'Other';
      const curr = map.get(cat) || { name: cat, revenue: 0, profit: 0, units: 0 };
      curr.revenue += f.revenue;
      curr.profit += f.profit;
      curr.units += f.quantity;
      map.set(cat, curr);
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [filteredFacts, state.categories]);

  const salesByRegion = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of filteredFacts) {
      map.set(f.region, (map.get(f.region) || 0) + f.revenue);
    }
    return Array.from(map.entries()).map(([region, revenue]) => ({ region, revenue: Math.round(revenue) }));
  }, [filteredFacts]);

  const salesByPayment = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of filteredFacts) {
      map.set(f.paymentMethod, (map.get(f.paymentMethod) || 0) + f.revenue);
    }
    return Array.from(map.entries()).map(([method, revenue]) => ({ method, revenue: Math.round(revenue) }));
  }, [filteredFacts]);

  const productPerf = useMemo(() => {
    const map = new Map<string, { name: string; revenue: number; profit: number; margin: number; units: number }>();
    for (const f of filteredFacts) {
      const prod = state.products.find((p) => p.id === f.productId);
      const name = prod?.name || f.productId;
      const curr = map.get(f.productId) || { name, revenue: 0, profit: 0, margin: 0, units: 0 };
      curr.revenue += f.revenue;
      curr.profit += f.profit;
      curr.units += f.quantity;
      curr.margin = curr.revenue > 0 ? Math.round((curr.profit / curr.revenue) * 1000) / 10 : 0;
      map.set(f.productId, curr);
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [filteredFacts, state.products]);

  const customerRetention = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of state.orders) {
      if (o.status === 'Cancelled') continue;
      counts.set(o.customerId, (counts.get(o.customerId) || 0) + 1);
    }
    let returning = 0;
    let firstTime = 0;
    counts.forEach((c) => (c > 1 ? returning++ : firstTime++));
    return [
      { name: 'Returning Guests', value: returning },
      { name: 'New Guests', value: firstTime },
    ];
  }, [state.orders]);

  const supplierPerf = useMemo(() => {
    return state.suppliers.map((s) => {
      const supFacts = filteredFacts.filter((f) => f.supplierId === s.id);
      const revenue = supFacts.reduce((sum, f) => sum + f.revenue, 0);
      const units = supFacts.reduce((sum, f) => sum + f.quantity, 0);
      const pos = state.purchaseOrders.filter((po) => po.supplierId === s.id).length;
      return { id: s.id, name: s.name, leadTime: s.leadTimeDays, rating: s.rating, revenue, units, pos };
    });
  }, [state.suppliers, filteredFacts, state.purchaseOrders]);

  const inventoryValRows = useMemo(() => {
    return state.products
      .filter((p) => (!catFilter || p.categoryId === catFilter) && (!prodFilter || p.id === prodFilter))
      .map((p) => {
        const stock = p.variants.reduce((s, v) => s + v.stock, 0);
        const costVal = p.variants.reduce((s, v) => s + v.stock * v.cost, 0);
        const retailVal = p.variants.reduce((s, v) => s + v.stock * v.price, 0);
        const turnover = stock > 0 ? Math.round((p.soldCount / stock) * 10) / 10 : p.soldCount;
        return { id: p.id, name: p.name, sku: p.sku, stock, costVal, retailVal, turnover };
      });
  }, [state.products, catFilter, prodFilter]);

  const returnsRate = useMemo(() => {
    const totalSold = filteredFacts.reduce((s, f) => s + f.quantity, 0);
    const totalRet = state.returns.reduce((s, r) => s + r.qty, 0);
    return totalSold > 0 ? Math.round((totalRet / totalSold) * 10000) / 100 : 0;
  }, [filteredFacts, state.returns]);

  const handleExportCurrent = () => {
    if (tab === 'sales') {
      exportToCSV(
        'oasis-sales-report.csv',
        ['Category', 'Units Sold', 'Revenue (PHP)', 'Profit (PHP)'],
        salesByCategory.map((c) => [c.name, c.units, c.revenue, c.profit])
      );
    } else if (tab === 'inventory') {
      exportToCSV(
        'oasis-inventory-valuation.csv',
        ['SKU', 'Beverage', 'Stock Units', 'Cost Valuation (PHP)', 'Retail Valuation (PHP)', 'Turnover Ratio'],
        inventoryValRows.map((r) => [r.sku, r.name, r.stock, r.costVal, r.retailVal, r.turnover])
      );
    } else if (tab === 'suppliers') {
      exportToCSV(
        'oasis-supplier-performance.csv',
        ['Supplier', 'Lead Time (Days)', 'Rating', 'Units Sold', 'Revenue (PHP)', 'PO Count'],
        supplierPerf.map((s) => [s.name, s.leadTime, s.rating, s.units, s.revenue, s.pos])
      );
    } else if (tab === 'customers') {
      exportToCSV(
        'oasis-customer-insights.csv',
        ['Customer', 'Region', 'Orders', 'Total Spend (PHP)', 'Loyalty Points'],
        state.customers.map((c) => {
          const spent = state.orders
            .filter((o) => o.customerId === c.id && o.status !== 'Cancelled')
            .reduce((s, o) => s + o.total, 0);
          const count = state.orders.filter((o) => o.customerId === c.id).length;
          return [c.name, c.region, count, spent, c.loyaltyPoints];
        })
      );
    } else {
      exportToCSV(
        'oasis-returns-report.csv',
        ['Return ID', 'Order ID', 'Volume', 'Qty', 'Reason', 'Refund (PHP)', 'Status'],
        state.returns.map((r) => [r.id, r.orderId, r.volume, r.qty, r.reason, r.refundAmount, r.status])
      );
    }
    showToast('Exported filtered report CSV.');
  };

  const dimSampleData = useMemo(() => {
    if (activeDim === 'Dim_Product') {
      return {
        headers: ['product_id', 'sku', 'name', 'category_id', 'status'],
        rows: state.products.slice(0, 6).map((p) => [p.id, p.sku, p.name, p.categoryId, p.status]),
      };
    }
    if (activeDim === 'Dim_Customer') {
      return {
        headers: ['customer_id', 'name', 'region', 'loyalty_points', 'status'],
        rows: state.customers.slice(0, 6).map((c) => [c.id, c.name, c.region, c.loyaltyPoints, c.status]),
      };
    }
    if (activeDim === 'Dim_Supplier') {
      return {
        headers: ['supplier_id', 'name', 'lead_time_days', 'rating'],
        rows: state.suppliers.map((s) => [s.id, s.name, s.leadTimeDays, s.rating]),
      };
    }
    if (activeDim === 'Dim_Category') {
      return {
        headers: ['category_id', 'name', 'subcategories_count', 'active'],
        rows: state.categories.slice(0, 6).map((c) => [c.id, c.name, c.subcategories.length, String(c.active)]),
      };
    }
    if (activeDim === 'Dim_Time') {
      const uniqueDates = Array.from(new Set(facts.map((f) => f.dateId))).slice(0, 6);
      return {
        headers: ['date_id', 'year', 'quarter', 'month'],
        rows: uniqueDates.map((d) => {
          const dt = new Date(d);
          const q = Math.floor(dt.getMonth() / 3) + 1;
          return [d, dt.getFullYear(), `Q${q}`, dt.toLocaleString('en-US', { month: 'short' })];
        }),
      };
    }
    return null;
  }, [activeDim, state, facts]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            3-Year BI Reporting
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            Reports &amp; Analytics
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            Executive tables, regional breakdowns, margins, and Star Schema warehouse inspection.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => window.print()} className="oasis-btn-secondary">
            <Printer className="w-4 h-4" /> Print Report
          </button>
          <button type="button" onClick={handleExportCurrent} className="oasis-btn-primary">
            <Download className="w-4 h-4" /> Export to CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="oasis-card p-4 flex flex-wrap items-center gap-3 no-print">
        <div className="flex gap-1.5">
          {(['30D', '90D', '1Y', '3Y'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setDateRange(r)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium ${
                dateRange === r
                  ? 'bg-[#2F5D3A] text-white'
                  : 'bg-[#FAF6EE] border border-[#E6DDCB] text-[#6F6B60]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setProdFilter('');
          }}
          className="oasis-input !min-h-[38px] text-xs w-48"
        >
          <option value="">All Categories</option>
          {state.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={prodFilter}
          onChange={(e) => setProdFilter(e.target.value)}
          className="oasis-input !min-h-[38px] text-xs w-56"
        >
          <option value="">All Beverages</option>
          {state.products
            .filter((p) => !catFilter || p.categoryId === catFilter)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </select>
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap gap-2 no-print">
        {[
          { id: 'sales', label: 'Sales Report' },
          { id: 'inventory', label: 'Inventory Valuation' },
          { id: 'suppliers', label: 'Supplier Performance' },
          { id: 'customers', label: 'Customer Insights' },
          { id: 'returns', label: 'Returns Rate' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as ReportTab)}
            className={`px-4 py-2 rounded-full text-xs font-medium transition ${
              tab === t.id
                ? 'bg-[#2F5D3A] text-white'
                : 'bg-white border border-[#E6DDCB] text-[#6F6B60]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'sales' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 oasis-card p-6">
              <h2 className="font-serif text-2xl font-semibold mb-1">Monthly Revenue, Cost &amp; Profit</h2>
              <p className="text-xs text-[#6F6B60] mb-4">3-year comparative trajectory</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesByMonth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6DDCB" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6F6B60' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#6F6B60' }} />
                    <Tooltip formatter={(v) => formatPHP(Number(v))} />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#2F5D3A" strokeWidth={2} name="Revenue" />
                    <Line type="monotone" dataKey="profit" stroke="#C8553D" strokeWidth={2} name="Profit" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 oasis-card p-6">
              <h2 className="font-serif text-2xl font-semibold mb-1">Sales by Region &amp; Payment</h2>
              <p className="text-xs text-[#6F6B60] mb-4">Archipelago distribution</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesByRegion}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6DDCB" />
                    <XAxis dataKey="region" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(v) => formatPHP(Number(v))} />
                    <Bar dataKey="revenue" fill="#B08B5B" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 oasis-card p-6">
              <h2 className="font-serif text-2xl font-semibold mb-3">Payment Method Split</h2>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={salesByPayment} dataKey="revenue" nameKey="method" innerRadius={45} outerRadius={78}>
                      {salesByPayment.map((_, i) => (
                        <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatPHP(Number(v))} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-6 oasis-card p-6">
              <h2 className="font-serif text-2xl font-semibold mb-3">Top &amp; Bottom Margin Products</h2>
              <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
                {productPerf.slice(0, 6).map((p) => (
                  <div key={p.name} className="flex items-center justify-between p-2.5 rounded-[12px] bg-[#FAF6EE]">
                    <span className="font-medium truncate max-w-[200px]">{p.name}</span>
                    <span>{p.units} sold</span>
                    <span className="font-semibold text-[#2F5D3A]">{p.margin}% margin</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary Table with Totals */}
          <div className="oasis-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6DDCB]">
              <h2 className="font-serif text-2xl font-semibold">Category Sales Summary</h2>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
                <tr>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Units Sold</th>
                  <th className="py-3 px-4 text-right">Revenue</th>
                  <th className="py-3 px-4 text-right">Gross Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDCB]/60">
                {salesByCategory.map((c) => (
                  <tr key={c.name}>
                    <td className="py-3 px-4 font-medium">{c.name}</td>
                    <td className="py-3 px-4 text-right">{c.units}</td>
                    <td className="py-3 px-4 text-right">{formatPHP(c.revenue)}</td>
                    <td className="py-3 px-4 text-right font-semibold text-[#2F5D3A]">
                      {formatPHP(c.profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-[#FAF6EE] font-semibold border-t-2 border-[#E6DDCB]">
                <tr>
                  <td className="py-3.5 px-4">Totals</td>
                  <td className="py-3.5 px-4 text-right">
                    {salesByCategory.reduce((s, c) => s + c.units, 0)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {formatPHP(salesByCategory.reduce((s, c) => s + c.revenue, 0))}
                  </td>
                  <td className="py-3.5 px-4 text-right text-[#2F5D3A]">
                    {formatPHP(salesByCategory.reduce((s, c) => s + c.profit, 0))}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {tab === 'inventory' && (
        <div className="oasis-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E6DDCB] flex justify-between items-center">
            <h2 className="font-serif text-2xl font-semibold">Inventory Valuation &amp; Stock Turnover</h2>
            <span className="text-xs font-semibold text-[#2F5D3A]">
              Total Cost Value:{' '}
              {formatPHP(inventoryValRows.reduce((s, r) => s + r.costVal, 0))}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
                <tr>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Beverage</th>
                  <th className="py-3 px-4 text-right">On Hand</th>
                  <th className="py-3 px-4 text-right">Cost Value</th>
                  <th className="py-3 px-4 text-right">Retail Value</th>
                  <th className="py-3 px-4 text-right">Turnover</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDCB]/60">
                {inventoryValRows.slice(0, 25).map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-4 text-xs text-[#6F6B60]">{r.sku}</td>
                    <td className="py-3 px-4 font-medium">{r.name}</td>
                    <td className="py-3 px-4 text-right">{r.stock}</td>
                    <td className="py-3 px-4 text-right">{formatPHP(r.costVal)}</td>
                    <td className="py-3 px-4 text-right font-semibold text-[#2F5D3A]">
                      {formatPHP(r.retailVal)}
                    </td>
                    <td className="py-3 px-4 text-right">{r.turnover}x</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'suppliers' && (
        <div className="oasis-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
              <tr>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Lead Time</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4 text-right">POs</th>
                <th className="py-3 px-4 text-right">Units Sold</th>
                <th className="py-3 px-4 text-right">Attributed Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDCB]/60">
              {supplierPerf.map((s) => (
                <tr key={s.id}>
                  <td className="py-3.5 px-4 font-semibold">{s.name}</td>
                  <td className="py-3.5 px-4">{s.leadTime} days</td>
                  <td className="py-3.5 px-4">★ {s.rating}</td>
                  <td className="py-3.5 px-4 text-right">{s.pos}</td>
                  <td className="py-3.5 px-4 text-right">{s.units}</td>
                  <td className="py-3.5 px-4 text-right font-semibold text-[#2F5D3A]">
                    {formatPHP(s.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'customers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 oasis-card p-6">
            <h2 className="font-serif text-2xl font-semibold mb-2">Customer Retention</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={customerRetention} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80}>
                    <Cell fill="#2F5D3A" />
                    <Cell fill="#E08A6B" />
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="lg:col-span-7 oasis-card p-6">
            <h2 className="font-serif text-2xl font-semibold mb-3">Top Customers by Spend</h2>
            <div className="space-y-2.5">
              {state.customers.map((c) => {
                const spent = state.orders
                  .filter((o) => o.customerId === c.id && o.status !== 'Cancelled')
                  .reduce((s, o) => s + o.total, 0);
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-3 rounded-[14px] bg-[#FAF6EE]"
                  >
                    <div>
                      <p className="font-semibold text-sm">{c.name}</p>
                      <p className="text-xs text-[#6F6B60]">{c.region} · {c.loyaltyPoints} pts</p>
                    </div>
                    <span className="font-semibold text-[#2F5D3A]">{formatPHP(spent)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'returns' && (
        <div className="oasis-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold">Returns &amp; Shrinkage Rate</h2>
              <p className="text-xs text-[#6F6B60]">
                Calculated across {state.returns.length} logged incidents vs total shipped units
              </p>
            </div>
            <span className="font-serif text-3xl font-semibold text-[#C8553D]">{returnsRate}%</span>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Refund</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDCB]/60">
              {state.returns.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-semibold">{r.id}</td>
                  <td className="py-3 px-4">{r.orderId}</td>
                  <td className="py-3 px-4">{r.reason}</td>
                  <td className="py-3 px-4">{formatPHP(r.refundAmount)}</td>
                  <td className="py-3 px-4 text-xs text-[#6F6B60]">{formatDate(r.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Interactive Star-Schema Data Warehouse View */}
      <div className="oasis-card p-6 space-y-5 no-print">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#6B8F4E]">
              Dimensional Data Warehouse View
            </span>
            <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">
              Star Schema · Fact_Sales &amp; Conformed Dimensions
            </h2>
            <p className="text-xs text-[#6F6B60]">
              Click any dimension table below to inspect live rows directly from the application store.
            </p>
          </div>
          <Database className="w-6 h-6 text-[#2F5D3A]" strokeWidth={1.5} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
          <div className="space-y-3">
            {['Dim_Product', 'Dim_Customer'].map((dim) => (
              <button
                key={dim}
                type="button"
                onClick={() => setActiveDim(dim)}
                className="w-full text-left p-4 rounded-[16px] bg-[#FAF6EE] border border-[#E6DDCB] hover:border-[#2F5D3A] transition"
              >
                <p className="font-semibold text-sm text-[#2F5D3A] flex items-center gap-2">
                  <Table2 className="w-4 h-4" /> {dim}
                </p>
                <p className="text-xs text-[#6F6B60] mt-1">
                  {dim === 'Dim_Product'
                    ? 'product_id, sku, name, category_id, supplier_id'
                    : 'customer_id, name, region, loyalty_points'}
                </p>
              </button>
            ))}
          </div>

          <div className="p-5 rounded-[20px] bg-[#1F3D2B] text-[#FAF6EE] text-center shadow-oasis">
            <span className="text-[10px] uppercase tracking-widest text-[#BFD9DE]">
              Central Fact Table ({facts.length} rows)
            </span>
            <h3 className="font-serif text-2xl font-semibold mt-1">Fact_Sales</h3>
            <p className="text-xs text-[#E8DCC4]/85 mt-2 leading-relaxed font-mono">
              order_id · product_id · customer_id · supplier_id · category_id · date_id · quantity · revenue · cost · profit
            </p>
          </div>

          <div className="space-y-3">
            {['Dim_Supplier', 'Dim_Category', 'Dim_Time'].map((dim) => (
              <button
                key={dim}
                type="button"
                onClick={() => setActiveDim(dim)}
                className="w-full text-left p-4 rounded-[16px] bg-[#FAF6EE] border border-[#E6DDCB] hover:border-[#2F5D3A] transition"
              >
                <p className="font-semibold text-sm text-[#2F5D3A] flex items-center gap-2">
                  <Table2 className="w-4 h-4" /> {dim}
                </p>
                <p className="text-xs text-[#6F6B60] mt-1">
                  {dim === 'Dim_Supplier'
                    ? 'supplier_id, name, lead_time_days, rating'
                    : dim === 'Dim_Category'
                    ? 'category_id, name, subcategories, active'
                    : 'date_id, year, quarter, month'}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(activeDim && dimSampleData)}
        onClose={() => setActiveDim(null)}
        title={activeDim || ''}
        subtitle="Live dimension sample extracted from current store state"
        maxWidth="max-w-3xl"
      >
        {dimSampleData && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF6EE] border-b border-[#E6DDCB] font-mono text-[#6F6B60]">
                <tr>
                  {dimSampleData.headers.map((h) => (
                    <th key={h} className="py-2.5 px-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDCB]/60">
                {dimSampleData.rows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="py-2.5 px-3 font-mono">
                        {String(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
}
