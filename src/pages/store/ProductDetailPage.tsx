import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Plus, Minus, ChevronRight, ShieldAlert } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { formatDate, formatPHP } from '../../utils/format';
import { FormField } from '../../components/ui';

export function ProductDetailPage() {
  const { id } = useParams();
  const { state, dispatch, showToast, setMiniCartOpen } = useStore();

  const product = state.products.find((p) => p.id === id);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedVol, setSelectedVol] = useState(product?.variants[0]?.volume || '');
  const [qty, setQty] = useState(1);
  const [infoTab, setInfoTab] = useState<'ingredients' | 'nutrition'>('ingredients');

  // Review form
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revErr, setRevErr] = useState('');

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center">
        <h1 className="font-serif text-3xl">Beverage not found</h1>
        <Link to="/shop" className="oasis-btn-primary mt-4 inline-flex">
          Return to Shop
        </Link>
      </div>
    );
  }

  const category = state.categories.find((c) => c.id === product.categoryId);
  const variant = product.variants.find((v) => v.volume === selectedVol) || product.variants[0];
  const isWishlisted = state.wishlist.includes(product.id);
  const reviews = state.reviews.filter((r) => r.productId === product.id);
  const related = state.products
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id && p.status !== 'Draft')
    .slice(0, 4);

  const shopper = state.customers.find((c) => c.id === state.activeCustomerId) || state.customers[0];

  const handleAddToCart = () => {
    if (!variant || variant.stock <= 0) return;
    const inCart = state.cart.find((c) => c.productId === product.id && c.volume === variant.volume);
    const totalWanted = (inCart?.qty || 0) + qty;
    if (totalWanted > variant.stock) {
      showToast(`Only ${variant.stock} left in stock for ${variant.volume}.`, 'warning');
      return;
    }
    dispatch({
      type: 'ADD_TO_CART',
      payload: { productId: product.id, volume: variant.volume, qty },
    });
    showToast(`Added ${qty} × ${product.name} (${variant.volume}) to basket.`);
    setMiniCartOpen(true);
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) {
      setRevErr('Please share a short tasting note.');
      return;
    }
    setRevErr('');
    dispatch({
      type: 'ADD_REVIEW',
      payload: {
        productId: product.id,
        customerName: shopper.name,
        rating: revRating,
        comment: revComment.trim(),
      },
    });
    setRevComment('');
    showToast('Thank you — your review is now live.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-12">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-[#6F6B60]">
        <Link to="/">Sanctuary</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/shop/${product.categoryId}`}>{category?.name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#2B2B26]">{product.name}</span>
      </div>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="h-[440px] oasis-arch overflow-hidden bg-[#E8DCC4] border-4 border-white shadow-oasis">
            <img
              src={product.images[activeImg] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex gap-3 justify-center">
            {product.images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveImg(i)}
                className={`w-16 h-20 oasis-arch overflow-hidden border-2 transition ${
                  activeImg === i ? 'border-[#2F5D3A]' : 'border-transparent opacity-70'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#E8DCC4]/70 text-[#2F5D3A] text-xs font-semibold">
                {category?.name} · {product.subcategory}
              </span>
              {product.ageRestricted && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#C8553D]/15 text-[#C8553D] text-xs font-semibold">
                  <ShieldAlert className="w-3.5 h-3.5" /> 18+ Age Verified
                </span>
              )}
            </div>
            <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-3">{product.name}</h1>
            <div className="flex items-center gap-3 mt-2 text-sm">
              <span className="inline-flex items-center gap-1 text-[#D9902F] font-semibold">
                <Star className="w-4 h-4 fill-current" /> {product.ratingAvg}
              </span>
              <span className="text-[#6F6B60]">({reviews.length} reviews)</span>
              <span className="text-[#6F6B60]">· {product.soldCount} poured</span>
            </div>
            <p className="text-sm text-[#6F6B60] mt-3 leading-relaxed">{product.description}</p>
          </div>

          {/* Volume Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
              Select Volume
            </span>
            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((v) => (
                <button
                  key={v.volume}
                  type="button"
                  onClick={() => {
                    setSelectedVol(v.volume);
                    setQty(1);
                  }}
                  className={`px-4 py-2.5 rounded-full text-xs font-semibold border transition ${
                    variant?.volume === v.volume
                      ? 'bg-[#2F5D3A] text-white border-[#2F5D3A]'
                      : 'bg-white border-[#E6DDCB] text-[#2B2B26]'
                  }`}
                >
                  {v.volume} · {formatPHP(v.price)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-serif text-4xl font-semibold text-[#2F5D3A]">
              {formatPHP(variant?.price || 0)}
            </span>
            <span
              className={`text-xs font-semibold ${
                (variant?.stock || 0) <= 0
                  ? 'text-[#B3382A]'
                  : (variant?.stock || 0) <= (variant?.reorderLevel || 10)
                  ? 'text-[#C8553D]'
                  : 'text-[#3E7D4A]'
              }`}
            >
              {(variant?.stock || 0) <= 0
                ? 'Out of Stock'
                : `Only ${variant?.stock} left in cold reserve`}
            </span>
          </div>

          {/* Stepper + Add to Cart + Wishlist */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full bg-white border border-[#E6DDCB] px-2 h-11">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#FAF6EE]"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() => {
                  if (variant && qty >= variant.stock) {
                    showToast(`Only ${variant.stock} left.`, 'warning');
                    return;
                  }
                  setQty((q) => q + 1);
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#FAF6EE]"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={!variant || variant.stock <= 0}
              onClick={handleAddToCart}
              className="oasis-btn-primary flex-1 sm:flex-initial"
            >
              <ShoppingBag className="w-4 h-4" />
              {variant && variant.stock > 0 ? 'Add to Basket' : 'Out of Stock'}
            </button>

            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'TOGGLE_WISHLIST', payload: product.id });
                showToast(isWishlisted ? 'Removed from Wishlist.' : 'Saved to Wishlist.');
              }}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition ${
                isWishlisted
                  ? 'bg-[#C8553D] text-white border-[#C8553D]'
                  : 'bg-white border-[#E6DDCB] text-[#2B2B26]'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Ingredients & Nutrition Tabs */}
          <div className="oasis-card p-5 space-y-3">
            <div className="flex gap-3 border-b border-[#E6DDCB] pb-2">
              <button
                type="button"
                onClick={() => setInfoTab('ingredients')}
                className={`text-xs font-semibold uppercase tracking-wider ${
                  infoTab === 'ingredients' ? 'text-[#2F5D3A]' : 'text-[#6F6B60]'
                }`}
              >
                Ingredients
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('nutrition')}
                className={`text-xs font-semibold uppercase tracking-wider ${
                  infoTab === 'nutrition' ? 'text-[#2F5D3A]' : 'text-[#6F6B60]'
                }`}
              >
                Nutrition Facts
              </button>
            </div>
            {infoTab === 'ingredients' ? (
              <p className="text-sm text-[#6F6B60]">{product.ingredients}</p>
            ) : (
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="p-2.5 rounded-[12px] bg-[#FAF6EE]">
                  <p className="text-[#6F6B60]">Calories</p>
                  <p className="font-semibold text-sm">{product.nutrition.calories} kcal</p>
                </div>
                <div className="p-2.5 rounded-[12px] bg-[#FAF6EE]">
                  <p className="text-[#6F6B60]">Sugar</p>
                  <p className="font-semibold text-sm">{product.nutrition.sugar}</p>
                </div>
                <div className="p-2.5 rounded-[12px] bg-[#FAF6EE]">
                  <p className="text-[#6F6B60]">Caffeine</p>
                  <p className="font-semibold text-sm">{product.nutrition.caffeine}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews & Write a Review */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#E6DDCB]">
        <div className="lg:col-span-5 oasis-card p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold">Write a Tasting Note</h2>
          <form onSubmit={submitReview} className="space-y-4">
            <FormField label="Rating">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRevRating(n)}
                    className={`p-1.5 rounded-full ${
                      n <= revRating ? 'text-[#D9902F]' : 'text-[#E6DDCB]'
                    }`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                ))}
              </div>
            </FormField>
            <FormField label="Your Review" error={revErr} required>
              <textarea
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your courtyard experience..."
                className="oasis-input !min-h-[84px]"
              />
            </FormField>
            <button type="submit" className="oasis-btn-primary">
              Publish Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-serif text-2xl font-semibold">Guest Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#6F6B60]">Be the first guest to leave a review.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="oasis-card p-5 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#2B2B26]">{r.customerName}</span>
                  <span className="text-[#6F6B60]">{formatDate(r.createdAt)}</span>
                </div>
                <div className="flex text-[#D9902F]">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#6F6B60]">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-serif text-3xl font-semibold">Pair With Similar Elixirs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((rel) => (
              <Link key={rel.id} to={`/product/${rel.id}`} className="oasis-card-hover p-4 block">
                <div className="h-44 oasis-arch overflow-hidden bg-[#E8DCC4]">
                  <img src={rel.images[0]} alt={rel.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-serif text-lg font-semibold mt-3">{rel.name}</h3>
                <p className="text-xs font-semibold text-[#2F5D3A] mt-1">
                  {formatPHP(rel.variants[0]?.price || 0)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
