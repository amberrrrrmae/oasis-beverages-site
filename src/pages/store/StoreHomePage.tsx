import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/StoreContext';
import { formatPHP } from '../../utils/format';
import { Product } from '../../types';

export function StoreHomePage() {
  const { state, dispatch, showToast, setMiniCartOpen } = useStore();

  const activeProducts = state.products.filter((p) => p.status !== 'Draft');
  const bestSellers = [...activeProducts].sort((a, b) => b.soldCount - a.soldCount).slice(0, 4);
  const newArrivals = [...activeProducts]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const quickAdd = (prod: Product) => {
    const v = prod.variants.find((vr) => vr.stock > 0);
    if (!v) {
      showToast('This beverage is currently out of stock.', 'warning');
      return;
    }
    const existing = state.cart.find((c) => c.productId === prod.id && c.volume === v.volume);
    if ((existing?.qty || 0) >= v.stock) {
      showToast(`Only ${v.stock} left for ${prod.name} (${v.volume}).`, 'warning');
      return;
    }
    dispatch({ type: 'ADD_TO_CART', payload: { productId: prod.id, volume: v.volume, qty: 1 } });
    showToast(`Added ${prod.name} (${v.volume}) to bag.`);
    setMiniCartOpen(true);
  };

  const renderEditorialCell = (p: Product) => {
    const v = p.variants[0];
    const allOos = p.variants.every((vr) => vr.stock <= 0);
    return (
      <div
        key={p.id}
        className="group bg-[#F7F5F0] border-r border-b border-[#E2DDD2] flex flex-col justify-between"
      >
        <Link to={`/product/${p.id}`} className="block relative aspect-[4/5] overflow-hidden bg-[#EAE6DC]">
          <img
            src={p.images[0]}
            alt={p.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          {allOos && (
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#1A1D1A] text-white text-[10px] uppercase tracking-[0.14em]">
              Sold Out
            </span>
          )}
        </Link>

        <div className="p-4 flex items-end justify-between gap-3 bg-white border-t border-[#E2DDD2]">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#6C6A63] truncate">
              {p.subcategory} · {v?.volume}
            </p>
            <Link to={`/product/${p.id}`}>
              <h3 className="font-serif text-xl text-[#1A1D1A] mt-0.5 truncate hover:text-[#24472D]">
                {p.name}
              </h3>
            </Link>
            <p className="text-xs font-medium text-[#1A1D1A] mt-1">{formatPHP(v?.price || 0)}</p>
          </div>
          <button
            type="button"
            disabled={allOos}
            onClick={() => quickAdd(p)}
            className="shrink-0 px-3.5 py-2 border border-[#1A1D1A] text-[10px] uppercase tracking-[0.15em] font-medium text-[#1A1D1A] hover:bg-[#1A1D1A] hover:text-[#F7F5F0] transition-colors disabled:opacity-35"
          >
            {allOos ? 'Out' : '+ Bag'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-[#F7F5F0]">
      {/* Full-Bleed Architectural Hero */}
      <section className="relative w-full h-[80vh] min-h-[520px] overflow-hidden bg-[#182A1F] border-b border-[#E2DDD2]">
        <img
          src="https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1600&q=85"
          alt="Oasis House Botanical Courtyard"
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#182A1F]/85 via-[#182A1F]/25 to-transparent" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-12 lg:p-16 max-w-4xl text-[#F7F5F0]"
        >
          <span className="text-[11px] uppercase tracking-[0.25em] text-[#E2DDD2]">
            Oasis House · Beverage Harvest 2026
          </span>
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-medium leading-[1.02] mt-2">
            Quiet botanicals, poured in morning light.
          </h1>
          <p className="text-sm sm:text-base text-[#E2DDD2]/90 mt-4 max-w-xl leading-relaxed">
            Benguet highland cold brews, cold-pressed Guimaras mangoes, and volcanic spring clarity across twenty-three living collections.
          </p>
          <div className="mt-7">
            <Link
              to="/shop"
              className="inline-flex items-center gap-3 px-7 py-3.5 bg-[#F7F5F0] text-[#1A1D1A] text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#E2DDD2] transition-colors"
            >
              Explore Collection
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Hairline Section Header: Best Sellers */}
      <section className="w-full">
        <div className="px-4 sm:px-8 py-4 border-b border-[#E2DDD2] flex items-center justify-between bg-white">
          <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#1A1D1A]">
            01 · Signature Pours
          </span>
          <Link
            to="/shop?sort=popular"
            className="text-[11px] uppercase tracking-[0.16em] text-[#24472D] hover:underline"
          >
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-l border-[#E2DDD2]">
          {bestSellers.map(renderEditorialCell)}
        </div>
      </section>

      {/* Full-Bleed 50/50 Editorial Split */}
      <section className="w-full grid grid-cols-1 lg:grid-cols-2 border-b border-[#E2DDD2]">
        <div className="relative min-h-[380px] lg:min-h-[460px] overflow-hidden bg-[#EAE6DC]">
          <img
            src="https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1200&q=85"
            alt="Ceremonial Matcha & Cold Sanctuary"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="bg-[#182A1F] text-[#F7F5F0] p-8 sm:p-14 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#BFD9DE]">
              02 · Courtyard Privilege
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.08]">
              Complimentary island delivery over {formatPHP(state.settings.freeDeliveryThreshold)}.
            </h2>
            <p className="text-sm text-[#E2DDD2]/85 leading-relaxed max-w-md">
              Use privilege code <strong className="text-white">WELCOME10</strong> for 10% off your opening order, or <strong className="text-white">OASIS50</strong> on orders above ₱500.
            </p>
          </div>
          <div className="pt-8">
            <Link
              to="/cart"
              className="inline-flex items-center gap-3 px-7 py-3.5 border border-[#F7F5F0] text-[#F7F5F0] text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#F7F5F0] hover:text-[#182A1F] transition-colors"
            >
              Open Selection Bag
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Hairline Section: New Arrivals */}
      <section className="w-full">
        <div className="px-4 sm:px-8 py-4 border-b border-[#E2DDD2] flex items-center justify-between bg-white">
          <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#1A1D1A]">
            03 · Freshly Bottled
          </span>
          <Link
            to="/shop?sort=newest"
            className="text-[11px] uppercase tracking-[0.16em] text-[#24472D] hover:underline"
          >
            View Latest →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-l border-[#E2DDD2]">
          {newArrivals.map(renderEditorialCell)}
        </div>
      </section>

      {/* Hairline Category Index Strip */}
      <section className="w-full bg-white border-b border-[#E2DDD2]">
        <div className="px-4 sm:px-8 py-4 border-b border-[#E2DDD2]">
          <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#1A1D1A]">
            04 · Twenty-Three Living Collections
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {state.categories
            .filter((c) => c.active)
            .slice(0, 12)
            .map((cat) => (
              <Link
                key={cat.id}
                to={`/shop/${cat.id}`}
                className="px-4 py-4 border-r border-b border-[#E2DDD2] hover:bg-[#F7F5F0] transition-colors flex items-center justify-between text-xs font-medium text-[#1A1D1A]"
              >
                <span className="truncate">{cat.name}</span>
                <span className="text-[#6C6A63] ml-2">→</span>
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
