import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Heart,
  PlayCircle,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { STUDENT_HUBS } from "@/lib/places";

const FEATURES = [
  {
    icon: Users,
    tone: "bg-primary-fixed text-primary",
    title: "Find Your Travel People",
    body: "Connect with students who share your destination, budget and travel style. No awkward forums, no endless group chats.",
    link: { href: "/explore", label: "Browse open trips" },
  },
  {
    icon: CalendarDays,
    tone: "bg-primary-fixed text-primary",
    title: "Plan Everything Easily",
    body: "Keep transport, stays, activities and the budget in one place, shared with everyone on the trip.",
    link: { href: "/trips/new", label: "Start a plan" },
  },
  {
    icon: BookOpen,
    tone: "bg-tertiary-fixed text-tertiary",
    title: "Keep Your Adventures Forever",
    body: "Turn finished trips into a personal travel journal with photos and notes. Coming soon.",
    link: null,
  },
];

const STEPS = [
  {
    title: "Create your traveler profile",
    body: "Add your host city, home country and travel style so people know who they'd be travelling with.",
    note: "Takes about a minute",
    icon: ShieldCheck,
  },
  {
    title: "Discover or create a trip",
    body: "Post an open trip or request to join one. Filter by month, budget, group type and vibe.",
    note: "Flexible dates are fine",
    icon: CalendarDays,
  },
  {
    title: "Connect, travel and save memories",
    body: "Once the host accepts, you see each other's Instagram or WhatsApp and plan the rest together.",
    note: "Contacts stay private until then",
    icon: Heart,
  },
];

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid w-full max-w-7xl items-center gap-space-xl px-margin-mobile py-space-xl md:px-margin lg:grid-cols-2 lg:py-20">
        <div className="flex flex-col gap-space-lg">
          <Badge variant="primary" className="px-3 py-1">
            Built for Erasmus &amp; exchange students
          </Badge>
          <h1 className="text-display-lg-mobile text-on-surface md:text-display-lg">
            Every great trip starts with the <span className="text-primary">right people</span>.
          </h1>
          <p className="max-w-xl text-body-lg text-secondary">
            Find travel buddies, plan weekend adventures and keep every memory in one place — designed for Erasmus
            and exchange students in Europe.
          </p>
          <div className="flex flex-wrap gap-space-md">
            <Link href="/explore" className={buttonVariants({ size: "lg" })}>
              Explore Trips
              <ArrowRight data-icon="inline-end" />
            </Link>
            <Link href="/trips/new" className={buttonVariants({ size: "lg", variant: "outline" })}>
              <PlayCircle data-icon="inline-start" />
              Start Planning
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-level-3">
            <Image
              src="/images/places/hero-students.jpg"
              alt="Exchange students sitting together in an Amsterdam square"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-on-surface/50 via-transparent" />
            <p className="absolute bottom-space-lg left-space-lg text-title-md text-white">
              Weekend canal walks, with people you just met
            </p>
          </div>
          <div className="absolute -top-4 left-4 hidden items-center gap-space-sm rounded-2xl bg-surface-container-lowest px-4 py-3 shadow-level-2 sm:flex">
            <Users className="size-5 text-primary" />
            <span className="text-label-md text-on-surface">Find 1–5 travel buddies</span>
          </div>
          <div className="absolute -right-2 -bottom-4 hidden items-center gap-space-sm rounded-2xl bg-surface-container-lowest px-4 py-3 shadow-level-2 sm:flex">
            <Wallet className="size-5 text-success" />
            <span className="text-label-md text-on-surface">Shared budget tracking</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-surface-container-low/60 py-space-xl md:py-20">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-space-xl px-margin-mobile md:px-margin">
          <div className="mx-auto flex max-w-2xl flex-col gap-space-sm text-center">
            <p className="text-label-sm tracking-widest text-primary uppercase">Built for Erasmus life</p>
            <h2 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">
              Travel lighter, meet authentic friends
            </h2>
            <p className="text-body-md text-secondary">
              Skip scattered chat threads and spreadsheets. TripMate brings every step of student travel together.
            </p>
          </div>
          <div className="grid gap-gutter-mobile md:grid-cols-3 md:gap-gutter">
            {FEATURES.map(({ icon: Icon, tone, title, body, link }) => (
              <article
                key={title}
                className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1"
              >
                <span className={`flex size-11 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className="size-5" />
                </span>
                <h3 className="text-title-md text-on-surface">{title}</h3>
                <p className="flex-1 text-body-sm text-secondary">{body}</p>
                {link && (
                  <Link href={link.href} className="flex items-center gap-1 text-label-md text-primary hover:underline">
                    {link.label}
                    <ArrowRight className="size-4" />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto flex w-full max-w-7xl scroll-mt-24 flex-col gap-space-xl px-margin-mobile py-space-xl md:px-margin md:py-20">
        <div className="flex flex-col gap-space-sm">
          <p className="text-label-sm tracking-widest text-primary uppercase">Effortless journey</p>
          <h2 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">How TripMate works in 3 steps</h2>
        </div>
        <ol className="grid gap-gutter-mobile md:grid-cols-3 md:gap-gutter">
          {STEPS.map(({ title, body, note, icon: Icon }, i) => (
            <li
              key={title}
              className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex size-10 items-center justify-center rounded-full text-title-md ${i === 2 ? "bg-tertiary-fixed text-tertiary" : "bg-primary-fixed text-primary"}`}
                >
                  {i + 1}
                </span>
                <Badge>Step 0{i + 1}</Badge>
              </div>
              <h3 className="text-title-md text-on-surface">{title}</h3>
              <p className="flex-1 text-body-sm text-secondary">{body}</p>
              <p className="flex items-center gap-space-sm rounded-xl bg-surface-container-low px-3 py-2 text-label-sm text-on-surface-variant">
                <Icon className="size-4 text-primary" />
                {note}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Student hubs */}
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-space-xl px-margin-mobile pb-space-xl md:px-margin md:pb-20">
        <div className="flex items-end justify-between gap-space-md">
          <div className="flex flex-col gap-space-sm">
            <p className="text-label-sm tracking-widest text-primary uppercase">Top destinations</p>
            <h2 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">Popular Student Hubs</h2>
          </div>
          <Link href="/explore" className="flex shrink-0 items-center gap-1 text-label-md text-primary hover:underline">
            All trips
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-gutter-mobile sm:grid-cols-2 md:gap-gutter lg:grid-cols-3">
          {STUDENT_HUBS.map((hub) => (
            <Link
              key={hub.city}
              href={`/explore?q=${encodeURIComponent(hub.city)}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-outline-variant/60 bg-surface-container-lowest shadow-level-1 transition-shadow hover:shadow-level-2"
            >
              <div className="relative aspect-[16/10]">
                <Image
                  src={hub.image}
                  alt={`${hub.city}, ${hub.country}`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col gap-space-sm p-space-lg">
                <h3 className="text-title-md text-on-surface">
                  {hub.city}, {hub.country}
                </h3>
                <p className="flex-1 text-body-sm text-secondary">{hub.blurb}</p>
                <span className="flex items-center justify-between text-label-md text-primary">
                  Browse companions
                  <ChevronRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-7xl px-margin-mobile md:px-margin">
        <div className="flex flex-col gap-space-lg rounded-3xl bg-linear-to-br from-primary to-primary-container p-space-lg text-on-primary shadow-level-2 md:flex-row md:items-center md:justify-between md:p-space-xl">
          <div className="flex max-w-xl flex-col gap-space-sm">
            <Badge variant="overlay" className="text-primary">
              Pack your backpack
            </Badge>
            <h2 className="text-headline-lg-mobile md:text-headline-lg">Ready for your next weekend escape?</h2>
            <p className="text-body-md text-on-primary/85">
              Join international students discovering hidden gems across Europe. It&apos;s free.
            </p>
          </div>
          <div className="flex flex-wrap gap-space-md">
            <Link href="/signup" className={buttonVariants({ size: "lg", variant: "outline", className: "text-primary" })}>
              Sign up free
            </Link>
            <Link
              href="/explore"
              className={buttonVariants({ size: "lg", className: "bg-on-primary-fixed-variant hover:bg-on-primary-fixed" })}
            >
              Browse Open Trips
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
