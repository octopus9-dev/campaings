import { useEffect, useRef, useState, type FormEvent } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { ArrowRight, ArrowDown, Check, ChevronLeft, AlertCircle, Loader2, Plus } from "lucide-react";
import { Btn, Eyebrow, Shell, usePageMeta } from "@/components/site";
import { Field, SelectInput, TextArea, TextInput } from "@/components/fields";
import {
  CAMPAIGN_GOALS,
  CAMPAIGN_TYPES,
  DIAL_CODES,
  INDUSTRIES,
  STEP_FIELDS,
  TIMINGS,
  leadSchema,
  submitLead,
  type LeadValues,
  type StoredLead,
} from "@/lib/leads";

const QUESTIONS = [
  "Need a quick campaign?",
  "Running late on your Christmas campaign?",
  "Need a campaign in less than 48 hours?",
  "Have an idea but don't know where to start?",
  "Need a campaign ready to launch ASAP?",
];

const STEPS = [
  { label: "You", title: "Let's Get to Know You" },
  { label: "Business", title: "Tell Us About Your Business" },
  { label: "Campaign", title: "Tell Us About Your Campaign" },
];

const DRAFT_KEY = "campaigners.lead-draft.v1";

const EMPTY: LeadValues = {
  firstName: "",
  lastName: "",
  email: "",
  dialCode: "",
  phone: "",
  company: "",
  mainSocial: "",
  socials: { instagram: "", facebook: "", linkedin: "", tiktok: "", website: "", other: "" },
  industry: "",
  campaignType: "",
  about: "",
  goal: "",
  timing: "",
};

type FieldName = FieldPath<LeadValues>;

function restoreDraft(): LeadValues {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...EMPTY, ...parsed, socials: { ...EMPTY.socials, ...(parsed.socials ?? {}) } };
    }
  } catch {
    /* ignore */
  }
  return EMPTY;
}

const scrollToForm = () =>
  document.getElementById("request-form")?.scrollIntoView({ behavior: "smooth", block: "start" });

function RotatingQuestions() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % QUESTIONS.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex min-h-[2.2em] items-center" aria-hidden="true">
      <span className="h-px w-6 shrink-0 bg-accent" />
      <span key={i} className="rise ml-3 font-mono text-[13px] uppercase tracking-[0.2em] text-accent md:text-sm">
        {QUESTIONS[i]}
      </span>
    </div>
  );
}

