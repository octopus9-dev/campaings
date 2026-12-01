import { Check, Minus } from "lucide-react";
import { Btn, Eyebrow, PageHero, Shell, usePageMeta } from "@/components/site";
import { STEPS } from "@/components/blocks";
import { MembershipButton, PackGrid } from "@/components/purchase";
import { MEMBERSHIP_BENEFITS, MEMBERSHIP_PRICE, STANDARD_REQUEST_PRICE, TIMELINES } from "@/lib/config";

export function HowItWorks() {
  usePageMeta("How it works", "Five steps from timeline to production: choose, brief, review, produce.");
  return (
    <Shell>
      <PageHero eyebrow="How it works" title={<>Five steps.<br />No <span className="text-accent">retainer.</span></>} intro="The structure of an agency, the flexibility of on-demand. Here is exactly what happens after you choose a timeline." />
      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.n} className="rise grid gap-4 border-t border-border py-10 md:grid-cols-[120px_1fr_1fr] md:gap-10" style={{ animationDelay: `${i * 70}ms` }}>
              <span className="font-display text-5xl font-medium text-accent">{s.n}</span>
              <h2 className="font-display text-3xl font-medium leading-tight md:text-4xl">{s.t}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">{s.b}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3 border-t border-border pt-10">
          <Btn href="/campaigns" variant="accent" testId="button-how-start">Choose your timeline</Btn>
          <Btn href="/pricing" variant="ghost">See pricing</Btn>
        </div>
      </section>
    </Shell>
  );
}

const ROWS: [string, boolean | string, boolean | string][] = [
  ["Request any category and timeline", true, true],
  ["Dashboard with request status", true, true],
  ["Campaign history", true, true],
  ["Annual campaign allowance", false, "With an annual pack"],
  ["Preferential pricing on extra requests", false, true],
  ["Priority review queue", false, true],
  ["Exclusive packages", false, true],
  ["Centralized multi-request management", false, true],
];

export function Pricing() {
  usePageMeta("Pricing", "Individual requests, standard accounts, Campaigner membership and annual packs. Prices to be confirmed.");
  return (
    <Shell>
      <PageHero eyebrow="Pricing" title={<>Pay per campaign,<br />or plan the <span className="text-accent">year.</span></>} intro="Final prices are being confirmed. Below is how each option works, so you can choose the right model today." />
      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-8">
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Individual requests</p>
            <p className="font-display mt-4 text-3xl font-medium">Standard account</p>
            <p className="mt-3 text-muted-foreground">Free to register. Pay per campaign, priced by timeline and scope.</p>
            <ul className="mt-6 divide-y divide-border border-y border-border">
              {TIMELINES.map((t) => (
                <li key={t.slug} className="flex justify-between py-3 text-sm"><span>{t.label}</span><span className="font-mono text-muted-foreground">{STANDARD_REQUEST_PRICE}</span></li>
              ))}
            </ul>
            <Btn href="/register?type=standard" className="mt-7" testId="button-pricing-standard">Create standard account</Btn>
          </div>
          <div className="rounded-2xl bg-foreground p-8 text-background">
            <p className="font-mono text-[11px] uppercase tracking-widest text-background/50">Membership</p>
            <p className="font-display mt-4 text-3xl font-medium">Campaigner</p>
            <p className="mt-3 text-background/70">Preferential rates, priority, and access to annual packs with a set campaign allowance.</p>
            <p className="mt-6 border-y border-background/15 py-3 font-mono text-sm">Membership: {MEMBERSHIP_PRICE}</p>
            <MembershipButton className="mt-7" />
          </div>
        </div>

        <div className="mt-20 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="sr-only">Standard vs Campaigner benefits</caption>
            <thead><tr className="border-b-2 border-foreground"><th className="py-4 font-medium">Benefit</th><th className="py-4 font-medium">Standard</th><th className="py-4 font-medium">Campaigner</th></tr></thead>
            <tbody>
              {ROWS.map(([l, a, b]) => (
                <tr key={l} className="border-b border-border">
                  <td className="py-4">{l}</td>
                  {[a, b].map((v, i) => <td key={i} className="py-4">{v === true ? <Check className="size-4 text-accent" aria-label="Included" /> : v === false ? <Minus className="size-4 text-muted-foreground" aria-label="Not included" /> : <span className="text-muted-foreground">{v}</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-24">
          <Eyebrow>Annual packs</Eyebrow>
          <h2 className="font-display mb-10 mt-5 text-4xl font-medium md:text-5xl">A year of campaigns, in one pack.</h2>
          <PackGrid />
        </div>
      </section>
    </Shell>
  );
}

export function Membership() {
  usePageMeta("Become a Campaigner", "Campaigner membership: annual allowance, preferential pricing, priority requests and exclusive packages.");
  return (
    <Shell>
      <section className="bg-accent text-accent-foreground">
        <div className="mx-auto max-w-7xl px-5 pb-20 pt-16 md:px-8 md:pt-24">
          <p className="rise font-mono text-[11px] uppercase tracking-[0.2em] opacity-80">Campaigner membership</p>
          <h1 className="rise d1 font-display mt-6 max-w-5xl text-6xl font-medium leading-[0.9] md:text-[112px]">Become a Campaigner.</h1>
          <p className="rise d2 mt-7 max-w-xl text-lg opacity-90">For businesses that run campaigns all year. Priority, preferential pricing and an annual allowance you control.</p>
          <div className="rise d3 mt-9 flex flex-wrap items-center gap-4">
            <MembershipButton className="bg-foreground hover:bg-background hover:text-foreground" />
            <span className="font-mono text-xs opacity-80">Membership price: {MEMBERSHIP_PRICE}</span>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pt-20 md:px-8">
        <Eyebrow>What members get</Eyebrow>
        <div className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {MEMBERSHIP_BENEFITS.map((b, i) => (
            <div key={b.title} className="border-t border-border py-7">
              <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
              <p className="font-display mt-3 text-2xl font-medium">{b.title}</p>
              <p className="mt-2 text-muted-foreground">{b.body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pt-20 md:px-8">
        <Eyebrow>Annual packs</Eyebrow>
        <h2 className="font-display mb-3 mt-5 text-4xl font-medium md:text-5xl">Choose your allowance.</h2>
        <p className="mb-10 max-w-2xl text-muted-foreground">Packs are separate from membership: membership unlocks member benefits, packs add a 12-month campaign allowance. Counts are demo-configured; prices to be confirmed.</p>
        <PackGrid />
      </section>
    </Shell>
  );
}
