import { Link } from "wouter";
import { ArrowRight, Check } from "lucide-react";
import { Btn, Eyebrow, Shell, usePageMeta } from "@/components/site";
import { CategoryGrid, STEPS, TimelineCards } from "@/components/blocks";
import { CATEGORIES } from "@/lib/config";

export default function Home() {
  usePageMeta("Campaigns, on demand", "Agency-level creative campaigns on your timeline. Choose 1, 2, 3 or 5+ days.");
  return (
    <Shell>
      <section className="mx-auto max-w-7xl px-5 pt-16 md:px-8 md:pt-24">
        <div className="grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Eyebrow className="rise">On-demand creative campaigns</Eyebrow>
            <h1 className="rise d1 font-display mt-7 text-[64px] font-medium leading-[0.88] sm:text-8xl lg:text-[132px]">
              Campaigns,<br />on demand<span className="text-accent">.</span>
            </h1>
          </div>
          <div className="rise d2 lg:pb-4">
            <p className="text-xl leading-relaxed md:text-2xl">Tell us what you need. Choose your timeline. We’ll take it from there.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Btn href="/campaigns" testId="button-hero-explore">Explore campaigns <ArrowRight className="size-4" /></Btn>
              <Btn href="/how-it-works" variant="ghost" testId="button-hero-how">How it works</Btn>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-16 overflow-hidden border-y border-border py-4" aria-hidden>
        <div className="marquee flex w-max gap-10 whitespace-nowrap font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {[...CATEGORIES, ...CATEGORIES].map((c, i) => (
            <span key={i} className="flex items-center gap-10">{c.name}<span className="size-1.5 rounded-full bg-accent" /></span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-5 pt-24 md:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Your campaign. Your timeline.</Eyebrow>
            <h2 className="font-display mt-5 text-4xl font-medium md:text-6xl">How soon do you need your campaign?</h2>
          </div>
          <p className="max-w-sm text-muted-foreground">Pick a timeline. Everything else, from team to scope, is shaped around it.</p>
        </div>
        <TimelineCards />
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-28 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <Eyebrow>What we make</Eyebrow>
            <h2 className="font-display mt-5 text-4xl font-medium md:text-5xl">Eight ways in.</h2>
            <p className="mt-5 max-w-xs text-muted-foreground">From a single reel to a full launch. Every category, every timeline.</p>
            <Link href="/campaigns" className="mt-7 inline-flex items-center gap-2 text-sm font-medium underline decoration-accent decoration-2 underline-offset-8">See all categories</Link>
          </div>
          <CategoryGrid hrefFor={(c) => `/campaigns?category=${c.id}`} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-28 md:px-8">
        <Eyebrow>How it works</Eyebrow>
        <ol className="mt-8 grid gap-8 md:grid-cols-5">
          {STEPS.map((s) => (
            <li key={s.n} className="border-t-2 border-foreground pt-5">
              <span className="font-mono text-xs text-accent">{s.n}</span>
              <p className="font-display mt-3 text-xl font-medium leading-tight">{s.t}</p>
            </li>
          ))}
        </ol>
        <Link href="/how-it-works" className="mt-8 inline-flex items-center gap-2 text-sm font-medium">Read the full process <ArrowRight className="size-4" /></Link>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-28 md:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-accent p-8 text-accent-foreground md:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full border-[56px] border-background/10" />
          <div className="relative grid gap-10 md:grid-cols-[1.3fr_1fr] md:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-80">Campaigner membership</p>
              <h2 className="font-display mt-5 text-4xl font-medium leading-[0.95] md:text-6xl">Plan a year of campaigns. Use them whenever.</h2>
            </div>
            <div>
              <ul className="space-y-2.5 text-sm">
                {["Annual campaign allowance", "Preferential pricing", "Priority on every request", "Exclusive member packages"].map((b) => (
                  <li key={b} className="flex items-center gap-2.5"><Check className="size-4" />{b}</li>
                ))}
              </ul>
              <Btn href="/membership" variant="dark" className="mt-7 hover:bg-background hover:text-foreground" testId="button-home-membership">Become a Campaigner</Btn>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-28 text-center md:px-8">
        <h2 className="font-display mx-auto max-w-3xl text-5xl font-medium leading-[0.95] md:text-7xl">Got a brief? We’re ready when you are.</h2>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Btn href="/register" variant="accent" testId="button-final-start">Get started</Btn>
          <Btn href="/campaigns/request" variant="ghost" testId="button-final-request">Request a campaign</Btn>
        </div>
      </section>
    </Shell>
  );
}
