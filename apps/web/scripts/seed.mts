// Fills the database with sample travellers and trips for local testing.
// Run with `npm run db:seed` (from the repo root). Safe to re-run: it first removes
// the sample accounts (all @example.com addresses below) and everything they own.
//
// Every sample account uses the password: tripmate123
// Log in as demo@example.com to see every role: host, buddy, applicant, declined, past trips.

import path from "node:path";
import { config } from "dotenv";

config({ path: path.resolve(import.meta.dirname, "../../../.env"), quiet: true });

const { hashPassword } = await import("better-auth/crypto");
const { db, schema, inArray } = await import("@tripmate/db");
type TripInsert = typeof schema.trip.$inferInsert;

const PASSWORD = "tripmate123";

// Dates relative to today so the data always looks current.
const today = new Date();
const day = (offset: number) => {
  const d = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + offset));
  return d.toISOString().slice(0, 10);
};
const month = (offset: number) => {
  const d = new Date(Date.UTC(today.getFullYear(), today.getMonth() + offset, 1));
  return d.toISOString().slice(0, 7);
};
const at = (date: string, time: string) => new Date(`${date}T${time}:00Z`);
const yearAgo = (offset: number) => {
  const d = new Date(Date.UTC(today.getFullYear() - 1, today.getMonth(), today.getDate() + offset));
  return d.toISOString().slice(0, 10);
};

const people = {
  demo: { name: "Deniz Demir", city: "Poznań", country: "Turkey", uni: "Adam Mickiewicz University", gender: "woman", styles: ["culture_museums", "food_street_eats", "budget_traveler"], bio: "Living in Poznań this year. Night trains, flea markets and too much coffee.", ig: "deniz.travels", wa: "+48 600 100 200" },
  sophie: { name: "Sophie Martin", city: "Poznań", country: "France", uni: "AMU Poznań", gender: "woman", styles: ["culture_museums", "photography"], bio: "Lover of film cameras, indie bookstores and spontaneous weekend trains.", ig: "sophie.frames", wa: "+33 6 12 34 56 78" },
  lucas: { name: "Lucas Klein", city: "Dresden", country: "Germany", uni: "TU Dresden", gender: "man", styles: ["nature_walk", "photography"], bio: "Hiking whenever possible. I always bring snacks.", ig: "lucas.hikes", wa: "+49 151 2345 6789" },
  elena: { name: "Elena Rossi", city: "Berlin", country: "Greece", uni: "Humboldt University", gender: "woman", styles: ["flea_markets_vintage", "nightlife"], bio: "Vintage hunter living in Kreuzberg. Ask me about the best falafel.", ig: "elena.vintage", wa: null },
  marco: { name: "Marco Bianchi", city: "Poznań", country: "Italy", uni: "Poznań University of Technology", gender: "man", styles: ["nightlife", "food_street_eats"], bio: "From Bologna, so yes, I will judge the pasta.", ig: "marco.bnc", wa: "+39 333 123 4567" },
  ayse: { name: "Ayşe Yılmaz", city: "Poznań", country: "Turkey", uni: "Poznań University of Technology", gender: "woman", styles: ["budget_traveler", "nature_walk"], bio: "Engineering student, budget traveller, sunrise chaser.", ig: "ayse.yilmaz", wa: "+90 532 000 1122" },
  jonas: { name: "Jonas Berg", city: "Copenhagen", country: "Denmark", uni: "Copenhagen Business School", gender: "man", styles: ["photography", "culture_museums"], bio: "Architecture nerd. I plan by bike routes.", ig: "jonas.berg", wa: null },
  anja: { name: "Anja Novak", city: "Budapest", country: "Slovenia", uni: "Corvinus University", gender: "woman", styles: ["nightlife", "food_street_eats"], bio: "Thermal baths in winter, ruin bars all year round.", ig: "anja.nvk", wa: "+386 41 234 567" },
  mateo: { name: "Mateo García", city: "Vienna", country: "Spain", uni: "University of Vienna", gender: "man", styles: ["culture_museums"], bio: "Museum quarter regular. I know where the student discounts are.", ig: "mateo.g", wa: "+34 612 345 678" },
  zeynep: { name: "Zeynep Kaya", city: "Warsaw", country: "Turkey", uni: "University of Warsaw", gender: "woman", styles: ["food_street_eats", "culture_museums"], bio: "Pierogi taste-tester. Always up for a day trip.", ig: "zeynep.kaya", wa: "+48 601 222 333" },
  liam: { name: "Liam O'Connor", city: "Kraków", country: "Ireland", uni: "Jagiellonian University", gender: "man", styles: ["nature_walk", "nightlife"], bio: "Mountains on Saturday, pubs on Sunday.", ig: "liam.oc", wa: null },
  clara: { name: "Clara Dubois", city: "Prague", country: "Belgium", uni: "Charles University", gender: "woman", styles: ["flea_markets_vintage", "photography"], bio: "Collecting postcards from every city I visit.", ig: "clara.dbs", wa: "+32 470 12 34 56" },
} as const;

