import type { CategoryId, DepartmentId, EscalationLevel } from "./types";

/**
 * Departments as a citizen would eventually meet them at a municipal
 * corporation. The citizen never picks one of these: routing is our job, not
 * theirs. That single decision is most of the usability win in this product.
 */
export const DEPARTMENTS: Record<
  DepartmentId,
  { name: string; nameHi: string; shortName: string }
> = {
  swm: {
    name: "Solid Waste Management",
    nameHi: "ठोस अपशिष्ट प्रबंधन",
    shortName: "SWM",
  },
  sanitation: {
    name: "Sanitation and Public Conveniences",
    nameHi: "स्वच्छता एवं सार्वजनिक सुविधा",
    shortName: "Sanitation",
  },
  roads: {
    name: "Roads and Civil Engineering",
    nameHi: "सड़क एवं निर्माण",
    shortName: "Roads",
  },
  streetlight: {
    name: "Street Lighting (Electrical)",
    nameHi: "स्ट्रीट लाइट (विद्युत)",
    shortName: "Street Lighting",
  },
  sewerage: {
    name: "Sewerage and Drainage",
    nameHi: "मल एवं जल निकासी",
    shortName: "Sewerage",
  },
  stormwater: {
    name: "Storm Water Drains",
    nameHi: "वर्षा जल निकासी",
    shortName: "Storm Water",
  },
  water: {
    name: "Water Supply",
    nameHi: "जल प्रदाय",
    shortName: "Water Supply",
  },
  veterinary: {
    name: "Veterinary and Animal Control",
    nameHi: "पशु चिकित्सा एवं नियंत्रण",
    shortName: "Veterinary",
  },
  enforcement: {
    name: "Enforcement and Encroachment Removal",
    nameHi: "अतिक्रमण निवारण",
    shortName: "Enforcement",
  },
};

export interface CategoryDef {
  id: CategoryId;
  label: string;
  labelHi: string;
  /** How a person actually says it, used for search and for the model prompt. */
  aka: string[];
  department: DepartmentId;
  /** Service-level window in hours, before escalation begins. */
  slaHours: number;
  /** Whether closure requires a geotagged photograph from the field team. */
  proofRequired: boolean;
  icon: string;
}

/**
 * SLA windows follow the shape of municipal citizen charters and the Swachhata
 * grievance windows (same-day for putrescible waste, longer for civil works).
 * The exact hours are a reasonable synthesis, not a quotation of any one city's
 * charter. Disclosed on /honesty.
 */
