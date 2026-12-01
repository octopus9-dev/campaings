import { useState } from "react";
import { useLocation } from "wouter";
import { Check } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { MEMBERSHIP_PRICE, PACKS, type PackConfig } from "@/lib/config";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Btn } from "./site";

export function PackCard({ pack }: { pack: PackConfig }) {
  const { user, purchasePack } = useStore();
  const [open, setOpen] = useState(false);
  const [, nav] = useLocation();
  const { toast } = useToast();
  const dark = pack.featured;
  return (
    <div className={cn("flex flex-col rounded-2xl border p-7", dark ? "border-foreground bg-foreground text-background" : "border-border bg-card")} data-testid={`card-pack-${pack.id}`}>
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-widest opacity-60">Annual pack</p>
        {dark && <span className="rounded-full bg-accent px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-accent-foreground">Most chosen</span>}
      </div>
      <p className="font-display mt-4 text-4xl font-medium">{pack.name}</p>
      <p className={cn("mt-2 text-sm", dark ? "text-background/70" : "text-muted-foreground")}>{pack.summary}</p>
      <div className="mt-7 flex items-baseline gap-2">
        <span className="font-display text-6xl font-medium leading-none">{pack.campaigns}</span>
        <span className="text-sm opacity-70">campaigns / {pack.validityMonths} months</span>
      </div>
      <p className="mt-3 font-mono text-xs" data-testid={`text-price-${pack.id}`}>Price: {pack.price}</p>
      <ul className="mt-7 flex-1 space-y-2.5 text-sm">
        {pack.benefits.map((b) => <li key={b} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-accent" />{b}</li>)}
      </ul>
      <Btn className="mt-8 w-full" variant={dark ? "accent" : "dark"} testId={`button-buy-${pack.id}`}
        onClick={() => (user ? setOpen(true) : nav(`/register?type=campaigner&next=${encodeURIComponent("/membership")}`))}>
        {user ? `Add ${pack.name} pack (demo)` : "Create account to add"}
      </Btn>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">Add {pack.name} pack to your demo account?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <span className="block">This is a demonstration. <strong>No payment is taken and nothing is charged.</strong> Pricing is still to be confirmed.</span>
              <span className="block">We’ll record {pack.campaigns} campaigns of allowance, valid for {pack.validityMonths} months, in this browser only.</span>
              {!user?.membershipActive && <span className="block">Packs are separate from membership. Allowance is used on requests once Campaigner membership is active.</span>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction className="rounded-full bg-accent text-accent-foreground hover:bg-foreground" data-testid={`button-confirm-${pack.id}`}
              onClick={() => { purchasePack(pack.id); toast({ title: `${pack.name} pack recorded`, description: `${pack.campaigns} campaigns added to your demo allowance. No charge.` }); }}>
              Confirm demo pack
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function PackGrid() {
  return <div className="grid gap-5 lg:grid-cols-3">{PACKS.map((p) => <PackCard key={p.id} pack={p} />)}</div>;
}

export function MembershipButton({ className }: { className?: string }) {
  const { user, activateMembership } = useStore();
  const [open, setOpen] = useState(false);
  const [, nav] = useLocation();
  const { toast } = useToast();
  if (user?.membershipActive)
    return <Btn href="/dashboard" variant="ghost" className={className} testId="button-membership-active">Membership active · Go to dashboard</Btn>;
  return (
    <>
      <Btn variant="accent" className={className} testId="button-activate-membership"
        onClick={() => (user ? setOpen(true) : nav(`/register?type=campaigner&next=${encodeURIComponent("/membership")}`))}>
        {user ? "Enable demo membership" : "Become a Campaigner"}
      </Btn>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">Enable demo Campaigner membership?</AlertDialogTitle>
            <AlertDialogDescription>
              This switches your demo account to Campaigner. It is not a paid purchase and nothing is charged. Membership price: {MEMBERSHIP_PRICE}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction className="rounded-full bg-accent text-accent-foreground hover:bg-foreground" data-testid="button-confirm-membership"
              onClick={() => { activateMembership(); toast({ title: "Demo membership enabled", description: "You’re now a Campaigner in this browser." }); }}>
              Enable membership
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
