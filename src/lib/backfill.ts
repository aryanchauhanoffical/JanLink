import { CATEGORIES, CATEGORY_BY_ID } from "./catalog";
import { WARDS } from "./geo";
import { photo, type PhotoKey } from "./photos";
import { addHours } from "./sla";
import type { CategoryId, Issue, IssueStatus, TimelineEvent } from "./types";

/**
 * Historical backfill.
 *
 * The hand-written complaints in `seed.ts` carry the narrative; this file
 * carries the volume. Without it a ward report card reads "2 of 2 fixed, grade
 * A", which is not a report card, it is a rounding error. Twelve months of
 * plausible history makes the grades mean something.
 *
 * Every record here is synthetic and generated from a fixed seed, so the site
 * shows the same history on every machine and every reload.
 */

/** Deterministic PRNG (mulberry32) so the "history" never shuffles. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Per-constituency behaviour profiles. These are the dials that make one ward
 * read as "things get fixed here" and another as "nothing moves", which is the
 * comparison the whole report card rests on.
 */
const PROFILE: Record<
  string,
  { volume: number; fixRate: number; onTimeRate: number; falseClosureRate: number }
> = {
  narela: { volume: 96, fixRate: 0.42, onTimeRate: 0.31, falseClosureRate: 0.22 },
  govindpura: { volume: 74, fixRate: 0.79, onTimeRate: 0.71, falseClosureRate: 0.07 },
  huzur: { volume: 88, fixRate: 0.61, onTimeRate: 0.5, falseClosureRate: 0.12 },
  "bhopal-uttar": { volume: 81, fixRate: 0.55, onTimeRate: 0.44, falseClosureRate: 0.16 },
  "bhopal-madhya": { volume: 69, fixRate: 0.48, onTimeRate: 0.36, falseClosureRate: 0.19 },
  "bhopal-dakshin-paschim": {
    volume: 77,
    fixRate: 0.83,
    onTimeRate: 0.76,
    falseClosureRate: 0.05,
  },
  berasia: { volume: 38, fixRate: 0.37, onTimeRate: 0.28, falseClosureRate: 0.21 },
};

const PHOTO_FOR: Record<CategoryId, PhotoKey[]> = {
  "garbage-dump": ["garbageTemple", "garbageMunicipal", "garbageBurning"],
  "bin-overflow": ["binOverflow", "binLitter"],
  "dead-animal": ["garbageMunicipal"],
  "road-damage": ["potholeBig", "potholeRoad", "potholeCity"],
  streetlight: ["streetlightPole"],
  "drain-blocked": ["drainOpen", "drainInlet", "drainAgra"],
  waterlogging: ["waterlogging1", "waterlogging2", "waterlogging3"],
  "water-supply": ["drainInlet"],
  "public-toilet": ["toiletBlock"],
  "stray-cattle": ["cattleRoad", "cattleVaranasi"],
  "construction-debris": ["debrisBag"],
  encroachment: ["cleanStreetHyd"],
};

const PROOF_PHOTOS: PhotoKey[] = ["cleanedStreet", "cleanStreetHyd", "municipalTruck"];

const NAMES = [
  "Ritu Ahirwar", "Salim Sheikh", "Pooja Malviya", "Arun Kushwaha", "Farhana Siddiqui",
  "Mahesh Yadav", "Kavita Sen", "Imran Khatri", "Deepak Nagar", "Shabana Qureshi",
  "Rekha Bhilala", "Naveen Uikey", "Asma Parveen", "Jitendra Rawat", "Sunita Chouhan",
  "Rakesh Vishwakarma", "Nafisa Khan", "Girish Namdeo", "Poonam Lodhi", "Sameer Dubey",
  "Vandana Patel", "Iqbal Mansuri", "Hemant Solanki", "Lata Barele", "Ashok Verma",
];

const TITLES: Partial<Record<CategoryId, string[]>> = {
  "garbage-dump": [
    "Waste dumped at the corner again",
    "Rubbish piling up on the empty plot",
    "People throwing garbage behind the shops",
  ],
  "bin-overflow": [
    "Bin has not been emptied for days",
    "Waste spilling out of the bin onto the road",
  ],
  "road-damage": [
    "Pothole in the middle of the road",
    "Road broken near the turning",
    "Footpath slabs broken and uneven",
  ],
  streetlight: ["Street light not working", "Whole lane is dark at night"],
  "drain-blocked": ["Drain blocked and overflowing", "Sewage backing up near the houses"],
  waterlogging: ["Water collects here after rain", "Road floods every time it rains"],
  "public-toilet": ["Public toilet not cleaned", "No water in the community toilet"],
  "stray-cattle": ["Cattle sitting on the road", "Stray dogs near the school gate"],
  "construction-debris": ["Building material left on the road", "Malba not cleared after work"],
  encroachment: ["Footpath blocked by stalls", "Shops spilling onto the road"],
  "water-supply": ["Dirty water coming in the supply", "No water supply since morning"],
  "dead-animal": ["Dead animal lying on the roadside"],
};

