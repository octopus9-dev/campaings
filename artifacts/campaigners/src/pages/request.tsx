import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, Check, Lock } from "lucide-react";
import { Btn, Eyebrow, Shell, usePageMeta } from "@/components/site";
import { Field, SelectInput, TextArea, TextInput } from "@/components/fields";
import { CATEGORIES, getCategory, getTimeline, TIMELINES, type TimelineSlug } from "@/lib/config";
import { readDraft, remainingAllowance, requestHref, saveDraft, useStore, type CampaignRequest } from "@/lib/store";

const today = () => new Date(new Date().toDateString());

const schema = z.object({
  campaignName: z.string().trim().min(3, "Give your campaign a name (3+ characters)").max(80),
  brand: z.string().trim().min(2, "Business or brand name is required").max(80),
  objective: z.string().trim().min(10, "Describe the objective in at least 10 characters").max(300),
  description: z.string().trim().min(30, "Please describe requirements in at least 30 characters").max(3000),
  preferredDate: z
    .string()
    .min(1, "Choose a preferred delivery date")
    .refine((v) => !isNaN(Date.parse(v)) && new Date(v + "T00:00:00") >= today(), "Date cannot be in the past"),
  category: z.string().min(1, "Choose a category"),
  timeline: z.enum(["1-day", "2-days", "3-days", "5-plus-days"], { message: "Choose a timeline" }),
  contactEmail: z.string().trim().email("Enter a valid email address"),
  notes: z.string().max(1000).optional().default(""),
});
type Values = z.infer<typeof schema>;

