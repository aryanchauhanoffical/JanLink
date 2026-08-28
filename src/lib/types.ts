export type CategoryId =
  | "garbage-dump"
  | "bin-overflow"
  | "dead-animal"
  | "road-damage"
  | "streetlight"
  | "drain-blocked"
  | "waterlogging"
  | "water-supply"
  | "public-toilet"
  | "stray-cattle"
  | "construction-debris"
  | "encroachment";

export type DepartmentId =
  | "swm"
  | "sanitation"
  | "roads"
  | "streetlight"
  | "sewerage"
  | "stormwater"
  | "water"
  | "veterinary"
  | "enforcement";

/**
 * The lifecycle a complaint can be in.
 *
 * `resolved-claimed` is the state that does not exist on the portals we are
 * replacing, and it is the whole point of this product: the department says it
 * is fixed, but the citizen has not agreed yet. Nothing counts as `resolved`
 * until the person who reported it accepts the closure.
 */
export type IssueStatus =
  | "filed"
  | "assigned"
  | "in-progress"
  | "resolved-claimed"
  | "resolved"
  | "rejected-reopened"
  | "escalated"
  /** Taken back by the person who filed it. See lib/withdraw.ts for why this
      is not a delete. */
  | "withdrawn";

export type EscalationLevel = 0 | 1 | 2 | 3 | 4;

export interface TimelineEvent {
  at: string; // ISO
  kind:
    | "filed"
    | "routed"
    | "assigned"
    | "started"
    | "closure-claimed"
    | "citizen-accepted"
    | "citizen-rejected"
    | "escalated"
    | "note"
    | "sla-breached"
    | "withdrawn"
    | "restored";
  actor: string;
  actorRole: "citizen" | "system" | "officer" | "zonal" | "commissioner" | "mla";
  note?: string;
  photo?: string;
}

export interface Issue {
  id: string;
  publicId: string; // what the citizen quotes on the phone, e.g. BPL-2026-04812
  title: string;
  description: string;
  category: CategoryId;
  department: DepartmentId;
  photo: string;
  proofPhoto?: string;
  landmark: string;
  wardId: string;
  constituencyId: string;
  reportedBy: string;
  reportedByYou?: boolean;
  filedAt: string; // ISO
  dueAt: string; // ISO
  status: IssueStatus;
  escalation: EscalationLevel;
  upvotes: number;
  upvotedByYou?: boolean;
  timeline: TimelineEvent[];
  /** Set when the AI triaged it, so we can show the citizen what was inferred. */
  triage?: {
    confidence: number;
    reason: string;
    severity: "routine" | "urgent" | "hazard";
    source: "model" | "fallback";
  };
  /** Number of separate reports merged into this one. */
  mergedReports?: number;
}

export interface Ward {
  id: string;
  number: number;
  name: string;
  constituencyId: string;
  population: number;
}

export interface Constituency {
  id: string;
  name: string;
  city: string;
  state: string;
  municipalBody: string;
  wards: string[];
  representative: Representative;
}

export type PartyId = "nvm" | "jsd" | "plp" | "sm" | "ind";

export interface Party {
  id: PartyId;
  name: string;
  nameHi: string;
  abbr: string;
  /** The mark a voter actually looks for on the ballot unit. */
  symbol: string;
  symbolLabel: string;
}

export interface Representative {
  name: string;
  nameHi: string;
  party: PartyId;
  since: number;
  officeAddress: string;
  phone: string;
  /** Deterministic seed for the generated portrait. Fictional. See /honesty. */
  photoSeed: string;
}

export interface Officer {
  id: string;
  name: string;
  designation: string;
  department: DepartmentId;
  wardIds: string[];
}

export interface Citizen {
  name: string;
  phone: string;
  wardId: string;
  constituencyId: string;
  verifiedAt: string;
}
