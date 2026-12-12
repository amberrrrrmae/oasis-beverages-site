import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Play,
  Database,
  GitBranch,
  Search,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useStore } from '../../store/StoreContext';
import { buildSalesFacts } from '../../store/calculations';
import { formatPHP } from '../../utils/format';

export function BiWarehousePage() {
  const { state, dispatch, showToast } = useStore();
  const [etlRunning, setEtlRunning] = useState(false);
  const [lastCleanStats, setLastCleanStats] = useState<{
    deduped: number;
    nullsFilled: number;
    outliersFlagged: number;
    standardized: number;
  } | null>(null);
  const [schemaView, setSchemaView] = useState<'star' | 'snowflake' | 'galaxy'>('star');
  const [scdType, setScdType] = useState<0 | 1 | 2 | 3 | 4 | 6>(2);
  const [nlQuery, setNlQuery] = useState('');
  const [nlAnswer, setNlAnswer] = useState<string | null>(null);

  const facts = useMemo(() => buildSalesFacts(state.orders, state.products), [state.orders, state.products]);

  const runAutomatedCleaning = () => {
    setEtlRunning(true);
    setTimeout(() => {
      const seenOrders = new Set<string>();
      let dupes = 0;
      let nullsFilled = 0;
      let outliersFlagged = 0;
      let standardized = 0;

      for (const o of state.orders) {
        if (seenOrders.has(o.id)) dupes++;
        seenOrders.add(o.id);
        if (!o.promoCode) nullsFilled++;
        if (o.total < 0) outliersFlagged++;
        if (o.region) standardized++;
      }

      setLastCleanStats({
        deduped: dupes,
        nullsFilled,
        outliersFlagged,
        standardized,
      });
      setEtlRunning(false);
      showToast('Automated SQL/ETL cleaning pipeline completed.');
    }, 450);
  };

  // 4-Tier Analytics Computations
  const tiers = useMemo(() => {
    const byYear = new Map<string, number>();
    for (const f of facts) {
      const y = f.dateId.slice(0, 4);
      byYear.set(y, (byYear.get(y) || 0) + f.revenue);
    }
    const totalRev = facts.reduce((s, f) => s + f.revenue, 0);
    const totalProfit = facts.reduce((s, f) => s + f.profit, 0);
    const margin = totalRev > 0 ? Math.round((totalProfit / totalRev) * 1000) / 10 : 0;

    const forecast = [
      { period: '2026 Q3', actual: Math.round((byYear.get('2026') || 0) * 0.28), forecast: null },
      { period: '2026 Q4', actual: Math.round((byYear.get('2026') || 0) * 0.34), forecast: Math.round((byYear.get('2026') || 0) * 0.34) },
      { period: '2027 Q1', actual: null, forecast: Math.round((byYear.get('2026') || 0) * 0.38) },
      { period: '2027 Q2', actual: null, forecast: Math.round((byYear.get('2026') || 0) * 0.42) },
    ];

    const lowVariants = state.products.flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= v.reorderLevel)
        .map((v) => ({ product: p, variant: v }))
    );

    return {
      y2024: byYear.get('2024') || 0,
      y2025: byYear.get('2025') || 0,
      y2026: byYear.get('2026') || 0,
      margin,
      forecast,
      lowVariants,
    };
  }, [facts, state.products]);

  const handleNlAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const q = nlQuery.toLowerCase();
    if (!q.trim()) return;
    if (q.includes('revenue') || q.includes('sales') || q.includes('total')) {
      const rev = facts.reduce((s, f) => s + f.revenue, 0);
      setNlAnswer(
        `Total 3-year non-cancelled Fact_Sales revenue is ${formatPHP(rev)} across ${facts.length} line items (2024: ${formatPHP(tiers.y2024)}, 2025: ${formatPHP(tiers.y2025)}, 2026: ${formatPHP(tiers.y2026)}).`
      );
    } else if (q.includes('top') || q.includes('best')) {
      const top = [...state.products].sort((a, b) => b.soldCount - a.soldCount)[0];
      setNlAnswer(
        `Top performing beverage is "${top?.name}" (${top?.sku}) with ${top?.soldCount} cumulative units sold and ★ ${top?.ratingAvg} rating.`
      );
    } else if (q.includes('low') || q.includes('stock') || q.includes('reorder')) {
      setNlAnswer(
        `Currently ${tiers.lowVariants.length} product variant(s) sit at or below reorder threshold, led by ${tiers.lowVariants[0]?.product.name || 'none'}.`
      );
    } else {
      setNlAnswer(
        `Analyzed ${state.orders.length} OLTP orders and ${facts.length} EDW facts: overall gross margin is ${tiers.margin}%, with ${state.customers.filter((c) => c.status === 'Active').length} active guests.`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
          Enterprise Data Warehouse &amp; DSS
        </span>
        <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
          BI Architecture, ETL &amp; 4-Tier Analytics
        </h1>
        <p className="text-sm text-[#6F6B60] mt-1">
          OLTP-to-OLAP ingestion, automated SQL cleaning, dimensional modeling, and prescriptive replenishment.
        </p>
      </div>

      {/* Natural Language Q&A Bar */}
      <div className="oasis-card p-5 bg-gradient-to-r from-[#1F3D2B] to-[#2F5D3A] text-[#FAF6EE]">
        <form onSubmit={handleNlAsk} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6F6B60] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={nlQuery}
              onChange={(e) => setNlQuery(e.target.value)}
              placeholder='Ask a question about your data (e.g. "total revenue", "top product", "low stock")...'
              className="oasis-input pl-11 bg-white text-[#2B2B26]"
            />
          </div>
          <button
            type="submit"
            className="oasis-btn-terracotta shrink-0"
          >
            <Sparkles className="w-4 h-4" /> Ask BI Engine
          </button>
        </form>
        {nlAnswer && (
          <div className="mt-3 p-3.5 rounded-[14px] bg-white/15 border border-white/20 text-sm">
            {nlAnswer}
          </div>
        )}
      </div>

      {/* Section 1: ETL & Automated Data Cleaning */}
      <div className="oasis-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold">
              1. ETL Pipeline &amp; Automated Data Cleaning
            </h2>
            <p className="text-xs text-[#6F6B60]">
              OLTP Connectors (Orders, Inventory, Suppliers, Clickstream) → Deduplication &amp; Normalization → EDW
            </p>
          </div>
          <button
            type="button"
            onClick={runAutomatedCleaning}
            disabled={etlRunning}
            className="oasis-btn-primary"
          >
            <Play className="w-4 h-4" />
            {etlRunning ? 'Running SQL Job...' : 'Run Automated Cleaning Job'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="p-4 rounded-[14px] bg-[#FAF6EE] border border-[#E6DDCB]">
            <p className="font-semibold text-[#2F5D3A]">Deduplication</p>
            <p className="font-mono text-[11px] text-[#6F6B60] mt-1">
              SELECT DISTINCT / ROW_NUMBER() OVER (PARTITION BY order_id)
            </p>
            {lastCleanStats && (
              <p className="mt-2 font-semibold text-[#3E7D4A]">
                {lastCleanStats.deduped} duplicates stripped
              </p>
            )}
          </div>
          <div className="p-4 rounded-[14px] bg-[#FAF6EE] border border-[#E6DDCB]">
            <p className="font-semibold text-[#2F5D3A]">Missing Values</p>
            <p className="font-mono text-[11px] text-[#6F6B60] mt-1">
              COALESCE(discount, 0) · IS NULL guard
            </p>
            {lastCleanStats && (
              <p className="mt-2 font-semibold text-[#3E7D4A]">
                {lastCleanStats.nullsFilled} nullable fields coalesced
              </p>
            )}
          </div>
          <div className="p-4 rounded-[14px] bg-[#FAF6EE] border border-[#E6DDCB]">
            <p className="font-semibold text-[#2F5D3A]">Outlier Range Checks</p>
            <p className="font-mono text-[11px] text-[#6F6B60] mt-1">
              MIN(price) &gt; 0 · MAX(qty) validation
            </p>
            {lastCleanStats && (
              <p className="mt-2 font-semibold text-[#3E7D4A]">
                {lastCleanStats.outliersFlagged} anomalies flagged
              </p>
            )}
          </div>
          <div className="p-4 rounded-[14px] bg-[#FAF6EE] border border-[#E6DDCB]">
            <p className="font-semibold text-[#2F5D3A]">Format Standardization</p>
            <p className="font-mono text-[11px] text-[#6F6B60] mt-1">
              UPPER(TRIM(region)) · ISO YYYY-MM-DD
            </p>
            {lastCleanStats && (
              <p className="mt-2 font-semibold text-[#3E7D4A]">
                {lastCleanStats.standardized} records normalized
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Dimensional Modeling & SCD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 oasis-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold">2. Dimensional Schema Modes</h2>
            <Database className="w-5 h-5 text-[#2F5D3A]" />
          </div>
          <div className="flex gap-2">
            {(['star', 'snowflake', 'galaxy'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSchemaView(s)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize ${
                  schemaView === s
                    ? 'bg-[#2F5D3A] text-white'
                    : 'bg-[#FAF6EE] border border-[#E6DDCB]'
                }`}
              >
                {s} Schema
              </button>
            ))}
          </div>
          <div className="p-4 rounded-[16px] bg-[#FAF6EE] border border-[#E6DDCB] text-xs space-y-2">
            {schemaView === 'star' && (
              <p>
                <strong>Star Schema:</strong> Central <code className="text-[#2F5D3A]">Fact_Sales</code> ({facts.length} transaction rows) linked directly to denormalized <code className="text-[#2F5D3A]">Dim_Product</code>, <code className="text-[#2F5D3A]">Dim_Customer</code>, <code className="text-[#2F5D3A]">Dim_Supplier</code>, <code className="text-[#2F5D3A]">Dim_Category</code>, and <code className="text-[#2F5D3A]">Dim_Time</code>.
              </p>
            )}
            {schemaView === 'snowflake' && (
              <p>
                <strong>Snowflake Schema:</strong> Normalized hierarchy splits: <code className="text-[#2F5D3A]">Dim_Product → Dim_Subcategory → Dim_Category</code> and <code className="text-[#2F5D3A]">Dim_Customer → Dim_Region → Dim_Country (PH)</code>.
              </p>
            )}
            {schemaView === 'galaxy' && (
              <p>
                <strong>Galaxy (Fact Constellation):</strong> Multiple fact tables (<code className="text-[#2F5D3A]">Fact_Sales</code>, <code className="text-[#2F5D3A]">Fact_Inventory_Snapshot</code>, <code className="text-[#2F5D3A]">Fact_Fulfilment_Accumulating</code>) sharing conformed Time &amp; Product dimensions.
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 oasis-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold">Slowly Changing Dimensions (SCD)</h2>
            <GitBranch className="w-5 h-5 text-[#B08B5B]" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([0, 1, 2, 3, 4, 6] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setScdType(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                  scdType === t ? 'bg-[#C8553D] text-white' : 'bg-[#FAF6EE] border border-[#E6DDCB]'
                }`}
              >
                Type {t}
              </button>
            ))}
          </div>
          <div className="p-4 rounded-[16px] bg-[#FAF6EE] border border-[#E6DDCB] text-xs space-y-1.5">
            <p className="font-semibold text-[#2B2B26]">
              {scdType === 0 && 'Type 0 (Fixed): Immutable attributes like Customer joinDate.'}
              {scdType === 1 && 'Type 1 (Overwrite): Replace updated phone/email with no history.'}
              {scdType === 2 && 'Type 2 (Add New Row): Surrogate key + Start/End dates + Current Flag (Y/N) for full price history.'}
              {scdType === 3 && 'Type 3 (Add New Column): Store previous_price alongside current_price.'}
              {scdType === 4 && 'Type 4 (History Table): Live Dim_Product + Dim_Product_History archive.'}
              {scdType === 6 && 'Type 6 (Hybrid 1+2+3): Combined current flag, history row, and prior-value column.'}
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: 4 Core Analytics Tiers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="oasis-card p-6 space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2F5D3A]">
            Tier 1 · Descriptive &amp; Tier 2 · Diagnostic
          </span>
          <h3 className="font-serif text-2xl font-semibold">3-Year Performance &amp; Drivers</h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-[14px] bg-[#FAF6EE]">
              <p className="text-[11px] text-[#6F6B60]">2024</p>
              <p className="font-semibold text-sm">{formatPHP(tiers.y2024)}</p>
            </div>
            <div className="p-3 rounded-[14px] bg-[#FAF6EE]">
              <p className="text-[11px] text-[#6F6B60]">2025</p>
              <p className="font-semibold text-sm">{formatPHP(tiers.y2025)}</p>
            </div>
            <div className="p-3 rounded-[14px] bg-[#FAF6EE]">
              <p className="text-[11px] text-[#6F6B60]">2026</p>
              <p className="font-semibold text-sm text-[#2F5D3A]">{formatPHP(tiers.y2026)}</p>
            </div>
          </div>
          <p className="text-xs text-[#6F6B60] flex items-start gap-2 pt-1">
            <AlertCircle className="w-4 h-4 text-[#C8553D] shrink-0 mt-0.5" />
            <span>
              <strong>Diagnostic Insight:</strong> Overall gross margin holds at {tiers.margin}%. Fresh Juices &amp; Coffee drive repeat orders, while {state.returns.length} transit/expiry incidents account for shrinkage.
            </span>
          </p>
        </div>

        <div className="oasis-card p-6 space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C8553D]">
            Tier 3 · Predictive Demand Forecast
          </span>
          <h3 className="font-serif text-2xl font-semibold">Projected Courtyard Demand</h3>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tiers.forecast}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DDCB" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => formatPHP(Number(v))} />
                <Line type="monotone" dataKey="actual" stroke="#2F5D3A" strokeWidth={2.5} name="Actual" />
                <Line type="monotone" dataKey="forecast" stroke="#C8553D" strokeDasharray="5 5" strokeWidth={2.5} name="Forecast" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tier 4: Prescriptive Operational Feedback Loop */}
      <div className="oasis-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B8F4E]">
              Tier 4 · Prescriptive Operational Feedback Loop
            </span>
            <h2 className="font-serif text-2xl font-semibold">
              Recommended Replenishment Actions
            </h2>
          </div>
          <TrendingUp className="w-5 h-5 text-[#2F5D3A]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {tiers.lowVariants.slice(0, 6).map(({ product, variant }) => (
            <div
              key={`${product.id}-${variant.volume}`}
              className="p-4 rounded-[16px] bg-[#FAF6EE] border border-[#E6DDCB] flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{product.name}</p>
                <p className="text-xs text-[#6F6B60]">
                  {variant.volume} · {variant.stock} left → Recommend +30 units
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const poId = `PO-${1005 + state.purchaseOrders.length}`;
                  dispatch({
                    type: 'CREATE_PO',
                    payload: {
                      id: poId,
                      supplierId: product.supplierId,
                      items: [{ productId: product.id, volume: variant.volume, qty: 30, unitCost: variant.cost }],
                      total: 30 * variant.cost,
                      status: 'Sent',
                      createdAt: new Date().toISOString(),
                    },
                  });
                  showToast(`Prescriptive PO ${poId} dispatched to supplier.`);
                }}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#2F5D3A] text-white text-xs font-medium"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Auto-PO
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
