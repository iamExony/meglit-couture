"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isFavorite, toggle } = useFavorites();
  const { customer } = useCustomerAuth();
  const router = useRouter();
  const productKey = String(product._id || product.id || product.slug || "");
  const favorited = isFavorite(productKey);
  const href = `/product/${product.slug || product._id || product.id}`;

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!customer) {
      router.push(`/signin?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    await toggle(productKey);
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const size = product.sizes?.[0];
    const colorRaw = product.colors?.[0];
    const color = typeof colorRaw === "string" ? colorRaw : colorRaw?.name;
    addItem(product, size, color);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const rating = Number(product.rating) || 0;
  const reviews = Number(product.reviews) || 0;

  return (
    <div
      className="group relative flex flex-col bg-white border border-brand-100 rounded-xl overflow-hidden transition-shadow duration-300 hover:shadow-[0_16px_38px_-18px_rgba(17,20,26,0.28)]"
      id={`product-card-${product._id || product.id}`}
    >
      {/* Media */}
      <div className="relative aspect-[4/5] overflow-hidden bg-brand-50">
        <Link href={href} aria-label={product.name} className="block w-full h-full">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-[800ms] ease-out group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-ink-300 text-xs uppercase tracking-wider">
              No image
            </div>
          )}
        </Link>

        {/* Badges top-left */}
        <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5">
          {discount > 0 && (
            <span className="bg-sale-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-sm">
              -{discount}%
            </span>
          )}
          {product.badge && (
            <span className="bg-brand-950/90 text-white text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md backdrop-blur-sm">
              {product.badge}
            </span>
          )}
        </div>

        {/* Wishlist — always visible (works on touch) */}
        <button
          onClick={handleFavorite}
          className="absolute top-2.5 right-2.5 w-8 h-8 flex items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-brand-100 transition-colors duration-200 hover:ring-accent-300"
          aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={favorited}
        >
          <svg
            className={`w-[17px] h-[17px] transition-colors ${favorited ? "text-sale-500" : "text-ink-400"}`}
            fill={favorited ? "currentColor" : "none"}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>

        {/* Quick add — slides up on hover (pointer devices) */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0">
          <button
            onClick={handleQuickAdd}
            className="w-full bg-accent-600 text-white py-2.5 text-[12px] font-semibold tracking-wide hover:bg-accent-700 transition-colors duration-200 flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            </svg>
            Add to Cart
          </button>
        </div>
      </div>

      {/* Info */}
      <Link href={href} className="flex flex-col flex-1 p-3">
        <h3 className="text-[13px] leading-snug text-ink-700 line-clamp-2 min-h-[2.4rem] group-hover:text-accent-600 transition-colors">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mt-2">
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-3 h-3 ${i < Math.round(rating) ? "text-accent-500" : "text-brand-200"}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-[11px] text-ink-400">
            {reviews > 0 ? `(${reviews})` : "New"}
          </span>
        </div>

        {/* Price */}
        <div className="mt-2 flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
          <span className="text-base font-extrabold text-brand-950">{formatPrice(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className="text-xs text-ink-400 line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
      </Link>
    </div>
  );
}
