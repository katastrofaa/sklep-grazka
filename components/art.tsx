import Image from "next/image";
import { BedDouble, Box, Brush, CakeSlice, ChefHat, CookingPot, Coffee, Droplets, Flower2, Gift, Plug, Shirt, SprayCan, UtensilsCrossed } from "lucide-react";
import { categoryBySlug, type Category } from "@/lib/categories";

const icons: Record<Category["icon"], typeof Coffee> = {
  porcelain: Coffee,
  bed: BedDouble,
  table: UtensilsCrossed,
  appliance: Plug,
  spray: SprayCan,
  garden: Flower2,
  pot: CookingPot,
  chef: ChefHat,
  cake: CakeSlice,
  box: Box,
  broom: Brush,
  drop: Droplets,
  shirt: Shirt,
  gift: Gift,
};

export function CategoryIcon({ icon, className }: { icon: Category["icon"]; className?: string }) {
  const Icon = icons[icon];
  return <Icon className={className} strokeWidth={1.5} aria-hidden />;
}

/**
 * Obrazek produktu albo kategorii. Bez zdjecia: kafelek w kolorach kategorii z duza ikona i delikatnym wzorem,
 * zeby sklep wygladal spojnie, zanim dojda zdjecia (public/images/produkty/<sku>.webp).
 */
/** tint: zdjecie w tonacji strony (lekko przygaszone kolory, granatowy cien od dolu, kremowa poswiata) - do zdjec kategorii. */
export function Art({ category, image, alt, className = "", big = false, tint = false }: { category: string; image?: string; alt: string; className?: string; big?: boolean; tint?: boolean }) {
  const c = categoryBySlug(category);
  const [a, b] = c?.tone ?? ["#f4e7ca", "#dbe7ee"];
  // zdjecia produktow (npm run zdjecia) to zwykle packshoty na bialym tle - caly produkt widoczny, bez przycinania
  const packshot = !!image?.startsWith("/images/produkty/");
  return (
    <div className={`relative isolate overflow-hidden ${className}`} style={{ background: packshot ? "#fff" : `radial-gradient(120% 90% at 20% 10%, ${a} 0%, ${b} 100%)` }}>
      {image ? (
        <>
          <Image
            src={image}
            alt={alt}
            fill
            sizes={big ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
            className={`${packshot ? "object-contain p-[8%]" : "object-cover"} ${tint ? "saturate-[0.8] sepia-[0.12] transition duration-700 group-hover:saturate-100 group-hover:sepia-0" : ""}`}
          />
          {tint && (
            <>
              <div className="pointer-events-none absolute inset-0 bg-[#43728E]/15 mix-blend-multiply" aria-hidden />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#252959]/45 via-transparent to-[#F4E7CA]/20" aria-hidden />
            </>
          )}
        </>
      ) : (
        <>
          <svg className="absolute inset-0 h-full w-full opacity-[0.18] mix-blend-multiply" aria-hidden>
            <defs>
              <pattern id={`p-${category}`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
                <circle cx="2" cy="2" r="1.4" fill="#252959" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#p-${category})`} />
          </svg>
          <div className="absolute -right-6 -bottom-8 h-2/3 w-2/3 rounded-full bg-white/35 blur-2xl" />
          <div className="absolute inset-0 grid place-items-center">
            <div className={`grid place-items-center rounded-[2rem] bg-white/55 shadow-[0_20px_40px_-20px_rgb(37_41_89/0.45)] ring-1 ring-white/70 backdrop-blur ${big ? "h-40 w-40" : "h-20 w-20"}`}>
              {c && <CategoryIcon icon={c.icon} className={`text-navy ${big ? "h-20 w-20" : "h-10 w-10"}`} />}
            </div>
          </div>
          <span className="sr-only">{alt}</span>
        </>
      )}
    </div>
  );
}
