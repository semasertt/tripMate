// Cover photos bundled with the app (from the Stitch design export), matched by destination text.
// Users can't upload covers yet; unknown destinations get a gradient cover.

const COVERS: [RegExp, string][] = [
  [/amsterdam/i, "/images/places/amsterdam-canal.jpg"],
  [/berlin/i, "/images/places/berlin-oberbaum.jpg"],
  [/prag|praha/i, "/images/places/prague.jpg"],
  [/pozna/i, "/images/places/poznan.jpg"],
  [/vienna|wien/i, "/images/places/vienna.jpg"],
  [/budapest/i, "/images/places/budapest.jpg"],
  [/copenhagen|københavn|kobenhavn/i, "/images/places/copenhagen.jpg"],
  [/wroc/i, "/images/places/wroclaw.jpg"],
  [/saxon|dresden|bastei|rathen/i, "/images/places/saxon-switzerland.jpg"],
];

export function coverFor(destination: string) {
  return COVERS.find(([pattern]) => pattern.test(destination))?.[1] ?? null;
}

// Landing page "Popular Destinations".
export const POPULAR_DESTINATIONS = [
  { city: "Poznań", country: "Poland", image: "/images/places/poznan.jpg", blurb: "Affordable cafés and direct trains to Berlin." },
  { city: "Berlin", country: "Germany", image: "/images/places/berlin.jpg", blurb: "Underground techno, museum island discounts and flea markets." },
  { city: "Prague", country: "Czechia", image: "/images/places/prague.jpg", blurb: "Castle hikes, iconic bridges and cheap craft beer." },
  { city: "Amsterdam", country: "Netherlands", image: "/images/places/amsterdam.jpg", blurb: "Canal bike rides, world-class galleries and park picnics." },
  { city: "Budapest", country: "Hungary", image: "/images/places/budapest.jpg", blurb: "Thermal baths, ruin bars and Danube night views." },
  { city: "Vienna", country: "Austria", image: "/images/places/vienna.jpg", blurb: "Coffeehouses, standing-room opera and Danube swims." },
] as const;
