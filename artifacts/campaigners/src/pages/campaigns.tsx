import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { ArrowRight } from "lucide-react";
import { Btn, Eyebrow, PageHero, Shell, usePageMeta } from "@/components/site";
import { CategoryGrid, TimelineCards } from "@/components/blocks";
import { getCategory, TIMELINES } from "@/lib/config";
import { requestHref, saveDraft } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function Campaigns() {
  usePageMeta("Explore campaigns", "Explore every campaign category and timeline available on Campaigners.");
  const search = new URLSearchParams(useSearch());
  const [cat, setCat] = useState<string | undefined>(search.get("category") ?? undefined);
  const [tl, setTl] = useState<string>("3-days");
  const [, nav] = useLocation();
  const category = getCategory(cat);

  return (
    <Shell>
      <PageHero eyebrow="Explore campaigns" title={<>Pick a pace.<br />Pick a <span className="text-accent">category.</span></>} intro="Every campaign starts with two decisions. Make them here, or jump straight into a timeline for the detail." />
      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <TimelineCards />
      </section>
      <section className="mx-auto max-w-7xl px-5 pt-24 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
          <div>
            <Eyebrow>Categories</Eyebrow>
            <h2 className="font-display mb-8 mt-5 text-4xl font-medium md:text-5xl">What are we making?</h2>
            <CategoryGrid selected={cat} onSelect={(c) => setCat(c.id)} />
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-border bg-card p-6">
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Your selection</p>
              <p className="font-display mt-3 text-2xl font-medium" data-testid="text-selected-category">{category?.name ?? "No category yet"}</p>
              <p className="mt-6 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Timeline</p>
              <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Timeline">
                {TIMELINES.map((t) => (
                  <button key={t.slug} role="radio" aria-checked={tl === t.slug} onClick={() => setTl(t.slug)} data-testid={`button-tl-${t.slug}`}
                    className={cn("rounded-lg border px-3 py-2.5 text-left text-sm transition-colors", tl === t.slug ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/50")}>
                    {t.label}
                  </button>
                ))}
              </div>
              <Btn className="mt-6 w-full" variant="accent" testId="button-start-request" onClick={() => { saveDraft({ category: cat, timeline: tl }); nav(requestHref(tl, cat)); }}>
                Start request <ArrowRight className="size-4" />
              </Btn>
            </div>
          </aside>
        </div>
      </section>
    </Shell>
  );
}
