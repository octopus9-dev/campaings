import { Link } from "wouter";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CATEGORIES, TIMELINES, type Category } from "@/lib/config";
import { cn } from "@/lib/utils";

export function TimelineCards() {
  return (
    <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
      {TIMELINES.map((t, i) => (
        <Link
          key={t.slug}
          href={`/campaigns/${t.slug}`}
          data-testid={`card-timeline-${t.slug}`}
          className={cn(
            "rise group relative flex min-h-[300px] flex-col justify-between bg-card p-7 transition-colors duration-500 hover:bg-foreground hover:text-background md:min-h-[360px]",
            `d${i + 1}`,
          )}
        >
          <div className="flex items-start justify-between">
            <span className="font-mono text-xs text-muted-foreground group-hover:text-background/60">{t.index}</span>
            <span
              className={cn(
                "rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest",
                t.slug === "1-day" ? "border-accent bg-accent text-accent-foreground" : "border-current/20",
              )}
            >
              {t.tag}
            </span>
          </div>
          <div>
            <p className="font-display text-4xl font-medium leading-none md:text-[44px]">{t.label}</p>
            <p className="mt-4 text-sm text-muted-foreground group-hover:text-background/70">{t.scope}</p>
            <span className="mt-7 inline-flex items-center gap-2 text-sm font-medium">
              Choose timeline
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-accent" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function CategoryGrid({
  selected,
  onSelect,
  hrefFor,
}: {
  selected?: string;
  onSelect?: (c: Category) => void;
  hrefFor?: (c: Category) => string;
}) {
  return (
    <ul className="grid border-t border-border sm:grid-cols-2">
      {CATEGORIES.map((c, i) => {
        const inner = (
          <>
            <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1">
              <span className="font-display block text-2xl font-medium leading-tight">{c.name}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{c.blurb} <span className="opacity-70">{c.examples}.</span></span>
            </span>
            <ArrowUpRight
              className={cn(
                "mt-1 size-5 shrink-0 transition-all duration-300 group-hover:rotate-45 group-hover:text-accent",
                selected === c.id && "rotate-45 text-accent",
              )}
            />
          </>
        );
        const cls = cn(
          "group flex w-full items-start gap-5 border-b border-border py-6 text-left transition-colors sm:px-4",
          i % 2 === 0 && "sm:border-r",
          selected === c.id ? "bg-accent/8 shadow-[inset_3px_0_0_hsl(var(--accent))]" : "hover:bg-card",
        );
        return (
          <li key={c.id}>
            {hrefFor ? (
              <Link href={hrefFor(c)} className={cls} data-testid={`card-category-${c.id}`}>{inner}</Link>
            ) : (
              <button type="button" onClick={() => onSelect?.(c)} className={cls} aria-pressed={selected === c.id} data-testid={`button-category-${c.id}`}>
                {inner}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export const STEPS = [
  { n: "01", t: "Choose your timeline", b: "Within 1 day, 2 days, 3 days or 5+ days. Your schedule sets the pace, not ours." },
  { n: "02", t: "Choose your campaign type", b: "Social, branding, advertising, launches, promotions, events, content or something custom." },
  { n: "03", t: "Submit your requirements", b: "Share your objective, brand, deliverables and preferred date in one structured brief." },
  { n: "04", t: "Our team reviews your request", b: "A creative lead reviews scope and timing, then confirms the plan and team with you." },
  { n: "05", t: "Your campaign moves into production", b: "Strategists, designers and writers build it. Track every status from your dashboard." },
];
