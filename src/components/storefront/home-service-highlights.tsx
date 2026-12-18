import { getServerI18n } from "@/i18n/server";
import {
  HighlightsLotusIcon,
  HighlightsNailPolishIcon,
  HighlightsScissorsIcon,
  HighlightsSparklesIcon,
} from "@/components/storefront/home-highlights-icons";

export async function HomeServiceHighlights() {
  const { t } = await getServerI18n();

  const items = [
    {
      icon: HighlightsScissorsIcon,
      title: t("home.highlights.hair.title"),
      body: t("home.highlights.hair.body"),
    },
    {
      icon: HighlightsNailPolishIcon,
      title: t("home.highlights.nails.title"),
      body: t("home.highlights.nails.body"),
    },
    {
      icon: HighlightsLotusIcon,
      title: t("home.highlights.beauty.title"),
      body: t("home.highlights.beauty.body"),
    },
    {
      icon: HighlightsSparklesIcon,
      title: t("home.highlights.team.title"),
      body: t("home.highlights.team.body"),
    },
  ] as const;

  return (
    <section className="home-highlights" aria-labelledby="home-highlights-heading">
      <h2 id="home-highlights-heading" className="sr-only">
        {t("home.momentsEyebrow")}
      </h2>
      <div className="container-site">
        <div className="home-highlights__grid">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="home-highlights__cell">
                <div className="home-highlights__icon-wrap">
                  <span className="home-highlights__icon-slot">
                    <Icon className="home-highlights__icon" />
                  </span>
                </div>
                <h3 className="home-highlights__title">{item.title}</h3>
                <p className="home-highlights__body">{item.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}