export default function RequestPage() {
  usePageMeta("Request a campaign", "Submit a campaign brief: name, brand, objective, requirements, timeline and preferred date.");
  const { user, submitRequest } = useStore();
  const [, nav] = useLocation();
  const params = new URLSearchParams(useSearch());
  const draft = useMemo(readDraft, []);
  const initTimeline = getTimeline(params.get("timeline") ?? draft.timeline)?.slug ?? "";
  const initCategory = getCategory(params.get("category") ?? draft.category)?.id ?? "";
  const [done, setDone] = useState<CampaignRequest | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      campaignName: "", brand: user?.company ?? "", objective: "", description: "", preferredDate: "",
      category: initCategory, timeline: initTimeline as TimelineSlug, contactEmail: user?.email ?? "", notes: "",
    },
  });
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch } = form;

  if (!user) {
    const back = requestHref(initTimeline || undefined, initCategory || undefined);
    saveDraft({ timeline: initTimeline, category: initCategory });
    return (
      <Shell>
        <section className="mx-auto max-w-3xl px-5 py-24 text-center md:px-8">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary"><Lock className="size-5" /></span>
          <h1 className="font-display mt-8 text-5xl font-medium md:text-6xl">Sign in to send your brief.</h1>
          <p className="mt-5 text-lg text-muted-foreground">
            {initTimeline || initCategory ? <>We’ve kept your selection{getTimeline(initTimeline) ? <> of <strong className="text-foreground">{getTimeline(initTimeline)?.label}</strong></> : null}{getCategory(initCategory) ? <> for <strong className="text-foreground">{getCategory(initCategory)?.name}</strong></> : null}. </> : null}
            Create a demo account or sign in and you’ll land right back here.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Btn variant="accent" href={`/register?next=${encodeURIComponent(back)}`} testId="button-request-register">Create account</Btn>
            <Btn variant="ghost" href={`/login?next=${encodeURIComponent(back)}`} testId="button-request-login">Sign in</Btn>
          </div>
        </section>
      </Shell>
    );
  }

  if (done) {
    return (
      <Shell>
        <section className="mx-auto max-w-3xl px-5 py-24 md:px-8">
          <span className="grid size-14 place-items-center rounded-full bg-accent text-accent-foreground"><Check className="size-6" /></span>
          <Eyebrow className="mt-8">Request {done.id}</Eyebrow>
          <h1 className="font-display mt-5 text-5xl font-medium md:text-6xl">Brief received.</h1>
          <p className="mt-5 text-lg text-muted-foreground">
            “{done.campaignName}” is now <strong className="text-foreground">Submitted</strong>. In this demo no team actually reviews it, but it lives in your dashboard with its full details.
            {done.usedAllowance && " One campaign was drawn from your annual allowance."}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Btn href={`/dashboard?request=${done.id}`} testId="button-view-request">View in dashboard <ArrowRight className="size-4" /></Btn>
            <Btn variant="ghost" onClick={() => { setDone(null); form.reset(); }} testId="button-new-request">Submit another</Btn>
          </div>
        </section>
      </Shell>
    );
  }

  const onSubmit = (v: Values) => {
    const r = submitRequest({ ...v, notes: v.notes ?? "" });
    sessionStorage.removeItem("campaigners.demo.draft.v1");
    setDone(r);
    window.scrollTo(0, 0);
  };
  const tl = getTimeline(watch("timeline"));
  const allowance = remainingAllowance(user);
  const err = (k: keyof Values) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined, id: k, "data-testid": `input-${k}` });

  return (
    <Shell>
      <section className="mx-auto max-w-7xl px-5 pb-10 pt-14 md:px-8">
        <Eyebrow>New campaign request</Eyebrow>
        <h1 className="font-display mt-5 text-5xl font-medium md:text-7xl">Brief us.</h1>
      </section>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-12">
          <fieldset className="space-y-6">
            <legend className="mb-6 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">01 · Timeline & category</legend>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field id="timeline" label="Timeline" required error={errors.timeline?.message}>
                <SelectInput {...register("timeline")} {...err("timeline")}>
                  <option value="">Select a timeline</option>
                  {TIMELINES.map((t) => <option key={t.slug} value={t.slug}>{t.index} · {t.label} ({t.tag})</option>)}
                </SelectInput>
              </Field>
              <Field id="category" label="Campaign category" required error={errors.category?.message}>
                <SelectInput {...register("category")} {...err("category")}>
                  <option value="">Select a category</option>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </SelectInput>
              </Field>
            </div>
          </fieldset>
          <fieldset className="space-y-6">
            <legend className="mb-6 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">02 · The campaign</legend>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field id="campaignName" label="Campaign name" required error={errors.campaignName?.message}><TextInput placeholder="Autumn Coffee Club launch" {...register("campaignName")} {...err("campaignName")} /></Field>
              <Field id="brand" label="Business / brand name" required error={errors.brand?.message}><TextInput placeholder="Halden Roasters" {...register("brand")} {...err("brand")} /></Field>
            </div>
            <Field id="objective" label="Campaign objective" required error={errors.objective?.message}><TextInput placeholder="Grow subscription sign-ups ahead of autumn" {...register("objective")} {...err("objective")} /></Field>
            <Field id="description" label="Requirements" hint="Deliverables, channels, tone, references" required error={errors.description?.message}><TextArea rows={6} {...register("description")} {...err("description")} /></Field>
          </fieldset>
          <fieldset className="space-y-6">
            <legend className="mb-6 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">03 · Logistics</legend>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field id="preferredDate" label="Preferred delivery date" required error={errors.preferredDate?.message}><TextInput type="date" min={new Date().toISOString().slice(0, 10)} {...register("preferredDate")} {...err("preferredDate")} /></Field>
              <Field id="contactEmail" label="Contact email" required error={errors.contactEmail?.message}><TextInput type="email" {...register("contactEmail")} {...err("contactEmail")} /></Field>
            </div>
            <Field id="notes" label="Additional notes" hint="Optional" error={errors.notes?.message}><TextArea rows={3} {...register("notes")} {...err("notes")} /></Field>
          </fieldset>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl bg-foreground p-6 text-background">
            <p className="font-mono text-[11px] uppercase tracking-widest text-background/50">Summary</p>
            <p className="font-display mt-3 text-3xl font-medium">{tl?.label ?? "No timeline"}</p>
            <p className="mt-1 text-sm text-background/70">{getCategory(watch("category"))?.name ?? "No category"}</p>
            <div className="mt-6 border-t border-background/15 pt-5 text-sm text-background/80">
              {allowance > 0
                ? <>Annual pack · uses 1 of <strong className="text-background">{allowance}</strong> remaining allowance</>
                : user.membershipActive ? <>Campaigner · no allowance left. <Link href="/membership" className="underline">Add a pack</Link></>
                : <>Standard account · individual request. Price to be confirmed.</>}
            </div>
            <Btn type="submit" variant="accent" className="mt-6 w-full hover:bg-background hover:text-foreground" disabled={isSubmitting} testId="button-submit-request">Submit request <ArrowRight className="size-4" /></Btn>
            <p className="mt-4 text-[11px] leading-relaxed text-background/50">Demo only. Nothing is sent anywhere; the brief is saved in this browser.</p>
          </div>
          <button type="button" onClick={() => nav("/campaigns")} className="mt-4 text-sm text-muted-foreground hover:text-foreground">Cancel</button>
        </aside>
      </form>
    </Shell>
  );
}
