import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Download,
  RefreshCw,
  Layers,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { buildSalesFacts } from '../../store/calculations';
import { exportToCSV, formatDateTime, formatPHP } from '../../utils/format';

type AxisDim = 'Time' | 'Product' | 'Location' | 'Customer' | 'Payment';
type MeasureKey = 'revenue' | 'cost' | 'profit' | 'margin' | 'units' | 'orders' | 'aov';

const MEASURE_LABELS: Record<MeasureKey, string> = {
  revenue: 'Gross Revenue',
  cost: 'COGS',
  profit: 'Gross Profit',
  margin: 'Profit Margin %',
  units: 'Units Sold',
  orders: 'Orders Count',
  aov: 'Avg Order Value',
};

export function OlapCubePage() {
  const { state, dispatch, showToast } = useStore();
  const [engineMode, setEngineMode] = useState<'MOLAP' | 'ROLAP' | 'HOLAP'>('HOLAP');
  const [rowAxis, setRowAxis] = useState<AxisDim>('Time');
  const [colAxis, setColAxis] = useState<AxisDim>('Location');
  const [timeDepth, setTimeDepth] = useState<'Year' | 'Quarter' | 'Month'>('Year');
  const [prodDepth, setProdDepth] = useState<'Category' | 'Product'>('Category');
  const [measure, setMeasure] = useState<MeasureKey>('revenue');

  // Slice & Dice filters
  const [sliceYear, setSliceYear] = useState('All');
  const [diceCategory, setDiceCategory] = useState('All');
  const [diceRegion, setDiceRegion] = useState('All');
  const [dicePayment, setDicePayment] = useState('All');

  const facts = useMemo(() => buildSalesFacts(state.orders, state.products), [state.orders, state.products]);

  const dicedFacts = useMemo(() => {
    return facts.filter((f) => {
      if (sliceYear !== 'All' && !f.dateId.startsWith(sliceYear)) return false;
      if (diceCategory !== 'All' && f.categoryId !== diceCategory) return false;
      if (diceRegion !== 'All' && f.region !== diceRegion) return false;
      if (dicePayment !== 'All' && f.paymentMethod !== dicePayment) return false;
      return true;
    });
  }, [facts, sliceYear, diceCategory, diceRegion, dicePayment]);

  const getDimKey = (f: typeof facts[0], axis: AxisDim): string => {
    if (axis === 'Time') {
      const y = f.dateId.slice(0, 4);
      const m = Number(f.dateId.slice(5, 7));
      const q = `Q${Math.ceil(m / 3)}`;
      if (timeDepth === 'Year') return y;
      if (timeDepth === 'Quarter') return `${y} ${q}`;
      return f.dateId.slice(0, 7);
    }
    if (axis === 'Product') {
      if (prodDepth === 'Category') {
        return state.categories.find((c) => c.id === f.categoryId)?.name || 'Other';
      }
      return state.products.find((p) => p.id === f.productId)?.name || f.productId;
    }
    if (axis === 'Location') return f.region;
    if (axis === 'Customer') {
      return state.customers.find((c) => c.id === f.customerId)?.name || 'Guest';
    }
    return f.paymentMethod;
  };

  const { rowKeys, colKeys, matrix, sevenMeasures } = useMemo(() => {
    const rSet = new Set<string>();
    const cSet = new Set<string>();
    const cellMap = new Map<
      string,
      { rev: number; cost: number; profit: number; units: number; orders: Set<string> }
    >();

    let totRev = 0;
    let totCost = 0;
    let totProfit = 0;
    let totUnits = 0;
    const allOrders = new Set<string>();

    for (const f of dicedFacts) {
      const rk = getDimKey(f, rowAxis);
      const ck = getDimKey(f, colAxis);
      rSet.add(rk);
      cSet.add(ck);
      const key = `${rk}|||${ck}`;
      const cell = cellMap.get(key) || {
        rev: 0,
        cost: 0,
        profit: 0,
        units: 0,
        orders: new Set<string>(),
      };
      cell.rev += f.revenue;
      cell.cost += f.cost;
      cell.profit += f.profit;
      cell.units += f.quantity;
      cell.orders.add(f.orderId);
      cellMap.set(key, cell);

      totRev += f.revenue;
      totCost += f.cost;
      totProfit += f.profit;
      totUnits += f.quantity;
      allOrders.add(f.orderId);
    }

    const rowKeys = Array.from(rSet).sort().slice(0, 18);
    const colKeys = Array.from(cSet).sort().slice(0, 8);

    const calcMeasure = (cell: { rev: number; cost: number; profit: number; units: number; orders: Set<string> } | undefined) => {
      if (!cell) return 0;
      if (measure === 'revenue') return cell.rev;
      if (measure === 'cost') return cell.cost;
      if (measure === 'profit') return cell.profit;
      if (measure === 'margin') return cell.rev > 0 ? (cell.profit / cell.rev) * 100 : 0;
      if (measure === 'units') return cell.units;
      if (measure === 'orders') return cell.orders.size;
      return cell.orders.size > 0 ? cell.rev / cell.orders.size : 0;
    };

    const matrix = rowKeys.map((rk) => ({
      row: rk,
      cells: colKeys.map((ck) => calcMeasure(cellMap.get(`${rk}|||${ck}`))),
    }));

    return {
      rowKeys,
      colKeys,
      matrix,
      sevenMeasures: {
        revenue: totRev,
        cost: totCost,
        profit: totProfit,
        margin: totRev > 0 ? (totProfit / totRev) * 100 : 0,
        units: totUnits,
        orders: allOrders.size,
        aov: allOrders.size > 0 ? totRev / allOrders.size : 0,
      },
    };
  }, [dicedFacts, rowAxis, colAxis, timeDepth, prodDepth, measure, state.categories, state.products, state.customers]);

  const formatCell = (val: number) => {
    if (measure === 'units' || measure === 'orders') return val.toLocaleString();
    if (measure === 'margin') return `${val.toFixed(1)}%`;
    return formatPHP(val);
  };

  const logOp = (
    operation: 'Roll-Up' | 'Drill-Down' | 'Slice' | 'Dice' | 'Pivot' | 'Refresh' | 'Export',
    details: string
  ) => {
    dispatch({ type: 'ADD_OLAP_LOG', payload: { operation, details, engineMode } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            Multidimensional Hypercube
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            OLAP Sales Cube
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            Slice, dice, roll-up, drill-down, and pivot across 5 hierarchies and 7 measures.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-full bg-white border border-[#E6DDCB]">
            {(['MOLAP', 'ROLAP', 'HOLAP'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setEngineMode(m)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  engineMode === m ? 'bg-[#2F5D3A] text-white' : 'text-[#6F6B60]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              logOp('Refresh', `Recomputed ${dicedFacts.length} fact cells in ${engineMode} mode`);
              showToast(`Cube refreshed (${dicedFacts.length} facts).`);
            }}
            className="oasis-btn-secondary"
          >
            <RefreshCw className="w-4 h-4" /> Refresh Cube
          </button>
          <button
            type="button"
            onClick={() => {
              exportToCSV(
                'oasis-olap-cube.csv',
                [rowAxis, ...colKeys],
                matrix.map((r) => [r.row, ...r.cells.map((v) => Math.round(v * 100) / 100)])
              );
              logOp('Export', `Exported ${rowAxis} x ${colAxis} (${MEASURE_LABELS[measure]})`);
              showToast('Exported OLAP Cube CSV.');
            }}
            className="oasis-btn-primary"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* 7 Measures Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {(Object.keys(MEASURE_LABELS) as MeasureKey[]).map((k) => {
          const val = sevenMeasures[k];
          const display =
            k === 'units' || k === 'orders'
              ? val.toLocaleString()
              : k === 'margin'
              ? `${val.toFixed(1)}%`
              : formatPHP(val);
          return (
            <button
              key={k}
              type="button"
              onClick={() => setMeasure(k)}
              className={`text-left p-3.5 rounded-[16px] border transition ${
                measure === k
                  ? 'bg-[#1F3D2B] text-[#FAF6EE] border-[#1F3D2B]'
                  : 'bg-white border-[#E6DDCB] hover:border-[#2F5D3A]'
              }`}
            >
              <p className={`text-[10px] uppercase tracking-wider ${measure === k ? 'text-[#BFD9DE]' : 'text-[#6F6B60]'}`}>
                {MEASURE_LABELS[k]}
              </p>
              <p className="font-serif text-xl font-semibold mt-1">{display}</p>
            </button>
          );
        })}
      </div>

      {/* OLAP Controls: Pivot, Hierarchy Roll-Up/Drill-Down, Slice & Dice */}
      <div className="oasis-card p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6F6B60]">
              Row Axis
            </label>
            <select
              value={rowAxis}
              onChange={(e) => setRowAxis(e.target.value as AxisDim)}
              className="oasis-input mt-1 !min-h-[40px] text-xs"
            >
              {(['Time', 'Product', 'Location', 'Customer', 'Payment'] as AxisDim[]).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6F6B60]">
              Column Axis
            </label>
            <select
              value={colAxis}
              onChange={(e) => setColAxis(e.target.value as AxisDim)}
              className="oasis-input mt-1 !min-h-[40px] text-xs"
            >
              {(['Location', 'Payment', 'Time', 'Product', 'Customer'] as AxisDim[]).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              const prevR = rowAxis;
              setRowAxis(colAxis);
              setColAxis(prevR);
              logOp('Pivot', `Swapped axes: ${colAxis} (rows) x ${prevR} (cols)`);
            }}
            className="oasis-btn-secondary !min-h-[40px] text-xs"
          >
            <ArrowLeftRight className="w-4 h-4" /> Pivot Axes
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                const next = timeDepth === 'Month' ? 'Quarter' : 'Year';
                setTimeDepth(next);
                setProdDepth('Category');
                logOp('Roll-Up', `Rolled up Time to ${next} and Product to Category`);
              }}
              className="oasis-btn-secondary !min-h-[40px] flex-1 text-xs"
            >
              <ChevronUp className="w-3.5 h-3.5" /> Roll-Up
            </button>
            <button
              type="button"
              onClick={() => {
                const next = timeDepth === 'Year' ? 'Quarter' : 'Month';
                setTimeDepth(next);
                setProdDepth('Product');
                logOp('Drill-Down', `Drilled down Time to ${next} and Product to SKU`);
              }}
              className="oasis-btn-secondary !min-h-[40px] flex-1 text-xs"
            >
              <ChevronDown className="w-3.5 h-3.5" /> Drill-Down
            </button>
          </div>
        </div>

        {/* Slice & Dice Filters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-[#E6DDCB]">
          <select
            value={sliceYear}
            onChange={(e) => {
              setSliceYear(e.target.value);
              logOp('Slice', `Time slice: ${e.target.value}`);
            }}
            className="oasis-input !min-h-[38px] text-xs"
          >
            <option value="All">Slice Year: All (2024–2026)</option>
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
          <select
            value={diceCategory}
            onChange={(e) => {
              setDiceCategory(e.target.value);
              logOp('Dice', `Category dice: ${e.target.value}`);
            }}
            className="oasis-input !min-h-[38px] text-xs"
          >
            <option value="All">Dice Category: All</option>
            {state.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={diceRegion}
            onChange={(e) => {
              setDiceRegion(e.target.value);
              logOp('Dice', `Region dice: ${e.target.value}`);
            }}
            className="oasis-input !min-h-[38px] text-xs"
          >
            <option value="All">Dice City: All (Negros Occidental)</option>
            {['Bacolod City', 'Talisay City', 'Silay City', 'E.B. Magalona'].map(
              (r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              )
            )}
          </select>
          <select
            value={dicePayment}
            onChange={(e) => {
              setDicePayment(e.target.value);
              logOp('Dice', `Payment dice: ${e.target.value}`);
            }}
            className="oasis-input !min-h-[38px] text-xs"
          >
            <option value="All">Dice Payment: All</option>
            <option value="GCash">GCash</option>
            <option value="Maya">Maya</option>
            <option value="Bank Card">Bank Card</option>
            <option value="COD">COD</option>
            <option value="Cash">Cash</option>
          </select>
        </div>
      </div>

      {/* Multidimensional Grid */}
      <div className="oasis-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E6DDCB] flex items-center justify-between bg-[#FAF6EE]/60">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#2B2B26]">
            <Layers className="w-4 h-4 text-[#2F5D3A]" />
            {rowAxis} ({rowAxis === 'Time' ? timeDepth : rowAxis === 'Product' ? prodDepth : 'All'}) × {colAxis} ·{' '}
            <span className="text-[#C8553D]">{MEASURE_LABELS[measure]}</span>
          </div>
          <span className="text-xs text-[#6F6B60]">{dicedFacts.length} fact rows</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF6EE] border-b border-[#E6DDCB] text-[#6F6B60] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 font-semibold">{rowAxis} \ {colAxis}</th>
                {colKeys.map((ck) => (
                  <th key={ck} className="py-3 px-4 text-right font-semibold">
                    {ck}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDCB]/60">
              {matrix.map((r) => (
                <tr key={r.row} className="hover:bg-[#FAF6EE]/70">
                  <td className="py-3 px-4 font-semibold text-[#2B2B26]">{r.row}</td>
                  {r.cells.map((val, idx) => (
                    <td key={idx} className="py-3 px-4 text-right font-mono">
                      {formatCell(val)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* OLAP Operation Audit Log */}
      <div className="oasis-card p-5">
        <h2 className="font-serif text-xl font-semibold mb-3">OLAP Operation Log</h2>
        <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
          {state.olapLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-[10px] bg-[#FAF6EE]"
            >
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#2F5D3A] text-white text-[10px] font-semibold">
                  {log.operation}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#E8DCC4] text-[#2B2B26] text-[10px]">
                  {log.engineMode}
                </span>
                <span className="text-[#2B2B26]">{log.details}</span>
              </div>
              <span className="text-[#6F6B60]">{formatDateTime(log.at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
