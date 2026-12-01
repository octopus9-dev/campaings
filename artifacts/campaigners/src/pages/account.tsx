import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, FileText, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Btn, Eyebrow, Shell, StatusPill, initials, usePageMeta } from "@/components/site";
import { Field, SelectInput, TextInput } from "@/components/fields";
import { MembershipButton, PackCard } from "@/components/purchase";
import { useToast } from "@/hooks/use-toast";
import { getCategory, getTimeline, PACKS, STATUSES, type RequestStatus } from "@/lib/config";
import { activePacks, remainingAllowance, totalAllowance, useStore, type CampaignRequest } from "@/lib/store";
import { cn } from "@/lib/utils";

const d = (s: string) => format(new Date(s), "d MMM yyyy");

function daysAgo(n: number) { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString(); }
function sample(id: string, name: string, brand: string, category: string, timeline: CampaignRequest["timeline"], status: RequestStatus, ago: number): CampaignRequest {
  const idx = STATUSES.indexOf(status);
  return {
    id, campaignName: name, brand, category, timeline, status, objective: "Example objective for illustration.",
    description: "This is a sample request shown so you can see how statuses progress. It is not your data.",
    preferredDate: daysAgo(ago - 6).slice(0, 10), notes: "", contactEmail: "example@campaigners.example", createdAt: daysAgo(ago), usedAllowance: false,
    history: STATUSES.slice(0, idx + 1).map((s, i) => ({ status: s, at: daysAgo(ago - i), note: "Sample status update." })),
  };
}
const EXAMPLES = [
  sample("EX-01", "Spring menu teaser", "Halden Roasters", "social", "1-day", "Submitted", 0),
  sample("EX-02", "Studio rebrand rollout", "Ostra Ceramics", "branding", "5-plus-days", "Under Review", 2),
  sample("EX-03", "Weekend flash sale", "Kova Running", "promotional", "2-days", "In Progress", 4),
  sample("EX-04", "Design week invitations", "Atelier Mori", "event", "3-days", "Completed", 12),
];

function RequestRow({ r, onOpen, example }: { r: CampaignRequest; onOpen: () => void; example?: boolean }) {
  return (
    <li>
      <button onClick={onOpen} data-testid={`row-request-${r.id}`} className={cn("group grid w-full grid-cols-[1fr_auto] items-center gap-4 border-b border-border px-1 py-5 text-left transition-colors hover:bg-card md:grid-cols-[1.6fr_1fr_1fr_auto]", example && "opacity-75")}>
        <span>
          <span className="flex items-center gap-2">
            <span className="font-display text-xl font-medium">{r.campaignName}</span>
            {example && <span className="rounded border border-dashed border-muted-foreground/50 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">Example</span>}
          </span>
          <span className="mt-0.5 block text-sm text-muted-foreground">{r.brand} · {r.id}</span>
        </span>
        <span className="hidden text-sm md:block">{getCategory(r.category)?.name}</span>
        <span className="hidden text-sm text-muted-foreground md:block">{getTimeline(r.timeline)?.label} · {d(r.createdAt)}</span>
        <StatusPill status={r.status} />
      </button>
    </li>
  );
}

