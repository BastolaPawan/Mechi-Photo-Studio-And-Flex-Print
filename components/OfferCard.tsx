type OfferCardData = {
  slug: string;
  name: string;
  icon: string;
  imageUrl: string | null;
  price: number;
  included: string;
  scarcityText: string;
  badge: string | null;
  slotsLimit: number | null;
  slotsClaimed: number;
};

const npr = (value: number) => `NPR ${value.toLocaleString("en-IN")}`;

export default function OfferCard({ offer }: { offer: OfferCardData }) {
  const remaining = offer.slotsLimit == null ? null : Math.max(0, offer.slotsLimit - offer.slotsClaimed);

  return (
    <article className="offer-card">
      {offer.imageUrl && <img className="offer-card-image" src={offer.imageUrl} alt={offer.name} loading="lazy" />}
      <div className="offer-card-top">
        <span className="offer-icon" aria-hidden="true">{offer.icon}</span>
        {offer.badge && <span className="offer-mini-badge">{offer.badge}</span>}
      </div>
      <h3>{offer.name}</h3>
      <p className="offer-included">{offer.included}</p>
      {remaining === 0 ? <p className="offer-sold">Sold out</p> :
        remaining !== null ? <p className="offer-scarcity">Only {remaining} left</p> :
        offer.scarcityText ? <p className="offer-scarcity">{offer.scarcityText}</p> : null}
      <div className="offer-card-bottom">
        <strong>{npr(offer.price)}</strong>
        {remaining === 0 ? <button type="button" disabled>Sold out</button> :
          <a href={`/offers/${offer.slug}`}>Claim this offer</a>}
      </div>
    </article>
  );
}