function Stepper({
  step,
  maxStep,
  onJump,
}: {
  step: number;
  maxStep: number;
  onJump: (n: number) => void;
}) {
  return (
    <div className="flex items-center gap-2" role="list" aria-label="Form progress">
      {STEPS.map((s, i) => {
        const state = i < step ? "done" : i === step ? "current" : "todo";
        const reachable = i <= maxStep;
        return (
          <div key={s.label} role="listitem" className="flex flex-1 items-center gap-2">
            <button
              type="button"
              disabled={!reachable}
              onClick={() => reachable && onJump(i)}
              data-testid={`step-${i}`}
              className="group flex min-w-0 flex-1 flex-col gap-2 text-left disabled:cursor-not-allowed"
              aria-current={state === "current" ? "step" : undefined}
            >
              <span className={"h-1 w-full rounded-full transition-colors " + (state === "todo" ? "bg-border" : "bg-accent")} />
              <span className="flex items-center gap-1.5">
                <span
                  className={
                    "grid size-5 shrink-0 place-items-center rounded-full font-mono text-[10px] transition-colors " +
                    (state === "done"
                      ? "bg-accent text-accent-foreground"
                      : state === "current"
                        ? "bg-foreground text-background"
                        : "bg-secondary text-muted-foreground")
                  }
                >
                  {state === "done" ? <Check className="size-3" /> : i + 1}
                </span>
                <span className={"truncate text-xs font-medium " + (state === "todo" ? "text-muted-foreground" : "text-foreground")}>
                  {s.label}
                </span>
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default function Landing() {
  usePageMeta(
    "Your campaign, ready in under 48 hours",
    "Tell us what you need and our team will get your campaign ready to launch in less than 48 hours. Start your campaign request.",
  );

  const { register, watch, getValues, reset } = useForm<LeadValues>({
    defaultValues: restoreDraft(),
  });

  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState<StoredLead | null>(null);
  const errsRef = useRef(errs);
  errsRef.current = errs;

  // Preserve data across refreshes; clear a field's error as soon as it is edited.
  useEffect(() => {
    const sub = watch((v, { name }) => {
      try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(v));
      } catch {
        /* ignore */
      }
      if (name && errsRef.current[name]) {
        setErrs((prev) => {
          const n = { ...prev };
          delete n[name];
          return n;
        });
      }
    });
    return () => sub.unsubscribe();
  }, [watch]);

  // Validate with the zod schema directly (resolver-free, so nothing else is affected).
  const allIssues = (): Record<string, string> => {
    const res = leadSchema.safeParse(getValues());
    if (res.success) return {};
    const map: Record<string, string> = {};
    for (const issue of res.error.issues) {
      const key = issue.path.join(".");
      if (!(key in map)) map[key] = issue.message;
    }
    return map;
  };

  const validateStep = (s: number): boolean => {
    const all = allIssues();
    const stepErrs: Record<string, string> = {};
    for (const f of STEP_FIELDS[s]) if (all[f]) stepErrs[f] = all[f];
    setErrs(stepErrs);
    return Object.keys(stepErrs).length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    const n = Math.min(step + 1, STEPS.length - 1);
    setStep(n);
    setMaxStep((m) => Math.max(m, n));
    scrollToForm();
  };

  const back = () => {
    setStep((s) => Math.max(0, s - 1));
    scrollToForm();
  };

  const jump = (n: number) => {
    setStep(n);
    scrollToForm();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const all = allIssues();
    if (Object.keys(all).length > 0) {
      setErrs(all);
      for (let s = 0; s < STEP_FIELDS.length; s++) {
        if (STEP_FIELDS[s].some((f) => all[f])) {
          setStep(s);
          setMaxStep((m) => Math.max(m, s));
          scrollToForm();
          break;
        }
      }
      return;
    }
    setErrs({});
    setSubmitError("");
    setSubmitting(true);
    try {
      const lead = await submitLead(leadSchema.parse(getValues()));
      setDone(lead);
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      // Never show a fake success: surface the error and keep the form.
      setSubmitError(
        err instanceof Error
          ? `We couldn't send your request (${err.message}). Please try again.`
          : "We couldn't send your request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startOver = () => {
    reset(EMPTY);
    setErrs({});
    setDone(null);
    setStep(0);
    setMaxStep(0);
    setSubmitError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // register + clear error on edit, with aria wiring
  const reg = (name: FieldName) => {
    const r = register(name);
    return {
      ...r,
      id: name,
      "data-testid": `input-${name}`,
      "aria-invalid": !!errs[name],
      "aria-describedby": errs[name] ? `${name}-error` : undefined,
    };
  };

  // ---- Confirmation screen ---------------------------------------------
  if (done) {
    return (
      <Shell>
        <section className="mx-auto flex max-w-2xl flex-col items-center px-5 py-28 text-center md:px-8">
          <span className="grid size-16 place-items-center rounded-full bg-accent text-accent-foreground">
            <Check className="size-7" />
          </span>
          <Eyebrow className="mt-8">Request {done.id}</Eyebrow>
          <h1 className="font-display mt-5 text-4xl font-medium leading-tight md:text-6xl">
            Your campaign request has been received.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Thanks, {done.firstName}. Our team will be in touch with you shortly at{" "}
            <strong className="text-foreground">{done.email}</strong> to discuss your campaign and get things moving.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Btn onClick={startOver} variant="ghost" testId="button-new-request">
              Submit another request
            </Btn>
          </div>
          <p className="mt-10 font-mono text-[11px] leading-relaxed text-muted-foreground">
            Demo prototype — your request is saved in this browser only. Connect a backend to receive requests by email or in a dashboard.
          </p>
        </section>
      </Shell>
    );
  }

  return (
    <Shell>
      {/* HERO ------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-16 md:px-8 md:pb-24 md:pt-24">
        <div className="rise">
          <RotatingQuestions />
        </div>
        <h1 className="rise d1 font-display mt-7 max-w-5xl text-[44px] font-medium leading-[0.98] sm:text-6xl lg:text-[80px] lg:leading-[0.95]">
          We can get your campaign ready to launch in <span className="text-accent">less than 48 hours.</span>
        </h1>
        <p className="rise d2 mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          Tell us what you need. Our team will get in touch with you to discuss your campaign and get things moving.
        </p>
        <div className="rise d3 mt-9">
          <Btn onClick={scrollToForm} variant="accent" testId="button-start-campaign">
            Start Your Campaign <ArrowDown className="size-4" />
          </Btn>
        </div>
      </section>

      {/* FORM ------------------------------------------------------------ */}
      <section id="request-form" className="scroll-mt-20 border-t border-border bg-card/40">
        <div className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
          <Eyebrow>Campaign request</Eyebrow>
          <h2 className="font-display mt-5 text-3xl font-medium md:text-5xl">Start your campaign.</h2>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Three quick steps. Takes about two minutes — your answers are saved as you go.
          </p>

          <div className="mt-10 rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-8">
            <div className="mb-8">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                Step {step + 1} of {STEPS.length}
              </p>
              <Stepper step={step} maxStep={maxStep} onJump={jump} />
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div key={step} className="rise">
                <h3 className="font-display text-2xl font-medium md:text-3xl">{STEPS[step].title}</h3>

                {/* STEP 1 — Personal ------------------------------------- */}
                {step === 0 && (
                  <div className="mt-7 space-y-6">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field id="firstName" label="First name" required error={errs.firstName}>
                        <TextInput autoComplete="given-name" placeholder="Jane" {...reg("firstName")} />
                      </Field>
                      <Field id="lastName" label="Last name" required error={errs.lastName}>
                        <TextInput autoComplete="family-name" placeholder="Doe" {...reg("lastName")} />
                      </Field>
                    </div>
                    <Field id="email" label="Email address" required error={errs.email}>
                      <TextInput type="email" autoComplete="email" placeholder="jane@company.com" {...reg("email")} />
                    </Field>
                    <Field id="phone" label="Phone number" required error={errs.dialCode || errs.phone}>
                      <div className="flex gap-2">
                        <SelectInput className="w-36 shrink-0 sm:w-44" {...reg("dialCode")}>
                          <option value="">Code</option>
                          {DIAL_CODES.map((d) => (
                            <option key={d.label} value={d.code}>
                              {d.label}
                            </option>
                          ))}
                        </SelectInput>
                        <TextInput type="tel" autoComplete="tel-national" className="flex-1" placeholder="7700 900000" {...reg("phone")} />
                      </div>
                    </Field>
                  </div>
                )}

                {/* STEP 2 — Company -------------------------------------- */}
                {step === 1 && (
                  <div className="mt-7 space-y-6">
                    <Field id="company" label="Company name" required error={errs.company}>
                      <TextInput autoComplete="organization" placeholder="Acme Studio" {...reg("company")} />
                    </Field>
                    <Field id="mainSocial" label="Main company social media link" hint="Instagram, website, etc." required error={errs.mainSocial}>
                      <TextInput type="url" placeholder="https://instagram.com/yourbrand" {...reg("mainSocial")} />
                    </Field>

                    <details className="group rounded-xl border border-border bg-card/50">
                      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium">
                        <span className="flex items-center gap-2">
                          <Plus className="size-4 text-accent transition-transform group-open:rotate-45" />
                          Add more social links <span className="font-normal text-muted-foreground">(optional)</span>
                        </span>
                      </summary>
                      <div className="grid gap-5 border-t border-border p-4 sm:grid-cols-2">
                        <Field id="socials.instagram" label="Instagram" error={errs["socials.instagram"]}>
                          <TextInput type="url" placeholder="https://" {...reg("socials.instagram")} />
                        </Field>
                        <Field id="socials.facebook" label="Facebook" error={errs["socials.facebook"]}>
                          <TextInput type="url" placeholder="https://" {...reg("socials.facebook")} />
                        </Field>
                        <Field id="socials.linkedin" label="LinkedIn" error={errs["socials.linkedin"]}>
                          <TextInput type="url" placeholder="https://" {...reg("socials.linkedin")} />
                        </Field>
                        <Field id="socials.tiktok" label="TikTok" error={errs["socials.tiktok"]}>
                          <TextInput type="url" placeholder="https://" {...reg("socials.tiktok")} />
                        </Field>
                        <Field id="socials.website" label="Website" error={errs["socials.website"]}>
                          <TextInput type="url" placeholder="https://" {...reg("socials.website")} />
                        </Field>
                        <Field id="socials.other" label="Other" error={errs["socials.other"]}>
                          <TextInput type="url" placeholder="https://" {...reg("socials.other")} />
                        </Field>
                      </div>
                    </details>

                    <Field id="industry" label="Industry" required error={errs.industry}>
                      <SelectInput {...reg("industry")}>
                        <option value="">Select your industry</option>
                        {INDUSTRIES.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                  </div>
                )}

                {/* STEP 3 — Campaign ------------------------------------- */}
                {step === 2 && (
                  <div className="mt-7 space-y-6">
                    <Field id="campaignType" label="What are you campaigning for?" required error={errs.campaignType}>
                      <SelectInput {...reg("campaignType")}>
                        <option value="">Select one</option>
                        {CAMPAIGN_TYPES.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                    <Field id="about" label="What is the campaign about?" required error={errs.about}>
                      <TextArea
                        rows={5}
                        placeholder="Briefly describe what you're promoting, your campaign idea, and what you want to achieve."
                        {...reg("about")}
                      />
                    </Field>
                    <Field id="goal" label="What is your main campaign goal?" hint="Optional" error={errs.goal}>
                      <SelectInput {...reg("goal")}>
                        <option value="">Select a goal (optional)</option>
                        {CAMPAIGN_GOALS.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                    <Field id="timing" label="When do you need your campaign ready?" required error={errs.timing}>
                      <SelectInput {...reg("timing")}>
                        <option value="">Select a timeframe</option>
                        {TIMINGS.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>

                    <div className="rounded-xl bg-foreground p-6 text-background">
                      <p className="font-display text-xl font-medium">Ready to get your campaign moving?</p>
                      <p className="mt-2 text-sm text-background/70">
                        Submit your details and our team will contact you to discuss the next steps.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  data-testid="submit-error"
                  className="mt-6 flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Navigation ----------------------------------------------- */}
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={back}
                    data-testid="button-back"
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <ChevronLeft className="size-4" /> Back
                  </button>
                ) : (
                  <span />
                )}

                {step < STEPS.length - 1 ? (
                  <Btn onClick={next} testId="button-next">
                    Continue <ArrowRight className="size-4" />
                  </Btn>
                ) : (
                  <Btn type="submit" variant="accent" disabled={submitting} testId="button-submit-request">
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" /> Submitting…
                      </>
                    ) : (
                      <>
                        Submit Campaign Request <ArrowRight className="size-4" />
                      </>
                    )}
                  </Btn>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </Shell>
  );
}
