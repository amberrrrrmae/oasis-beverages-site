import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Star, ShoppingBag, ChevronRight } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { formatPHP } from '../../utils/format';
import { Product } from '../../types';

export function ShopPage() {
  const { categoryId } = useParams();
  const [searchParams] = useSearchParams();
  const { state, dispatch, showToast, setMiniCartOpen } = useStore();

  const [selectedCat, setSelectedCat] = useState(categoryId || '');
  const [selectedSub, setSelectedSub] = useState(searchParams.get('sub') || '');
  const [maxPrice, setMaxPrice] = useState(1500);
  const [minRating, setMinRating] = useState(0);
  const [volumeFilter, setVolumeFilter] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'newest'>('popular');
  const [page, setPage] = useState(1);

  React.useEffect(() => {
    setSelectedCat(categoryId || '');
    setSelectedSub(searchParams.get('sub') || '');
    setPage(1);
  }, [categoryId, searchParams]);

  const activeCatObj = state.categories.find((c) => c.id === selectedCat);

  const filtered = useMemo(() => {
    const list = state.products.filter((p) => {
      if (p.status === 'Draft') return false;
      if (selectedCat && p.categoryId !== selectedCat) return false;
      if (selectedSub && p.subcategory !== selectedSub) return false;
      const minP = Math.min(...p.variants.map((v) => v.price));
      if (minP > maxPrice) return false;
      if (p.ratingAvg < minRating) return false;
      if (volumeFilter && !p.variants.some((v) => v.volume.includes(volumeFilter))) return false;
      if (inStockOnly && p.variants.every((v) => v.stock <= 0)) return false;
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'popular') return b.soldCount - a.soldCount;
      if (sortBy === 'price-asc')
        return Math.min(...a.variants.map((v) => v.price)) - Math.min(...b.variants.map((v) => v.price));
      if (sortBy === 'price-desc')
        return Math.min(...b.variants.map((v) => v.price)) - Math.min(...a.variants.map((v) => v.price));
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return list;
  }, [state.products, selectedCat, selectedSub, maxPrice, minRating, volumeFilter, inStockOnly, sortBy]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const quickAdd = (prod: Product) => {
    const v = prod.variants.find((vr) => vr.stock > 0);
    if (!v) return;
    const existing = state.cart.find((c) => c.productId === prod.id && c.volume === v.volume);
    if ((existing?.qty || 0) >= v.stock) {
      showToast(`Only ${v.stock} left in stock.`, 'warning');
      return;
    }
    dispatch({ type: 'ADD_TO_CART', payload: { productId: prod.id, volume: v.volume, qty: 1 } });
    showToast(`Added ${prod.name} (${v.volume}) to basket.`);
    setMiniCartOpen(true);
  };

  return (
    <div className="w-full px-4 sm:px-6 py-4 space-y-4">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-[#6F6B60]">
        <Link to="/" className="hover:text-[#2F5D3A]">Sanctuary</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-[#2F5D3A]">Shop</Link>
        {activeCatObj && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-[#2B2B26]">{activeCatObj.name}</span>
          </>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26]">
            {activeCatObj ? activeCatObj.name : 'All Botanical Beverages'}
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            {activeCatObj?.description || 'Explore every sunlit roast, fresh press, and mountain spring.'}
          </p>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="oasis-input !w-48 !min-h-[40px] text-xs"
        >
          <option value="popular">Sort: Most Popular</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="newest">Newest Arrivals</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 oasis-card p-5 space-y-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
              Category
            </label>
            <select
              value={selectedCat}
              onChange={(e) => {
                setSelectedCat(e.target.value);
                setSelectedSub('');
                setPage(1);
              }}
              className="oasis-input mt-1.5 !min-h-[40px] text-xs"
            >
              <option value="">All Categories</option>
              {state.categories
                .filter((c) => c.active)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>

          {activeCatObj && (
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
                Subcategory
              </label>
              <select
                value={selectedSub}
                onChange={(e) => {
                  setSelectedSub(e.target.value);
                  setPage(1);
                }}
                className="oasis-input mt-1.5 !min-h-[40px] text-xs"
              >
                <option value="">All Subcategories</option>
                {activeCatObj.subcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <div className="flex justify-between text-xs text-[#6F6B60]">
              <span className="font-semibold uppercase tracking-wider">Max Price</span>
              <span className="font-semibold text-[#2B2B26]">{formatPHP(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={50}
              max={1500}
              step={25}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#2F5D3A] mt-2"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
              Minimum Rating
            </label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="oasis-input mt-1.5 !min-h-[40px] text-xs"
            >
              <option value={0}>Any Rating</option>
              <option value={4.5}>★ 4.5 &amp; up</option>
              <option value={4.8}>★ 4.8 &amp; up</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
              Volume
            </label>
            <select
              value={volumeFilter}
              onChange={(e) => setVolumeFilter(e.target.value)}
              className="oasis-input mt-1.5 !min-h-[40px] text-xs"
            >
              <option value="">All Sizes</option>
              <option value="250ml">250ml</option>
              <option value="330ml">330ml</option>
              <option value="500ml">500ml</option>
              <option value="1L">1L</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 accent-[#2F5D3A]"
            />
            In-stock items only
          </label>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {paged.map((p) => {
              const v = p.variants[0];
              const allOos = p.variants.every((vr) => vr.stock <= 0);
              return (
                <div key={p.id} className="oasis-card-hover overflow-hidden flex flex-col">
                  <Link to={`/product/${p.id}`} className="block p-4 pb-0">
                    <div className="h-52 oasis-arch overflow-hidden bg-[#E8DCC4] relative">
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      {allOos && (
                        <span className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#B3382A] text-white text-[10px] font-semibold">
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </Link>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#6F6B60]">
                        <span>{p.subcategory}</span>
                        <span className="inline-flex items-center gap-1 text-[#D9902F] font-semibold">
                          <Star className="w-3.5 h-3.5 fill-current" /> {p.ratingAvg}
                        </span>
                      </div>
                      <Link to={`/product/${p.id}`}>
                        <h3 className="font-serif text-xl font-semibold text-[#2B2B26] mt-1 hover:text-[#2F5D3A]">
                          {p.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-[#6F6B60] mt-1 line-clamp-2">{p.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#E6DDCB] flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-[#2F5D3A]">{formatPHP(v?.price || 0)}</span>
                        <span className="text-[11px] text-[#6F6B60] ml-1">/ {v?.volume}</span>
                      </div>
                      <button
                        type="button"
                        disabled={allOos}
                        onClick={() => quickAdd(p)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2F5D3A] text-white text-xs font-medium hover:bg-[#1F3D2B] disabled:opacity-40"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        {allOos ? 'Out of Stock' : 'Quick Add'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={`w-9 h-9 rounded-full text-xs font-semibold ${
                    page === n
                      ? 'bg-[#2F5D3A] text-white'
                      : 'bg-white border border-[#E6DDCB] text-[#2B2B26]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
