"use client";

import { useMemo, useState } from "react";
import OfferCard from "@/components/OfferCard";

type PublicOffer = {
  number: number; slug: string; name: string; category: string; icon: string;
  imageUrl: string | null;
  price: number; originalPrice: number | null; included: string; scarcityText: string;
  badge: string | null; featured: boolean; seasonTags: string[]; slotsLimit: number | null;
  slotsClaimed: number; endsAt: string | null; sortOrder: number;
};

const npr = (value: number) => `NPR ${value.toLocaleString("en-IN")}`;

export default function OffersPage({ offers }: { offers: PublicOffer[] }) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...Array.from(new Set(offers.map((offer) => offer.category)))], [offers]);
  const featured = [...offers].filter((offer) => offer.featured && offer.seasonTags.includes("mangsir"))
    .sort((a, b) => a.sortOrder - b.sortOrder)[0];
  const filtered = category === "All" ? offers : offers.filter((offer) => offer.category === category);

  return (
    <main className="offers-page">
      {featured && (
        <section className="offers-hero">
          <article className="offers-hero-card">
            {featured.imageUrl && <img className="offers-hero-image" src={featured.imageUrl} alt="" />}
            {featured.badge && <span className="offers-badge">{featured.badge}</span>}
            <span className="offers-hero-icon" aria-hidden="true">{featured.icon}</span>
            <p>Mangsir Wedding Season</p>
            <h1>{featured.name}</h1>
            <div className="offers-price-row">
              <strong>{npr(featured.price)}</strong>
              {featured.originalPrice && <del>{npr(featured.originalPrice)}</del>}
            </div>
            {featured.originalPrice && featured.originalPrice > featured.price &&
              <b className="offers-save">Save NPR {(featured.originalPrice - featured.price).toLocaleString("en-IN")}</b>}
            <a className="offers-claim" href={`/offers/${featured.slug}`}>View &amp; claim offer <span>→</span></a>
          </article>
        </section>
      )}
      <section className="offers-catalog">
        <div className="offers-heading">
          <p className="eyebrow"><span /> This Mangsir</p>
          <h2>{featured ? "Wedding season offers" : "Current offers"}</h2>
        </div>
        <div className="offers-chips" aria-label="Filter offers by category">
          {categories.map((item) => (
            <button type="button" key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>
        <div className="offers-grid">
          {filtered.map((offer) => <OfferCard key={offer.slug} offer={offer} />)}
        </div>
      </section>
    </main>
  );
}