const LANDMARKS = [
  "near the kirana shop", "opposite the temple", "behind the bus stop", "near the school gate",
  "next to the community hall", "beside the water tank", "at the main crossing",
  "near the dispensary", "opposite the petrol pump", "behind the market",
];

function pick<T>(r: () => number, arr: readonly T[]): T {
  return arr[Math.floor(r() * arr.length)];
}

export function buildBackfillIssues(now: Date = new Date()): Issue[] {
  const out: Issue[] = [];
  const r = rng(20260829);
  let serial = 100;

  for (const ward of WARDS) {
    const profile = PROFILE[ward.constituencyId];
    if (!profile) continue;

    // Split the constituency's volume across its wards, with some spread.
    const wardCount = WARDS.filter((x) => x.constituencyId === ward.constituencyId).length;
    const count = Math.round((profile.volume / wardCount) * (0.75 + r() * 0.5));

    for (let n = 0; n < count; n++) {
      const category = pick(r, CATEGORIES).id;
      const def = CATEGORY_BY_ID[category];

      // Spread across the last year, weighted towards recent months.
      const ageHours = Math.round(Math.pow(r(), 1.7) * 24 * 330) + 60;
      const filedAt = new Date(now.getTime() - ageHours * 3600_000).toISOString();
      const dueAt = addHours(filedAt, def.slaHours);

      const fixed = r() < profile.fixRate;
      const onTime = r() < profile.onTimeRate;
      const falselyClosed = !fixed && r() < profile.falseClosureRate;

      let status: IssueStatus;
      if (fixed) status = "resolved";
      else if (falselyClosed) status = "rejected-reopened";
      else status = ageHours > def.slaHours ? "escalated" : "in-progress";

      const reporter = pick(r, NAMES);
      const officer = "Ward field team";
      const proof = photo(pick(r, PROOF_PHOTOS));

      const timeline: TimelineEvent[] = [
        {
          at: filedAt,
          kind: "filed",
          actor: reporter,
          actorRole: "citizen",
          note: "Complaint filed with a geotagged photograph.",
        },
        {
          at: addHours(filedAt, 0.02),
          kind: "routed",
          actor: "JanLink",
          actorRole: "system",
          note: `Routed to ${def.department.toUpperCase()}.`,
        },
      ];

      if (fixed) {
        const closeAt = onTime ? def.slaHours * 0.7 : def.slaHours * (1.4 + r() * 2);
        timeline.push({
          at: addHours(filedAt, closeAt),
          kind: "closure-claimed",
          actor: officer,
          actorRole: "officer",
          note: "Cleared and photographed from the same spot.",
          photo: proof,
        });
        timeline.push({
          at: addHours(filedAt, closeAt + 2),
          kind: "citizen-accepted",
          actor: reporter,
          actorRole: "citizen",
          note: "Confirmed fixed.",
        });
      } else if (falselyClosed) {
        timeline.push({
          at: addHours(filedAt, def.slaHours * 0.9),
          kind: "closure-claimed",
          actor: officer,
          actorRole: "officer",
          note: "Marked as resolved.",
          photo: proof,
        });
        timeline.push({
          at: addHours(filedAt, def.slaHours * 1.2),
          kind: "citizen-rejected",
          actor: reporter,
          actorRole: "citizen",
          note: "The problem is still there. The photo does not show this spot.",
        });
      }

      const ratio = ageHours / def.slaHours;
      const escalation = fixed ? 0 : ratio >= 5 ? 4 : ratio >= 3 ? 3 : ratio >= 2 ? 2 : ratio >= 1 ? 1 : 0;

      serial += 1 + Math.floor(r() * 4);

      out.push({
        id: `bf-${ward.id}-${n}`,
        publicId: `BPL-${new Date(filedAt).getFullYear()}-${String(serial).padStart(5, "0")}`,
        title: pick(r, TITLES[category] ?? [def.label]),
        description:
          "Reported from the JanLink app with a photograph and the nearest landmark.",
        category,
        department: def.department,
        photo: photo(pick(r, PHOTO_FOR[category])),
        proofPhoto: fixed || falselyClosed ? proof : undefined,
        landmark: `${ward.name}, ${pick(r, LANDMARKS)}`,
        wardId: ward.id,
        constituencyId: ward.constituencyId,
        reportedBy: reporter,
        filedAt,
        dueAt,
        status,
        escalation: escalation as Issue["escalation"],
        upvotes: Math.floor(r() * 40),
        timeline: timeline.sort((a, b) => +new Date(a.at) - +new Date(b.at)),
        triage: {
          confidence: 0.8 + r() * 0.19,
          reason: "Backfilled record.",
          severity: "routine",
          source: "fallback",
        },
      });
    }
  }

  return out;
}
