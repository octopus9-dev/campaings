import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | Campaigners`;
    let m = document.querySelector('meta[name="description"]');
    if (!m) {
      m = document.createElement("meta");
      m.setAttribute("name", "description");
      document.head.appendChild(m);
    }
    m.setAttribute("content", description);
    window.scrollTo(0, 0);
  }, [title, description]);
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" data-testid="link-logo" className="group inline-flex items-center gap-2.5" aria-label="Campaigners home">
      <span className="relative grid size-7 place-items-center rounded-full bg-accent">
        <span className="size-2.5 rounded-full bg-background transition-transform duration-500 group-hover:scale-150" />
      </span>
      <span className={cn("font-display text-[17px] font-semibold tracking-[0.18em]", light ? "text-background" : "text-foreground")}>
        CAMPAIGNERS
      </span>
    </Link>
  );
}

const NAV = [
  { href: "/campaigns", label: "Explore Campaigns" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/membership", label: "Become a Campaigner" },
];

export function DemoBar() {
  return (
    <div className="bg-foreground text-background/80 text-[11px] font-mono tracking-wide">
      <div className="mx-auto max-w-7xl px-5 py-1.5 text-center">
        DEMO PROTOTYPE · Data is stored only in this browser · No real accounts, payments or authentication
      </div>
    </div>
  );
}

export function Nav() {
  const [loc] = useLocation();
  const [open, setOpen] = useState(false);
  const { user, logout } = useStore();
  useEffect(() => setOpen(false), [loc]);
  const active = (h: string) => loc === h || loc.startsWith(h + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              data-testid={`link-nav-${n.href.slice(1)}`}
              className={cn(
                "relative rounded-full px-3.5 py-2 text-sm transition-colors hover:text-foreground",
                active(n.href) ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {n.label}
              {active(n.href) && <span className="absolute inset-x-3.5 -bottom-[13px] h-0.5 bg-accent" />}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link href="/dashboard" data-testid="link-dashboard" className="rounded-full px-3.5 py-2 text-sm text-muted-foreground hover:text-foreground">
                Dashboard
              </Link>
              <Link href="/profile" data-testid="link-profile" className="grid size-9 place-items-center rounded-full bg-secondary text-xs font-semibold" aria-label="Profile">
                {initials(user.name)}
              </Link>
              <button onClick={logout} data-testid="button-logout" className="rounded-full px-3.5 py-2 text-sm text-muted-foreground hover:text-foreground">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" data-testid="link-signin" className="rounded-full px-3.5 py-2 text-sm text-muted-foreground hover:text-foreground">
                Sign In
              </Link>
              <Link href="/register" data-testid="link-get-started" className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent">
                Get Started <ArrowUpRight className="size-3.5" />
              </Link>
            </>
          )}
        </div>
        <button
          className="grid size-10 place-items-center rounded-full border border-border lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          data-testid="button-mobile-menu"
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>
      {open && (
        <div id="mobile-nav" className="border-t border-border bg-background lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-5 py-4" aria-label="Mobile">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="font-display border-b border-border/60 py-3.5 text-2xl font-medium">
                {n.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/dashboard" className="font-display border-b border-border/60 py-3.5 text-2xl font-medium">Dashboard</Link>
                <Link href="/profile" className="font-display border-b border-border/60 py-3.5 text-2xl font-medium">Profile</Link>
                <button onClick={logout} className="mt-5 rounded-full border border-border py-3 text-sm">Log out</button>
              </>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link href="/login" className="rounded-full border border-border py-3 text-center text-sm">Sign In</Link>
                <Link href="/register" className="rounded-full bg-foreground py-3 text-center text-sm text-background">Get Started</Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("") || "C";
}

export function Footer() {
  return (
    <footer className="mt-24 bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-20 md:px-8">
        <p className="font-display max-w-4xl text-5xl font-medium leading-[0.95] md:text-8xl">
          Your campaign.<br />
          <span className="text-accent">Your timeline.</span>
        </p>
        <div className="mt-16 grid gap-10 border-t border-background/15 pt-10 md:grid-cols-4">
          <div><Logo light /><p className="mt-4 max-w-xs text-sm text-background/60">On-demand creative campaigns for businesses that move on their own schedule.</p></div>
          <FootCol title="Campaigns" links={[["/campaigns", "Explore"], ["/campaigns/1-day", "Within 1 Day"], ["/campaigns/3-days", "Within 3 Days"], ["/campaigns/5-plus-days", "5+ Days"]]} />
          <FootCol title="Company" links={[["/how-it-works", "How It Works"], ["/pricing", "Pricing"], ["/membership", "Become a Campaigner"]]} />
          <FootCol title="Account" links={[["/login", "Sign In"], ["/register", "Get Started"], ["/dashboard", "Dashboard"]]} />
        </div>
        <p className="mt-14 font-mono text-[11px] text-background/45">Demo prototype. No real services, payments or authentication. Prices to be confirmed.</p>
      </div>
    </footer>
  );
}

function FootCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-widest text-background/45">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map(([h, l]) => (
          <li key={h}><Link href={h} className="text-sm text-background/80 hover:text-accent">{l}</Link></li>
        ))}
      </ul>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="grain flex min-h-[100dvh] flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-foreground focus:px-4 focus:py-2 focus:text-background">Skip to content</a>
      <DemoBar />
      <Nav />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground", className)}>
      <span className="h-px w-6 bg-accent" />
      {children}
    </p>
  );
}

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-14 pt-16 md:px-8 md:pt-24">
      <Eyebrow className="rise">{eyebrow}</Eyebrow>
      <h1 className="rise d1 font-display mt-6 max-w-5xl text-5xl font-medium leading-[0.95] md:text-7xl lg:text-[88px]">{title}</h1>
      {intro && <p className="rise d2 mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">{intro}</p>}
      {children && <div className="rise d3 mt-9">{children}</div>}
    </section>
  );
}

export function Btn({
  href,
  onClick,
  children,
  variant = "dark",
  className,
  type = "button",
  testId,
  disabled,
}: {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: "dark" | "accent" | "ghost" | "light";
  className?: string;
  type?: "button" | "submit";
  testId?: string;
  disabled?: boolean;
}) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none",
    variant === "dark" && "bg-foreground text-background hover:bg-accent",
    variant === "accent" && "bg-accent text-accent-foreground hover:bg-foreground",
    variant === "ghost" && "border border-foreground/20 hover:border-foreground hover:bg-foreground hover:text-background",
    variant === "light" && "bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
    className,
  );
  if (href) return <Link href={href} className={cls} data-testid={testId}>{children}</Link>;
  return <button type={type} onClick={onClick} className={cls} data-testid={testId} disabled={disabled}>{children}</button>;
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    Submitted: "bg-secondary text-foreground",
    "Under Review": "bg-[hsl(38_80%_88%)] text-[hsl(30_60%_28%)]",
    "In Progress": "bg-[hsl(9_86%_92%)] text-[hsl(9_70%_38%)]",
    Completed: "bg-foreground text-background",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-wider", map[status])} data-testid="status-request">
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
