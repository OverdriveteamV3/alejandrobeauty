"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";
import { homeServiceMenuCategories, type HomeServiceMenuCategory } from "@/config/home-service-menu";
import { cn, formatMoney } from "@/lib/utils";

export function HomeServiceMenuGrid() {
  const { t } = useI18n();

  return (
    <section className="home-service-menu home-section" aria-labelledby="home-service-menu-heading">
      <div className="container-site">
        <header className="home-service-menu__section-head">
          <h2 id="home-service-menu-heading" className="home-service-menu__section-title">
            {t("home.serviceMenuTitle")}
          </h2>
        </header>
        <div className="home-service-menu__grid">
          {homeServiceMenuCategories.map((category) => (
            <ServiceMenuCard key={category.id} category={category} />
          ))}
        </div>
        <p className="home-service-menu__footer">
          <span className="home-service-menu__price-note">{t("home.serviceMenuPriceNote")}</span>
          <Link href="/menu" className="home-service-menu__all-link">
            {t("home.serviceMenuViewAll")}
          </Link>
        </p>
      </div>
    </section>
  );
}

function ServiceMenuCard({ category }: { category: HomeServiceMenuCategory }) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const countLabel = t("home.serviceMenuServiceCount", { count: category.items.length });

  return (
    <article className={cn("home-service-menu__card", expanded && "home-service-menu__card--open")}>
      <button
        type="button"
        className="home-service-menu__trigger"
        onClick={() => setExpanded((open) => !open)}
        aria-expanded={expanded}
        aria-controls={panelId}
      >
        <div className="home-service-menu__thumb">
          <Image
            src={category.image}
            alt=""
            fill
            sizes="84px"
            className="home-service-menu__thumb-img"
            aria-hidden
          />
        </div>
        <div className="home-service-menu__trigger-text">
          <h3 className="home-service-menu__card-title">{category.title}</h3>
          <p className="home-service-menu__card-meta">
            <span>{countLabel}</span>
            <span className="home-service-menu__card-meta-dot" aria-hidden>
              ·
            </span>
            <span>{expanded ? t("home.serviceMenuSeeLess") : t("home.serviceMenuSeeMore")}</span>
          </p>
        </div>
        <ChevronDown
          size={20}
          strokeWidth={1.75}
          className="home-service-menu__chevron"
          aria-hidden
        />
      </button>

      <div
        id={panelId}
        className="home-service-menu__panel"
        hidden={!expanded}
      >
        <div className="home-service-menu__panel-inner">
          <ul className="home-service-menu__list">
            {category.items.map((item) => (
              <li key={item.name}>
                <span className="home-service-menu__list-row">
                  <span className="home-service-menu__list-name">{item.name}</span>
                  <span className="home-service-menu__list-price">{formatMoney(item.priceCents)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}