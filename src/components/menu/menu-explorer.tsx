"use client";

import Link from "next/link";
import { Search, Grid2X2, List, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Category, Product } from "@/types/catalog";
import { ProductCard } from "@/components/products/product-card";
import { useI18n } from "@/components/i18n/locale-provider";
import { formatMoney } from "@/lib/utils";
import { AddToBagButton } from "@/components/products/add-to-bag-button";
import { productMatchesMenuCategory, VEGETARIAN_CATEGORY_SLUG } from "@/lib/catalog/dietary";
import { hasActiveProductSearch, productMatchesSearchQuery } from "@/lib/catalog/product-search";
import { cn } from "@/lib/utils";

export function MenuExplorer({
  products,
  categories,
  initialCategory = "all",
  initialQuery = "",
}: {
  products: Product[];
  categories: Category[];
  initialCategory?: string;
  initialQuery?: string;
}) {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [view, setView] = useState<"visual" | "text">("visual");

  useEffect(() => {
    const fromUrl = searchParams.get("q");
    if (fromUrl) setQuery(fromUrl);
  }, [searchParams]);

  const filtered = useMemo(() => {
    const searching = hasActiveProductSearch(query);

    return products.filter((product) => {
      const productCategory = categories.find((item) => item.slug === product.categorySlug);
      if (!searching && !productMatchesMenuCategory(product, category)) return false;
      if (!productMatchesSearchQuery(product, query, productCategory)) return false;
      return true;
    });
  }, [products, categories, category, query]);

  const grouped = useMemo(() => {
    const vegetarianCategory = categories.find((item) => item.slug === VEGETARIAN_CATEGORY_SLUG);
    if (category === VEGETARIAN_CATEGORY_SLUG && vegetarianCategory) {
      return filtered.length > 0 ? [{ category: vegetarianCategory, products: filtered }] : [];
    }
    return categories
      .filter((item) => item.slug !== VEGETARIAN_CATEGORY_SLUG)
      .map((item) => ({
        category: item,
        products: filtered.filter((product) => product.categorySlug === item.slug),
      }))
      .filter((group) => group.products.length > 0);
  }, [categories, filtered, category]);

  function clearFilters() {
    setQuery("");
    setCategory("all");
  }

  return (
    <>
      <div className="menu-explorer-tabs sticky top-[72px] z-30 border-y border-border/70 bg-background/90 backdrop-blur-md">
        <div
          className="container-site flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label={t("pages.menu.categoriesAria")}
        >
          <CategoryTab active={category === "all"} onClick={() => setCategory("all")}>
            {t("pages.menu.all")}
          </CategoryTab>
          {categories.map((item) => (
            <CategoryTab
              key={item.id}
              active={category === item.slug}
              onClick={() => setCategory(item.slug)}
            >
              {item.name}
            </CategoryTab>
          ))}
        </div>
      </div>

      <div className="container-site py-6 md:py-8">
        <div className="menu-explorer-toolbar rounded-[var(--radius-card)] border border-border/80 bg-background p-4 shadow-[0_12px_40px_-28px_rgba(160,32,240,0.22)] md:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="menu-search-shell flex min-h-11 flex-1 items-center gap-3 rounded-xl border border-border bg-surface px-3.5 transition-colors md:max-w-md">
              <Search size={17} className="shrink-0 text-muted-foreground" aria-hidden />
              <label htmlFor="menu-search" className="sr-only">
                {t("pages.menu.searchLabel")}
              </label>
              <input
                id="menu-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("pages.menu.searchPlaceholder")}
                className="menu-search-input min-w-0 flex-1 bg-transparent text-sm text-foreground"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t("pages.menu.clearSearch")}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-surface hover:text-foreground"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex justify-end">
              <ViewToggle view={view} setView={setView} t={t} />
            </div>
          </div>
        </div>
      </div>

      <div className="container-site pb-20">
        {filtered.length === 0 && (
          <div className="rounded-[var(--radius-card)] border border-dashed border-border bg-surface py-16 text-center">
            <h2 className="font-serif text-3xl text-foreground md:text-4xl">{t("pages.menu.emptyTitle")}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{t("pages.menu.emptyBody")}</p>
            <button
              type="button"
              className="mt-6 min-h-11 rounded-full border border-border bg-background px-5 text-xs font-semibold text-foreground transition hover:border-primary/40 hover:bg-surface"
              onClick={clearFilters}
            >
              {t("pages.menu.clearFilters")}
            </button>
          </div>
        )}

        {filtered.length > 0 && view === "visual" && (
          <div className="grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {filtered.length > 0 && view === "text" && (
          <div className="mx-auto max-w-6xl space-y-6">
            {grouped.map((group) => (
              <section
                key={group.category.id}
                className="overflow-hidden rounded-[var(--radius-card)] border border-border/80 bg-background shadow-[0_14px_44px_-30px_rgba(160,32,240,0.2)]"
              >
                <header className="border-b border-border/70 bg-gradient-to-r from-surface to-background px-5 py-5 md:px-7 md:py-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                    {t("pages.menu.sectionEyebrow")}
                  </p>
                  <h2 className="mt-1.5 font-serif text-[28px] font-semibold leading-tight text-foreground md:text-[32px]">
                    {group.category.name}
                  </h2>
                  {group.category.description && (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{group.category.description}</p>
                  )}
                </header>
                <ul className="grid grid-cols-1 px-5 md:grid-cols-2 md:gap-x-12 md:px-7">
                  {group.products.map((product) => (
                    <li key={product.id} className="border-b border-border/60 py-4 md:py-5">
                      <MenuTextRow product={product} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function CategoryTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "min-h-10 shrink-0 rounded-full px-4 text-xs font-semibold tracking-wide transition",
        active
          ? "bg-primary text-white shadow-[0_6px_18px_rgba(160,32,240,0.35)]"
          : "border border-border/80 bg-background text-muted-foreground hover:border-primary/35 hover:bg-surface hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function MenuTextRow({ product }: { product: Product }) {
  const { t } = useI18n();
  return (
    <article className="group">
      <div className="flex items-baseline gap-2">
        <Link
          href={`/product/${product.slug}`}
          className="font-serif text-lg font-semibold leading-snug text-foreground transition hover:text-primary md:text-xl"
        >
          {product.name}
        </Link>
        <span className="min-h-[1px] min-w-4 flex-1 translate-y-[-0.2em] border-b border-dotted border-border" aria-hidden />
        <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
          {formatMoney(product.basePriceCents)}
        </span>
      </div>
      <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{product.shortDescription}</p>
      <div className="mt-3 flex items-center justify-end gap-3">
        {!product.isAvailable && (
          <span className="text-[11px] font-medium text-error">{t("product.soldOut")}</span>
        )}
        <AddToBagButton product={product} compact />
      </div>
    </article>
  );
}

function ViewToggle({
  view,
  setView,
  t,
}: {
  view: "visual" | "text";
  setView: (v: "visual" | "text") => void;
  t: (path: string) => string;
}) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-border bg-surface p-0.5"
      role="group"
      aria-label={t("pages.menu.visualView")}
    >
      {(
        [
          ["visual", Grid2X2, t("pages.menu.visualView")] as const,
          ["text", List, t("pages.menu.textView")] as const,
        ] as const
      ).map(([mode, Icon, label]) => {
        const active = view === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => setView(mode)}
            aria-label={label}
            aria-pressed={active}
            className={cn(
              "flex h-9 w-10 items-center justify-center rounded-full transition sm:w-11",
              active
                ? "bg-primary text-white shadow-[0_4px_14px_rgba(160,32,240,0.3)]"
                : "text-muted-foreground hover:bg-background hover:text-foreground",
            )}
          >
            <Icon size={mode === "text" ? 17 : 15} strokeWidth={active ? 2.25 : 1.75} />
          </button>
        );
      })}
    </div>
  );
}