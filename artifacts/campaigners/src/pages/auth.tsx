import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, Check, Info } from "lucide-react";
import { Btn, DemoBar, Logo, usePageMeta } from "@/components/site";
import { Field, TextInput } from "@/components/fields";
import { useStore, type AccountType } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

function useNext() {
  const n = new URLSearchParams(useSearch()).get("next");
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
}

function AuthShell({ children, side }: { children: ReactNode; side: ReactNode }) {
  return (
    <div className="grain flex min-h-[100dvh] flex-col">
      <DemoBar />
      <div className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-12 text-background lg:flex">
          <Logo light />
          <div className="pointer-events-none absolute -bottom-40 -right-40 size-[520px] rounded-full bg-accent" />
          <div className="relative">{side}</div>
        </aside>
        <main id="main" className="flex flex-col px-5 py-8 md:px-12">
          <div className="lg:hidden"><Logo /></div>
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">{children}</div>
        </main>
      </div>
    </div>
  );
}

function DemoNotice() {
  return (
    <p className="mt-6 flex gap-2.5 rounded-lg border border-border bg-secondary/60 p-3.5 text-xs leading-relaxed text-muted-foreground" role="note">
      <Info className="mt-0.5 size-3.5 shrink-0" />
      Demo only. This is not secure authentication. Passwords are validated then discarded, never stored. Profiles live in this browser’s local storage.
    </p>
  );
}

const loginSchema = z.object({ email: z.string().trim().email("Enter a valid email address") });

export function Login() {
  usePageMeta("Sign in", "Sign in to your Campaigners demo account.");
  const { login, enterDemo, knownEmails } = useStore();
  const [, nav] = useLocation();
  const next = useNext();
  const { toast } = useToast();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema), defaultValues: { email: "" } });

  return (
    <AuthShell side={<p className="font-display text-6xl font-medium leading-[0.95]">Welcome back.<br />The brief is waiting.</p>}>
      <h1 className="font-display text-5xl font-medium">Sign in</h1>
      <p className="mt-3 text-muted-foreground">Demo sign-in uses your email only. There is no password check.</p>
      <form className="mt-9 space-y-5" noValidate onSubmit={handleSubmit((v) => { const r = login(v.email); if (r.created) toast({ title: "Demo profile created", description: "New email, so we set up a Standard demo profile." }); nav(next); })}>
        <Field id="email" label="Email" required error={errors.email?.message}>
          <TextInput id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} data-testid="input-email" {...register("email")} />
        </Field>
        {knownEmails.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-muted-foreground">Profiles on this device:</span>
            {knownEmails.slice(0, 4).map((e) => <button type="button" key={e} onClick={() => setValue("email", e)} className="rounded-full bg-secondary px-2.5 py-1 font-mono text-[11px] hover:bg-foreground hover:text-background">{e}</button>)}
          </div>
        )}
        <Btn type="submit" className="w-full" testId="button-login">Continue <ArrowRight className="size-4" /></Btn>
      </form>
      <div className="my-7 flex items-center gap-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <Btn variant="ghost" className="w-full" onClick={() => { enterDemo(); nav(next); }} testId="button-demo-entry">Explore with a sample Campaigner account</Btn>
      <p className="mt-6 text-center text-sm text-muted-foreground">New here? <Link href={`/register${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-foreground underline decoration-accent underline-offset-4">Create an account</Link></p>
      <DemoNotice />
    </AuthShell>
  );
}

const regSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "At least 8 characters").regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a number"),
  confirm: z.string(),
}).refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

export function Register() {
  usePageMeta("Get started", "Create a Standard account or become a Campaigner member.");
  const params = new URLSearchParams(useSearch());
  const [type, setType] = useState<AccountType>(params.get("type") === "campaigner" ? "campaigner" : "standard");
  const { register: createUser, enterDemo } = useStore();
  const [, nav] = useLocation();
  const next = useNext();
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof regSchema>>({ resolver: zodResolver(regSchema), defaultValues: { name: "", email: "", password: "", confirm: "" } });

  const options: { id: AccountType; title: string; body: string; perks: string[] }[] = [
    { id: "standard", title: "Standard", body: "Request campaigns one at a time.", perks: ["Free to register", "Pay per request", "Full dashboard"] },
    { id: "campaigner", title: "Campaigner", body: "Membership for year-round brands.", perks: ["Priority requests", "Preferential pricing", "Annual packs"] },
  ];

  return (
    <AuthShell side={<p className="font-display text-6xl font-medium leading-[0.95]">Your campaign.<br /><span className="text-accent">Your timeline.</span></p>}>
      <h1 className="font-display text-5xl font-medium">Get started</h1>
      <p className="mt-3 text-muted-foreground">Choose how you want to work with us.</p>
      <div className="mt-8 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={type === o.id} onClick={() => setType(o.id)} data-testid={`button-type-${o.id}`}
            className={cn("rounded-xl border p-4 text-left transition-all", type === o.id ? "border-foreground bg-foreground text-background" : "border-border bg-card hover:border-foreground/40")}>
            <span className="flex items-center justify-between">
              <span className="font-display text-xl font-medium">{o.title}</span>
              <span className={cn("grid size-4 place-items-center rounded-full border", type === o.id ? "border-accent bg-accent" : "border-current/30")}>{type === o.id && <Check className="size-3 text-background" />}</span>
            </span>
            <span className={cn("mt-1 block text-xs", type === o.id ? "text-background/70" : "text-muted-foreground")}>{o.body}</span>
            <span className="mt-3 block space-y-1">{o.perks.map((p) => <span key={p} className="block text-[11px] font-mono uppercase tracking-wide opacity-70">{p}</span>)}</span>
          </button>
        ))}
      </div>
      {type === "campaigner" && <p className="mt-3 text-xs text-muted-foreground">Enables a labeled demo membership. No payment; price to be confirmed.</p>}
      <form className="mt-7 space-y-5" noValidate onSubmit={handleSubmit((v) => { createUser({ name: v.name, email: v.email, accountType: type }); nav(next); })}>
        <Field id="name" label="Full name" required error={errors.name?.message}><TextInput id="name" autoComplete="name" aria-invalid={!!errors.name} data-testid="input-name" {...register("name")} /></Field>
        <Field id="email" label="Email" required error={errors.email?.message}><TextInput id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} data-testid="input-email" {...register("email")} /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="password" label="Password" required error={errors.password?.message}><TextInput id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} data-testid="input-password" {...register("password")} /></Field>
          <Field id="confirm" label="Confirm" required error={errors.confirm?.message}><TextInput id="confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} data-testid="input-confirm" {...register("confirm")} /></Field>
        </div>
        <Btn type="submit" variant="accent" className="w-full" testId="button-register">Create {type === "campaigner" ? "Campaigner" : "Standard"} account <ArrowRight className="size-4" /></Btn>
      </form>
      <button type="button" onClick={() => { enterDemo(); nav(next); }} className="mt-5 w-full text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" data-testid="button-demo-entry">Skip and explore with a sample account</button>
      <p className="mt-4 text-center text-sm text-muted-foreground">Already have a profile? <Link href={`/login${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-foreground underline decoration-accent underline-offset-4">Sign in</Link></p>
      <DemoNotice />
    </AuthShell>
  );
}