export const CATEGORIES: CategoryDef[] = [
  {
    id: "bin-overflow",
    label: "Overflowing bin",
    labelHi: "कूड़ेदान भरा है",
    aka: ["dustbin full", "kachra peti", "bin not emptied", "garbage bin overflow"],
    department: "swm",
    slaHours: 12,
    proofRequired: true,
    icon: "trash",
  },
  {
    id: "garbage-dump",
    label: "Garbage dumped in the open",
    labelHi: "खुले में कूड़ा",
    aka: ["kachra", "rubbish pile", "vacant plot dumping", "black spot", "trash heap"],
    department: "swm",
    slaHours: 24,
    proofRequired: true,
    icon: "trash",
  },
  {
    id: "dead-animal",
    label: "Dead animal",
    labelHi: "मृत पशु",
    aka: ["dead dog", "carcass", "mara hua janwar"],
    department: "swm",
    slaHours: 6,
    proofRequired: true,
    icon: "paw",
  },
  {
    id: "public-toilet",
    label: "Public toilet unusable",
    labelHi: "सार्वजनिक शौचालय गंदा",
    aka: ["community toilet dirty", "no water in toilet", "sulabh"],
    department: "sanitation",
    slaHours: 12,
    proofRequired: true,
    icon: "toilet",
  },
  {
    id: "drain-blocked",
    label: "Blocked drain or sewage overflow",
    labelHi: "नाली जाम / सीवर ओवरफ्लो",
    aka: ["nali jam", "gutter overflow", "sewer choked", "manhole overflowing"],
    department: "sewerage",
    slaHours: 24,
    proofRequired: true,
    icon: "drop",
  },
  {
    id: "waterlogging",
    label: "Waterlogging on the road",
    labelHi: "सड़क पर जलभराव",
    aka: ["water standing", "flooded street", "paani bhar gaya"],
    department: "stormwater",
    slaHours: 24,
    proofRequired: true,
    icon: "waves",
  },
  {
    id: "water-supply",
    label: "No water or dirty water",
    labelHi: "पानी नहीं / गंदा पानी",
    aka: ["no supply", "muddy water", "pipeline leak", "paani nahi aaya"],
    department: "water",
    slaHours: 24,
    proofRequired: false,
    icon: "faucet",
  },
  {
    id: "streetlight",
    label: "Streetlight not working",
    labelHi: "स्ट्रीट लाइट बंद",
    aka: ["light off", "dark street", "pole fused", "bijli ka khamba"],
    department: "streetlight",
    slaHours: 48,
    proofRequired: true,
    icon: "lightbulb",
  },
  {
    id: "road-damage",
    label: "Pothole or broken road",
    labelHi: "गड्ढा / टूटी सड़क",
    aka: ["gaddha", "pothole", "road caved in", "broken footpath"],
    department: "roads",
    slaHours: 168,
    proofRequired: true,
    icon: "road",
  },
  {
    id: "construction-debris",
    label: "Construction debris left on the road",
    labelHi: "मलबा पड़ा है",
    aka: ["malba", "C&D waste", "sand pile", "building material on road"],
    department: "swm",
    slaHours: 72,
    proofRequired: true,
    icon: "bricks",
  },
  {
    id: "stray-cattle",
    label: "Stray cattle or dog menace",
    labelHi: "आवारा पशु",
    aka: ["awara pashu", "cows on road", "stray dogs", "bull on highway"],
    department: "veterinary",
    slaHours: 48,
    proofRequired: false,
    icon: "cow",
  },
  {
    id: "encroachment",
    label: "Footpath blocked by encroachment",
    labelHi: "फुटपाथ पर अतिक्रमण",
    aka: ["thela", "shop spilling onto road", "illegal parking on footpath"],
    department: "enforcement",
    slaHours: 168,
    proofRequired: true,
    icon: "barricade",
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, CategoryDef>;

/**
 * The escalation ladder. Every step is automatic and time-based, and every step
 * is visible to the citizen from the moment they file. On the portals we are
 * replacing, escalation is a form you have to know exists.
 */
export const ESCALATION_LADDER: {
  level: EscalationLevel;
  to: string;
  toHi: string;
  /** Multiple of the SLA window at which this step fires. */
  atSlaMultiple: number;
  detail: string;
}[] = [
  {
    level: 0,
    to: "Ward officer",
    toHi: "वार्ड अधिकारी",
    atSlaMultiple: 0,
    detail: "Assigned to the ward's field team the moment it is filed.",
  },
  {
    level: 1,
    to: "Zonal officer",
    toHi: "ज़ोनल अधिकारी",
    atSlaMultiple: 1,
    detail: "Fires when the promised window passes with no work started.",
  },
  {
    level: 2,
    to: "Commissioner's grievance cell",
    toHi: "आयुक्त शिकायत प्रकोष्ठ",
    atSlaMultiple: 2,
    detail: "Fires at double the window. The zone's pending count is attached.",
  },
  {
    level: 3,
    to: "MLA constituency office",
    toHi: "विधायक कार्यालय",
    atSlaMultiple: 3,
    detail:
      "Fires at triple the window and is flagged publicly on the ward report card.",
  },
  {
    level: 4,
    to: "Permanent public record",
    toHi: "स्थायी सार्वजनिक रिकॉर्ड",
    atSlaMultiple: 5,
    detail:
      "The complaint stops being a ticket and becomes a line on the constituency's record.",
  },
];

export function slaHoursFor(category: CategoryId): number {
  return CATEGORY_BY_ID[category].slaHours;
}

export function departmentFor(category: CategoryId): DepartmentId {
  return CATEGORY_BY_ID[category].department;
}
