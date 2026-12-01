import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PACKS, type RequestStatus, type TimelineSlug } from "./config";

export type AccountType = "standard" | "campaigner";

export interface CampaignRequest {
  id: string;
  campaignName: string;
  brand: string;
  objective: string;
  description: string;
  preferredDate: string;
  category: string;
  timeline: TimelineSlug;
  notes: string;
  contactEmail: string;
  status: RequestStatus;
  createdAt: string;
  usedAllowance: boolean;
  history: { status: RequestStatus; at: string; note: string }[];
}

export interface OwnedPack {
  id: string;
  packId: string;
  purchasedAt: string;
  expiresAt: string;
  total: number;
  used: number;
}

export interface Profile {
  name: string;
  email: string;
  company: string;
  phone: string;
  country: string;
  accountType: AccountType;
  membershipActive: boolean;
  membershipSince?: string;
  createdAt: string;
  packs: OwnedPack[];
  requests: CampaignRequest[];
}

interface DB {
  users: Record<string, Profile>;
}

const DB_KEY = "campaigners.demo.db.v1";
const SESSION_KEY = "campaigners.demo.session.v1";
export const DRAFT_KEY = "campaigners.demo.draft.v1";
export const DEMO_EMAIL = "demo@campaigners.example";

const read = (): DB => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch {
    /* ignore */
  }
  return { users: {} };
};

const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

export const activePacks = (p?: Profile | null) =>
  (p?.packs ?? []).filter((k) => new Date(k.expiresAt).getTime() > Date.now());
export const remainingAllowance = (p?: Profile | null) =>
  activePacks(p).reduce((s, k) => s + Math.max(0, k.total - k.used), 0);
export const totalAllowance = (p?: Profile | null) => activePacks(p).reduce((s, k) => s + k.total, 0);

interface Ctx {
  user: Profile | null;
  register: (d: { name: string; email: string; accountType: AccountType }) => Profile;
  login: (email: string) => { ok: boolean; created?: boolean };
  enterDemo: () => void;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<Profile, "name" | "company" | "phone" | "country" | "accountType">>) => void;
  activateMembership: () => void;
  cancelMembership: () => void;
  purchasePack: (packId: string) => void;
  submitRequest: (
    r: Omit<CampaignRequest, "id" | "status" | "createdAt" | "usedAllowance" | "history">,
  ) => CampaignRequest;
  deleteAll: () => void;
  knownEmails: string[];
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(read);
  const [session, setSession] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }, [db]);
  useEffect(() => {
    if (session) localStorage.setItem(SESSION_KEY, session);
    else localStorage.removeItem(SESSION_KEY);
  }, [session]);

  const user = session ? db.users[session] ?? null : null;

  const patchUser = useCallback(
    (fn: (p: Profile) => Profile) => {
      if (!session) return;
      setDb((d) => (d.users[session] ? { users: { ...d.users, [session]: fn(d.users[session]) } } : d));
    },
    [session],
  );

  const register: Ctx["register"] = ({ name, email, accountType }) => {
    const key = email.trim().toLowerCase();
    const existing = db.users[key];
    const now = new Date().toISOString();
    const profile: Profile = existing
      ? { ...existing, name, accountType }
      : {
          name,
          email: key,
          company: "",
          phone: "",
          country: "",
          accountType,
          membershipActive: accountType === "campaigner",
          membershipSince: accountType === "campaigner" ? now : undefined,
          createdAt: now,
          packs: [],
          requests: [],
        };
    setDb((d) => ({ users: { ...d.users, [key]: profile } }));
    setSession(key);
    return profile;
  };

  const login: Ctx["login"] = (email) => {
    const key = email.trim().toLowerCase();
    if (db.users[key]) {
      setSession(key);
      return { ok: true };
    }
    register({ name: key.split("@")[0], email: key, accountType: "standard" });
    return { ok: true, created: true };
  };

  const enterDemo = () => {
    if (!db.users[DEMO_EMAIL]) {
      const now = new Date();
      const exp = new Date(now);
      exp.setMonth(exp.getMonth() + 12);
      const profile: Profile = {
        name: "Mara Lindqvist",
        email: DEMO_EMAIL,
        company: "Nordlicht Studio",
        phone: "",
        country: "Sweden",
        accountType: "campaigner",
        membershipActive: true,
        membershipSince: now.toISOString(),
        createdAt: now.toISOString(),
        packs: [
          { id: uid(), packId: "growth", purchasedAt: now.toISOString(), expiresAt: exp.toISOString(), total: 12, used: 0 },
        ],
        requests: [],
      };
      setDb((d) => ({ users: { ...d.users, [DEMO_EMAIL]: profile } }));
    }
    setSession(DEMO_EMAIL);
  };

  const value: Ctx = {
    user,
    register,
    login,
    enterDemo,
    logout: () => setSession(null),
    updateProfile: (patch) =>
      patchUser((p) => {
        const next = { ...p, ...patch };
        if (patch.accountType === "campaigner" && !p.membershipActive) {
          next.membershipActive = true;
          next.membershipSince = new Date().toISOString();
        }
        if (patch.accountType === "standard") next.membershipActive = false;
        return next;
      }),
    activateMembership: () =>
      patchUser((p) => ({ ...p, accountType: "campaigner", membershipActive: true, membershipSince: new Date().toISOString() })),
    cancelMembership: () => patchUser((p) => ({ ...p, accountType: "standard", membershipActive: false })),
    purchasePack: (packId) =>
      patchUser((p) => {
        const cfg = PACKS.find((k) => k.id === packId)!;
        const now = new Date();
        const exp = new Date(now);
        exp.setMonth(exp.getMonth() + cfg.validityMonths);
        return {
          ...p,
          packs: [
            ...p.packs,
            { id: uid(), packId, purchasedAt: now.toISOString(), expiresAt: exp.toISOString(), total: cfg.campaigns, used: 0 },
          ],
        };
      }),
    submitRequest: (r) => {
      const now = new Date().toISOString();
      const canUse = !!user && remainingAllowance(user) > 0;
      const req: CampaignRequest = {
        ...r,
        id: `CMP-${uid()}`,
        status: "Submitted",
        createdAt: now,
        usedAllowance: canUse,
        history: [{ status: "Submitted", at: now, note: canUse ? "Submitted using 1 campaign from your annual allowance." : "Brief received." }],
      };
      patchUser((p) => {
        let packs = p.packs;
        if (canUse) {
          let done = false;
          packs = p.packs.map((k) => {
            if (!done && k.used < k.total && new Date(k.expiresAt).getTime() > Date.now()) {
              done = true;
              return { ...k, used: k.used + 1 };
            }
            return k;
          });
        }
        return { ...p, packs, requests: [req, ...p.requests] };
      });
      return req;
    },
    deleteAll: () => {
      if (!session) return;
      setDb((d) => {
        const users = { ...d.users };
        delete users[session];
        return { users };
      });
      setSession(null);
    },
    knownEmails: useMemo(() => Object.keys(db.users), [db.users]),
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside provider");
  return c;
}

export interface Draft {
  category?: string;
  timeline?: string;
}
export const saveDraft = (d: Draft) => sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
export const readDraft = (): Draft => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "{}") as Draft;
  } catch {
    return {};
  }
};

export const requestHref = (timeline?: string, category?: string) => {
  const q = new URLSearchParams();
  if (timeline) q.set("timeline", timeline);
  if (category) q.set("category", category);
  const s = q.toString();
  return `/campaigns/request${s ? `?${s}` : ""}`;
};
