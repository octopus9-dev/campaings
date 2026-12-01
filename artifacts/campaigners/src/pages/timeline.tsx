import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
import { Btn, Eyebrow, Shell, usePageMeta } from "@/components/site";
import { CategoryGrid } from "@/components/blocks";
import { getCategory, TIMELINES, type TimelineSlug } from "@/lib/config";
import { requestHref, saveDraft, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function TimelinePage({ slug }: { slug: TimelineSlug }) {
  const t = TIMELINES.find((x) => x.slug === slug)!;
  usePageMeta(`Campaigns ${t.label}`, `${t.tag} campaigns delivered ${t.label.toLowerCase()}. ${t.description}`);
  const { user } = useStore();
  const [cat, setCat] = useState<string>();
  const [, nav] = useLocation();
  const target = requestHref(slug, cat);
  const go = (path: string) => { saveDraft({ timeline: slug, category: cat }); nav(path); };

  return (
    <Shell>
      <section className="mx-auto max-w-7xl px-5 pt-12 md:px-8">
        <Link href="/campaigns" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All timelines</Link>
        <div className="mt-10 grid gap-10 lg:grid-cols-[auto_1fr] lg:gap-16">
          <div className="rise font-display text-[140px] font-medium leading-[0.8] text-accent md:text-[220px]">{t.index}</div>
          <div className="lg:pt-4">
            <Eyebrow className="rise d1">{t.tag} · {t.short}</Eyebrow>
            <h1 className="rise d2 font-display mt-5 text-5xl font-medium leading-[0.95] md:text-7xl">{t.label}</h1>
            <p className="rise d3 font-display mt-4 text-2xl text-muted-foreground md:text-3xl">{t.headline}</p>
            <p className="rise d3 mt-6 max-w-2xl text-lg leading-relaxed">{t.description}</p>
          </div>
        </div>
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
          <div className="bg-card p-6"><p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Turnaround</p><p className="font-display mt-2 text-2xl">{t.short}</p></div>
          <div className="bg-card p-6"><p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Typical scope</p><p className="mt-2">{t.scope}</p></div>
          <div className="bg-card p-6"><p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Best for</p>
            <ul className="mt-2 space-y-1">{t.bestFor.map((b) => <li key={b} className="flex items-center gap-2 text-sm"><Check className="size-3.5 text-accent" />{b}</li>)}</ul></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 md:px-8">
        <Eyebrow>Step two</Eyebrow>
        <h2 className="font-display mb-8 mt-5 text-4xl font-medium md:text-5xl">Choose a category</h2>
        <CategoryGrid selected={cat} onSelect={(c) => setCat(c.id)} />
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-14 md:px-8">
        <div className="flex flex-col gap-6 rounded-2xl bg-foreground p-7 text-background md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-background/50">Ready to brief</p>
            <p className="font-display mt-2 text-3xl font-medium">{t.label}{cat ? ` · ${getCategory(cat)?.name}` : ""}</p>
            {!user && (
              <p className="mt-3 flex items-center gap-2 text-sm text-background/70"><Lock className="size-3.5" /> You’ll need a demo account to submit. Your selection is kept while you sign in.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {user ? (
              <Btn variant="accent" onClick={() => go(target)} testId="button-request-campaign">Request this campaign <ArrowRight className="size-4" /></Btn>
            ) : (
              <>
                <Btn variant="accent" onClick={() => go(`/register?next=${encodeURIComponent(target)}`)} testId="button-register-to-request">Create account</Btn>
                <Btn variant="light" onClick={() => go(`/login?next=${encodeURIComponent(target)}`)} testId="button-signin-to-request">Sign in</Btn>
              </>
            )}
          </div>
        </div>
        <div className="mt-10 flex flex-wrap gap-2">
          {TIMELINES.filter((x) => x.slug !== slug).map((x) => (
            <Link key={x.slug} href={`/campaigns/${x.slug}`} className={cn("rounded-full border border-border px-4 py-2 text-sm hover:border-foreground")}>{x.index} {x.label}</Link>
          ))}
        </div>
      </section>
    </Shell>
  );
}