type Key = keyof typeof people;
const emailOf = (key: Key) => `${key}@example.com`;

async function main() {
  const emails = (Object.keys(people) as Key[]).map(emailOf);
  // Cascades remove their trips, memberships, applications and plans.
  await db.delete(schema.user).where(inArray(schema.user.email, emails));

  const hash = await hashPassword(PASSWORD);
  const ids = {} as Record<Key, string>;
  for (const key of Object.keys(people) as Key[]) {
    const p = people[key];
    const id = crypto.randomUUID().replaceAll("-", "");
    ids[key] = id;
    await db.insert(schema.user).values({ id, name: p.name, email: emailOf(key), emailVerified: true, termsAcceptedAt: new Date() });
    await db.insert(schema.account).values({ id: crypto.randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash });
    await db.insert(schema.profile).values({
      userId: id,
      homeCity: p.city,
      country: p.country,
      university: p.uni,
      bio: p.bio,
      gender: p.gender,
      travelStyles: [...p.styles],
      instagram: p.ig,
      whatsapp: p.wa,
    });
  }

  type TripSeed = Omit<TripInsert, "hostId" | "id"> & {
    host: Key;
    buddies?: Key[];
    pending?: [Key, string][];
    declined?: Key[];
    plan?: (tripId: string) => Promise<void>;
  };

  const createTrip = async ({ host, buddies = [], pending = [], declined = [], plan, ...data }: TripSeed) => {
    const [row] = await db.insert(schema.trip).values({ hostId: ids[host], ...data }).returning({ id: schema.trip.id });
    const tripId = row!.id;
    await db.insert(schema.tripMember).values({ tripId, userId: ids[host], role: "host" });
    for (const b of buddies) {
      await db.insert(schema.tripMember).values({ tripId, userId: ids[b], role: "member" });
      await db.insert(schema.tripApplication).values({ tripId, applicantId: ids[b], status: "accepted", message: "Count me in!", decidedAt: new Date() });
    }
    for (const [p, message] of pending) {
      await db.insert(schema.tripApplication).values({ tripId, applicantId: ids[p], status: "pending", message });
    }
    for (const d of declined) {
      await db.insert(schema.tripApplication).values({ tripId, applicantId: ids[d], status: "rejected", message: "Would love to join!", decidedAt: new Date() });
    }
    await plan?.(tripId);
    return tripId;
  };

  const transports = (tripId: string, rows: (Omit<typeof schema.transport.$inferInsert, "tripId">)[]) =>
    db.insert(schema.transport).values(rows.map((r) => ({ tripId, ...r })));
  const stays = (tripId: string, rows: (Omit<typeof schema.accommodation.$inferInsert, "tripId">)[]) =>
    db.insert(schema.accommodation).values(rows.map((r) => ({ tripId, ...r })));
  const activities = (tripId: string, rows: [string, number, string | null, number | null, string | null, boolean?][]) =>
    db.insert(schema.activity).values(
      rows.map(([title, dayIndex, startTime, estimatedCost, description, isDone], i) => ({ tripId, title, dayIndex, startTime, estimatedCost, description, isDone: isDone ?? false, sortOrder: i })),
    );
  const expenses = (tripId: string, rows: [Key, (typeof schema.expense.$inferInsert)["category"], number, string][]) =>
    db.insert(schema.expense).values(rows.map(([who, category, amount, description]) => ({ tripId, paidById: ids[who], category, amount, description })));
  const checklist = (tripId: string, labels: [string, boolean][]) =>
    db.insert(schema.checklistItem).values(labels.map(([label, isDone], i) => ({ tripId, label, isDone, sortOrder: i })));
  const memories = (tripId: string, rows: [Key, string, string, string][]) =>
    db.insert(schema.memory).values(rows.map(([who, memoryDate, place, body]) => ({ tripId, authorId: ids[who], memoryDate, place, body })));

  // --- Deniz (demo) as host --------------------------------------------------------
  const berlinStart = day(12);
  await createTrip({
    host: "demo",
    visibility: "public",
    title: "Berlin Weekend & Flea Market Crawl",
    destination: "Berlin, Germany",
    departureCity: "Poznań, Poland",
    dateMode: "exact",
    startDate: berlinStart,
    endDate: day(14),
    budgetStyle: "low",
    budgetTarget: 100,
    travelStyles: ["flea_markets_vintage", "food_street_eats", "budget_traveler"],
    buddiesWantedMin: 2,
    buddiesWantedMax: 3,
    vibeDescription: "Looking for 2–3 easygoing exchange students to catch the FlixBus from Poznań, explore vintage shops around Kreuzberg, grab currywurst and visit Museum Island!",
    buddies: ["lucas"],
    pending: [
      ["elena", "Hey! I live in Berlin so I can show you my favourite vintage spots in Kreuzberg 🙂"],
      ["ayse", "Hi Deniz! I'm also in Poznań and on a tight budget — would love to split the hostel."],
    ],
    plan: async (id) => {
      await transports(id, [
        { mode: "bus", title: "FlixBus 1392 (Outbound)", fromPlace: "Poznań Główny", toPlace: "Berlin ZOB", departAt: at(berlinStart, "07:15"), arriveAt: at(berlinStart, "10:45"), cost: 14.5, bookingStatus: "booked", notes: "Seat 12A · PDF in app" },
        { mode: "train", title: "PKP / DB EuroCity (Return)", fromPlace: "Berlin Hbf", toPlace: "Poznań Główny", departAt: at(day(14), "18:30"), arriveAt: at(day(14), "21:15"), cost: 19, bookingStatus: "reserved", notes: "Student discount applied" },
      ]);
      await stays(id, [
        { name: "Circus Hostel Berlin", address: "Kastanienallee, Mitte", checkInAt: at(berlinStart, "15:00"), checkOutAt: at(day(14), "11:00"), roomInfo: "Shared 4-bed dorm (Room 204)", cost: 32, bookingStatus: "booked", notes: "Free lockers, breakfast €6 optional" },
      ]);
      await activities(id, [
        ["Check-in & coffee at The Barn Mitte", 1, "11:30", 4.5, "Specialty flat white + drop bags", true],
        ["East Side Gallery sunset walk", 1, "16:00", null, "Historic Berlin Wall open-air art"],
        ["Mauerpark flea market & karaoke", 2, "11:00", null, "Iconic Sunday thrift stalls"],
        ["Curry 36 Kreuzberg street food lunch", 2, "13:30", 5, "Currywurst near Mehringdamm"],
        ["Museum Island outdoor stroll", 3, "10:00", null, "Spree promenade photo spot"],
      ]);
      await expenses(id, [
        ["demo", "transport", 14.5, "FlixBus ticket"],
        ["demo", "accommodation", 32, "Circus Hostel"],
        ["lucas", "activities_food", 9, "Snacks for the bus"],
      ]);
      await checklist(id, [
        ["Student ID card (ISIC / Erasmus)", true],
        ["Power bank & EU adapter", false],
        ["Passport / National ID", false],
        ["FlixBus QR ticket in app", true],
      ]);
    },
  });

  const krakowStart = day(40);
  await createTrip({
    host: "demo",
    visibility: "private",
    title: "Kraków Solo City Break",
    destination: "Kraków, Poland",
    departureCity: "Poznań",
    dateMode: "exact",
    startDate: krakowStart,
    endDate: day(42),
    budgetStyle: "balanced",
    budgetTarget: 600,
    currency: "PLN",
    travelStyles: ["culture_museums"],
    vibeDescription: "Just me, the Old Town and a lot of obwarzanki.",
    plan: async (id) => {
      await transports(id, [{ mode: "train", title: "PKP Intercity", fromPlace: "Poznań Główny", toPlace: "Kraków Główny", departAt: at(krakowStart, "06:50"), arriveAt: at(krakowStart, "12:10"), cost: 89, bookingStatus: "idea" }]);
      await activities(id, [
        ["Wawel Castle", 1, "14:00", 35, "Student ticket"],
        ["Kazimierz food tour", 2, "18:00", 120, null],
        ["Schindler's Factory museum", 2, "10:00", 28, null],
      ]);
    },
  });

  // Completed exactly one year ago → shows up in "On This Day".
  await createTrip({
    host: "demo",
    visibility: "public",
    status: "completed",
    title: "Wrocław Dwarf Hunt",
    destination: "Wrocław, Poland",
    departureCity: "Poznań",
    dateMode: "exact",
    startDate: yearAgo(-1),
    endDate: yearAgo(1),
    budgetStyle: "low",
    budgetTarget: 300,
    currency: "PLN",
    travelStyles: ["photography", "food_street_eats"],
    buddiesWantedMax: 2,
    vibeDescription: "Find as many of Wrocław's bronze dwarfs as possible in one weekend.",
    buddies: ["marco"],
    plan: async (id) => {
      await expenses(id, [
        ["demo", "transport", 45, "Train tickets"],
        ["marco", "accommodation", 120, "Apartment near Rynek"],
        ["demo", "activities_food", 64, "Pierogi & hot chocolate"],
      ]);
      await memories(id, [
        ["demo", yearAgo(-1), "Rynek (Market Square)", "Found 14 dwarfs on the first evening. Marco named every single one of them."],
        ["demo", yearAgo(0), "Ostrów Tumski", "Watched the lamplighter light the gas lamps at sunset — the most magical thing of the semester."],
        ["marco", yearAgo(0), "Hala Targowa", "Best pierogi of my life. Don't tell my nonna."],
      ]);
    },
  });

  await createTrip({
    host: "demo",
    visibility: "public",
    status: "completed",
    title: "Gdańsk Seaside Weekend",
    destination: "Gdańsk, Poland",
    departureCity: "Poznań",
    dateMode: "exact",
    startDate: day(-30),
    endDate: day(-28),
    budgetStyle: "balanced",
    travelStyles: ["nature_walk", "photography"],
    buddiesWantedMax: 2,
    vibeDescription: "Long Market, the pier in Sopot and amber shopping.",
    buddies: ["ayse", "sophie"],
    plan: async (id) => {
      await expenses(id, [
        ["demo", "transport", 25, "Train"],
        ["ayse", "accommodation", 40, "Hostel"],
      ]);
      await memories(id, [["demo", day(-29), "Sopot pier", "Freezing wind, warm waffles, perfect day."]]);
    },
  });

  // --- Other hosts --------------------------------------------------------------------
  await createTrip({
    host: "sophie",
    visibility: "public",
    title: "Amsterdam Canal Walk & Museum Weekend",
    destination: "Amsterdam, Netherlands",
    departureCity: "Poznań",
    dateMode: "flexible",
    targetMonth: month(1),
    durationWindow: "weekend",
    budgetStyle: "balanced",
    budgetTarget: 250,
    travelStyles: ["culture_museums", "photography"],
    buddiesWantedMin: 2,
    buddiesWantedMax: 3,
    vibeDescription: "Rijksmuseum, canal walks, stroopwafels and maybe a bike tour if it doesn't rain.",
    buddies: ["demo"],
    pending: [["clara", "I've been wanting to see the Rijksmuseum forever!"]],
    plan: async (id) => {
      await activities(id, [
        ["Rijksmuseum (student ticket)", 1, "10:00", 22.5, null],
        ["Jordaan canal walk", 1, "15:00", null, "Hidden courtyards and second-hand shops"],
        ["Albert Cuyp Market food crawl", 2, "12:00", 15, null],
      ]);
      await checklist(id, [["Museumkaart?", false], ["Rain jacket", false]]);
    },
  });

  await createTrip({
    host: "elena",
    visibility: "public",
    title: "Prague Christmas Markets & Castle Walk",
    destination: "Prague, Czech Republic",
    departureCity: "Berlin",
    dateMode: "exact",
    startDate: day(26),
    endDate: day(29),
    budgetStyle: "balanced",
    groupPreference: "women_only",
    travelStyles: ["culture_museums", "food_street_eats"],
    buddiesWantedMin: 1,
    buddiesWantedMax: 2,
    vibeDescription: "Mulled wine, trdelník and a slow walk up to the castle. Women-only, cosy vibes.",
    buddies: ["clara"],
  });

  await createTrip({
    host: "lucas",
    visibility: "public",
    title: "Saxon Switzerland Hiking & Bastei Bridge",
    destination: "Rathen, Germany",
    departureCity: "Dresden",
    dateMode: "flexible",
    targetMonth: month(1),
    durationWindow: "weekend",
    budgetStyle: "low",
    travelStyles: ["nature_walk", "photography"],
    buddiesWantedMin: 2,
    buddiesWantedMax: 3,
    vibeDescription: "Easy hikes, sunrise at the Bastei bridge and a cheap guesthouse. Bring good shoes!",
    pending: [["demo", "Hi Lucas! I'd love to see the Bastei bridge at sunrise. I'm a slow but happy hiker 😄"]],
  });

  await createTrip({
    host: "mateo",
    visibility: "public",
    title: "Vienna Museum Quarter & Coffee Houses",
    destination: "Vienna, Austria",
    departureCity: "Vienna",
    dateMode: "exact",
    startDate: day(50),
    endDate: day(52),
    budgetStyle: "balanced",
    travelStyles: ["culture_museums"],
    buddiesWantedMax: 2,
    vibeDescription: "Albertina, Leopold Museum and the best Sachertorte in town. Standing-room opera tickets on Saturday.",
  });

  await createTrip({
    host: "anja",
    visibility: "public",
    title: "Budapest Thermal Baths & Ruin Bars",
    destination: "Budapest, Hungary",
    departureCity: "Budapest",
    dateMode: "exact",
    startDate: day(58),
    endDate: day(60),
    budgetStyle: "low",
    currency: "EUR",
    travelStyles: ["nightlife", "food_street_eats"],
    buddiesWantedMin: 2,
    buddiesWantedMax: 3,
    vibeDescription: "Széchenyi baths by day, Szimpla Kert by night. I'll show you the cheapest lángos.",
    buddies: ["liam"],
  });

  await createTrip({
    host: "jonas",
    visibility: "public",
    title: "Copenhagen Architecture & Hygge Bike Tour",
    destination: "Copenhagen, Denmark",
    departureCity: "Copenhagen",
    dateMode: "flexible",
    targetMonth: month(3),
    durationWindow: "short",
    budgetStyle: "comfort",
    currency: "DKK",
    travelStyles: ["photography", "culture_museums"],
    buddiesWantedMax: 1,
    vibeDescription: "Bike tour of modern architecture, Nyhavn and a proper hygge evening.",
  });

  await createTrip({
    host: "marco",
    visibility: "public",
    title: "Warsaw Nightlife Weekend",
    destination: "Warsaw, Poland",
    departureCity: "Poznań",
    dateMode: "exact",
    startDate: day(33),
    endDate: day(35),
    budgetStyle: "low",
    currency: "PLN",
    groupPreference: "men_only",
    travelStyles: ["nightlife"],
    buddiesWantedMin: 2,
    buddiesWantedMax: 4,
    vibeDescription: "Guys' weekend: Nowy Świat bars, a techno night and a big Sunday brunch.",
  });

  await createTrip({
    host: "zeynep",
    visibility: "public",
    title: "Warsaw Old Town & Pierogi Tour",
    destination: "Warsaw, Poland",
    departureCity: "Warsaw",
    dateMode: "flexible",
    targetMonth: month(2),
    durationWindow: "weekend",
    budgetStyle: "low",
    currency: "PLN",
    travelStyles: ["food_street_eats", "culture_museums"],
    buddiesWantedMin: 1,
    buddiesWantedMax: 2,
    vibeDescription: "Old Town, the Royal Castle and a pierogi tasting marathon.",
    declined: ["demo"],
  });

  await createTrip({
    host: "clara",
    visibility: "public",
    title: "Prague Hidden Bars & Vintage Shops",
    destination: "Prague, Czech Republic",
    departureCity: "Prague",
    dateMode: "flexible",
    targetMonth: month(2),
    durationWindow: "weekend",
    budgetStyle: "low",
    currency: "CZK",
    travelStyles: ["flea_markets_vintage", "nightlife"],
    buddiesWantedMax: 1,
    vibeDescription: "Speakeasies in Žižkov and second-hand shops in Vinohrady.",
    buddies: ["liam"],
  });

  await createTrip({
    host: "liam",
    visibility: "public",
    title: "Kraków & Zakopane Snow Weekend",
    destination: "Zakopane, Poland",
    departureCity: "Kraków",
    dateMode: "exact",
    startDate: day(75),
    endDate: day(77),
    budgetStyle: "balanced",
    currency: "PLN",
    travelStyles: ["nature_walk", "nightlife"],
    buddiesWantedMin: 2,
    buddiesWantedMax: 4,
    vibeDescription: "Snowshoe hike to Morskie Oko, oscypek cheese and mountain bars.",
    pending: [["marco", "Never seen proper snow mountains, I'm in!"]],
  });

  await createTrip({
    host: "ayse",
    visibility: "public",
    title: "Poznań → Wrocław Day Trip",
    destination: "Wrocław, Poland",
    departureCity: "Poznań",
    dateMode: "exact",
    startDate: day(19),
    endDate: day(19),
    budgetStyle: "low",
    currency: "PLN",
    travelStyles: ["budget_traveler", "photography"],
    buddiesWantedMin: 1,
    buddiesWantedMax: 3,
    vibeDescription: "Early train, dwarf hunting, back by midnight. Cheapest day out possible.",
  });

  const count = await db.$count(schema.trip);
  console.log(`Seeded ${Object.keys(people).length} travellers and their trips (${count} trips in the database).`);
  console.log(`Log in as demo@example.com (or any <name>@example.com) with password "${PASSWORD}".`);
}

await main();