function RequestDialog({ r, onClose, example }: { r: CampaignRequest | null; onClose: () => void; example?: boolean }) {
  return (
    <Dialog open={!!r} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        {r && (
          <>
            <DialogHeader>
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{r.id}{example ? " · Example data" : ""}</p>
              <DialogTitle className="font-display text-3xl font-medium">{r.campaignName}</DialogTitle>
              <DialogDescription>{r.brand}</DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap gap-2"><StatusPill status={r.status} />{r.usedAllowance && <span className="rounded-full bg-secondary px-2.5 py-1 font-mono text-[10.5px] uppercase">Allowance used</span>}</div>
            <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              {[["Category", getCategory(r.category)?.name], ["Timeline", getTimeline(r.timeline)?.label], ["Preferred date", d(r.preferredDate)], ["Submitted", d(r.createdAt)], ["Contact", r.contactEmail], ["Objective", r.objective]].map(([k, v]) => (
                <div key={k}><dt className="font-mono text-[10.5px] uppercase tracking-widest text-muted-foreground">{k}</dt><dd className="mt-1">{v}</dd></div>
              ))}
            </dl>
            <div><p className="font-mono text-[10.5px] uppercase tracking-widest text-muted-foreground">Requirements</p><p className="mt-1 whitespace-pre-wrap text-sm">{r.description}</p></div>
            {r.notes && <div><p className="font-mono text-[10.5px] uppercase tracking-widest text-muted-foreground">Notes</p><p className="mt-1 whitespace-pre-wrap text-sm">{r.notes}</p></div>}
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-widest text-muted-foreground">History</p>
              <ol className="mt-3 space-y-3 border-l border-border pl-4">
                {r.history.map((h, i) => (
                  <li key={i} className="relative text-sm"><span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-accent" /><strong>{h.status}</strong> · <span className="text-muted-foreground">{d(h.at)}</span><br /><span className="text-muted-foreground">{h.note}</span></li>
                ))}
              </ol>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SignedOut({ what }: { what: string }) {
  return (
    <Shell>
      <section className="mx-auto max-w-2xl px-5 py-28 text-center">
        <h1 className="font-display text-5xl font-medium">Sign in to see your {what}.</h1>
        <p className="mt-4 text-muted-foreground">Demo accounts live in this browser. No password needed to look around.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Btn href={`/login?next=/${what === "profile" ? "profile" : "dashboard"}`} testId="button-signedout-login">Sign in</Btn>
          <Btn href="/register" variant="ghost">Get started</Btn>
        </div>
      </section>
    </Shell>
  );
}

export function Dashboard() {
  usePageMeta("Dashboard", "Your campaign requests, allowance and packs.");
  const { user } = useStore();
  const search = new URLSearchParams(useSearch());
  const [open, setOpen] = useState<{ r: CampaignRequest; ex: boolean } | null>(null);
  const [filter, setFilter] = useState<string>("All");
  useEffect(() => {
    const id = search.get("request");
    const r = user?.requests.find((x) => x.id === id);
    if (r) setOpen({ r, ex: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!user) return <SignedOut what="dashboard" />;

  const member = user.membershipActive;
  const remaining = remainingAllowance(user);
  const total = totalAllowance(user);
  const mine = user.requests.filter((r) => filter === "All" || r.status === filter);

  return (
    <Shell>
      <section className="mx-auto max-w-7xl px-5 pt-14 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>{member ? "Campaigner account" : "Standard account"}</Eyebrow>
            <h1 className="font-display mt-4 text-5xl font-medium md:text-6xl" data-testid="text-welcome">Hello, {user.name.split(" ")[0]}.</h1>
          </div>
          <Btn href="/campaigns/request" variant="accent" testId="button-new-request"><Plus className="size-4" /> New request</Btn>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Account type" value={member ? "Campaigner" : "Standard"} sub={member && user.membershipSince ? `Demo member since ${d(user.membershipSince)}` : "Upgrade anytime"} />
          <Stat label="Your requests" value={String(user.requests.length)} sub={`${user.requests.filter((r) => r.status !== "Completed").length} open`} />
          <Stat label="Remaining allowance" value={total ? `${remaining}/${total}` : "0"} sub={activePacks(user).length ? `${activePacks(user).length} active pack(s)` : "No annual pack"} accent />
          <Stat label="Pack validity" value={activePacks(user)[0] ? d(activePacks(user)[0].expiresAt) : "—"} sub="12 months from purchase" />
        </div>
        {!member && (
          <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-accent/40 bg-accent/5 p-6 md:flex-row md:items-center md:justify-between">
            <p><strong>Become a Campaigner</strong> <span className="text-muted-foreground">for priority, preferential pricing and annual allowance.</span></p>
            <MembershipButton />
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-16 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-3xl font-medium">Your campaign history</h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
            {["All", ...STATUSES].map((s) => (
              <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s} data-testid={`button-filter-${s}`} className={cn("rounded-full px-3 py-1.5 text-xs", filter === s ? "bg-foreground text-background" : "bg-secondary hover:bg-secondary/70")}>{s}</button>
            ))}
          </div>
        </div>
        {mine.length ? (
          <ul className="mt-6 border-t border-border">{mine.map((r) => <RequestRow key={r.id} r={r} onOpen={() => setOpen({ r, ex: false })} />)}</ul>
        ) : (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-border px-6 py-14 text-center">
            <FileText className="size-8 text-muted-foreground" />
            <p className="font-display mt-4 text-2xl font-medium">{user.requests.length ? `No ${filter.toLowerCase()} requests` : "No requests yet"}</p>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">Pick a timeline and category, send a brief, and it will appear here with status Submitted.</p>
            <Btn href="/campaigns" variant="ghost" className="mt-6">Choose a timeline <ArrowRight className="size-4" /></Btn>
          </div>
        )}

        <div className="mt-14">
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Example requests · sample data showing each status, not yours</p>
          <ul className="mt-3 border-t border-dashed border-border">{EXAMPLES.map((r) => <RequestRow key={r.id} r={r} example onOpen={() => setOpen({ r, ex: true })} />)}</ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-16 md:px-8">
        <h2 className="font-display text-3xl font-medium">Annual packs</h2>
        {user.packs.length > 0 && (
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {user.packs.map((k) => {
              const cfg = PACKS.find((p) => p.id === k.packId);
              return (
                <li key={k.id} className="rounded-xl border border-border bg-card p-5" data-testid={`card-owned-pack-${k.id}`}>
                  <div className="flex justify-between"><span className="font-display text-xl font-medium">{cfg?.name} pack</span><span className="font-mono text-xs text-muted-foreground">Demo · no charge</span></div>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full origin-left bg-accent transition-transform" style={{ transform: `scaleX(${(k.total - k.used) / k.total})` }} /></div>
                  <p className="mt-2 text-sm text-muted-foreground">{k.total - k.used} of {k.total} remaining · valid until {d(k.expiresAt)}</p>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-6 grid gap-5 lg:grid-cols-3">{PACKS.map((p) => <PackCard key={p.id} pack={p} />)}</div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-16 md:px-8">
        <div className="flex flex-col gap-4 rounded-2xl bg-secondary/60 p-7 md:flex-row md:items-center md:justify-between">
          <div><h2 className="font-display text-2xl font-medium">Account settings</h2><p className="text-sm text-muted-foreground">{user.email} · {user.company || "No company set"}</p></div>
          <Btn href="/profile" variant="ghost" testId="button-edit-profile">Edit profile</Btn>
        </div>
      </section>
      <RequestDialog r={open?.r ?? null} example={open?.ex} onClose={() => setOpen(null)} />
    </Shell>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <div className={cn("p-6", accent ? "bg-foreground text-background" : "bg-card")}>
      <p className={cn("font-mono text-[10.5px] uppercase tracking-widest", accent ? "text-background/50" : "text-muted-foreground")}>{label}</p>
      <p className={cn("font-display mt-3 text-4xl font-medium", accent && "text-accent")} data-testid={`text-stat-${label.toLowerCase().replace(/\s/g, "-")}`}>{value}</p>
      <p className={cn("mt-1 text-xs", accent ? "text-background/60" : "text-muted-foreground")}>{sub}</p>
    </div>
  );
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  company: z.string().trim().max(80),
  phone: z.string().trim().max(30).regex(/^[+\d\s()-]*$/, "Digits, spaces, + ( ) - only"),
  country: z.string().trim().max(60),
  accountType: z.enum(["standard", "campaigner"]),
});

export function Profile() {
  usePageMeta("Profile", "Edit your Campaigners demo profile.");
  const { user, updateProfile, logout, deleteAll, cancelMembership } = useStore();
  const { toast } = useToast();
  const [, nav] = useLocation();
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: user ? { name: user.name, company: user.company, phone: user.phone, country: user.country, accountType: user.accountType } : undefined,
  });
  if (!user) return <SignedOut what="profile" />;

  return (
    <Shell>
      <section className="mx-auto max-w-4xl px-5 pt-14 md:px-8">
        <div className="flex items-center gap-5">
          <span className="font-display grid size-20 place-items-center rounded-full bg-accent text-2xl font-medium text-accent-foreground">{initials(user.name)}</span>
          <div><Eyebrow>Profile</Eyebrow><h1 className="font-display mt-2 text-4xl font-medium md:text-5xl">{user.name}</h1><p className="text-sm text-muted-foreground" data-testid="text-email">{user.email}</p></div>
        </div>
        <form noValidate className="mt-12 space-y-6" onSubmit={handleSubmit((v) => { updateProfile(v); reset(v); toast({ title: "Profile saved", description: "Stored in this browser." }); })}>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="name" label="Full name" required error={errors.name?.message}><TextInput id="name" data-testid="input-name" aria-invalid={!!errors.name} {...register("name")} /></Field>
            <Field id="email-ro" label="Email" hint="Identifies your demo profile"><TextInput id="email-ro" value={user.email} readOnly disabled className="opacity-60" /></Field>
            <Field id="company" label="Company / brand" error={errors.company?.message}><TextInput id="company" data-testid="input-company" {...register("company")} /></Field>
            <Field id="phone" label="Phone" error={errors.phone?.message}><TextInput id="phone" type="tel" data-testid="input-phone" aria-invalid={!!errors.phone} {...register("phone")} /></Field>
            <Field id="country" label="Country"><TextInput id="country" data-testid="input-country" {...register("country")} /></Field>
            <Field id="accountType" label="Account type" hint="Demo toggle, no payment"><SelectInput id="accountType" data-testid="select-account-type" {...register("accountType")}><option value="standard">Standard</option><option value="campaigner">Campaigner (demo membership)</option></SelectInput></Field>
          </div>
          <div className="flex flex-wrap gap-3">
            <Btn type="submit" disabled={!isDirty} testId="button-save-profile">Save changes</Btn>
            <Btn variant="ghost" onClick={() => reset()} disabled={!isDirty}>Discard</Btn>
          </div>
        </form>

        <div className="mt-16 divide-y divide-border border-y border-border">
          <div className="flex flex-wrap items-center justify-between gap-4 py-6">
            <div><p className="font-medium">Membership</p><p className="text-sm text-muted-foreground">{user.membershipActive ? "Demo Campaigner membership active." : "Standard account."} Packs owned: {user.packs.length}.</p></div>
            {user.membershipActive ? <Btn variant="ghost" onClick={() => { cancelMembership(); toast({ title: "Switched to Standard" }); }} testId="button-cancel-membership">End demo membership</Btn> : <MembershipButton />}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 py-6">
            <div><p className="font-medium">Log out</p><p className="text-sm text-muted-foreground">Your demo data stays on this device.</p></div>
            <Btn variant="ghost" onClick={() => { logout(); nav("/"); }} testId="button-profile-logout">Log out</Btn>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 py-6">
            <div><p className="font-medium">Delete demo profile</p><p className="text-sm text-muted-foreground">Removes this profile, requests and packs from this browser.</p></div>
            <AlertDialog>
              <AlertDialogTrigger asChild><button className="rounded-full border border-destructive/40 px-6 py-3.5 text-sm text-destructive hover:bg-destructive hover:text-destructive-foreground" data-testid="button-delete-profile">Delete</button></AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl">
                <AlertDialogHeader><AlertDialogTitle>Delete this demo profile?</AlertDialogTitle><AlertDialogDescription>All requests and packs for {user.email} will be removed from this browser.</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel><AlertDialogAction className="rounded-full bg-destructive" onClick={() => { deleteAll(); nav("/"); }}>Delete profile</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        <p className="mt-6 text-sm"><Link href="/dashboard" className="underline decoration-accent underline-offset-4">Back to dashboard</Link></p>
      </section>
    </Shell>
  );
}
