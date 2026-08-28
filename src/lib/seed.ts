import { CATEGORY_BY_ID } from "./catalog";
import { photo } from "./photos";
import { addHours } from "./sla";
import type { CategoryId, Issue, IssueStatus, TimelineEvent } from "./types";

/**
 * Seeded complaints.
 *
 * Everything here is synthetic, but it is not random: the set is composed to
 * show the four outcomes that matter, because a feed of uniformly happy tickets
 * would hide the exact failure this product exists to fix.
 *
 *   1. the good path       filed, fixed with proof, citizen accepted
 *   2. the false closure   department closed it, citizen rejected the proof
 *   3. the slow burn       nobody acted, the ladder climbed on its own
 *   4. the live one        clock still running, reviewer can act on it now
 *
 * Times are generated relative to `now` so the clocks are always live.
 */

let counter = 4800;
function nextPublicId(year: number): string {
  counter += Math.floor(1 + Math.random() * 7);
  return `BPL-${year}-${String(counter).padStart(5, "0")}`;
}

interface SeedSpec {
  title: string;
  description: string;
  category: CategoryId;
  photoKey: Parameters<typeof photo>[0];
  landmark: string;
  wardId: string;
  constituencyId: string;
  reportedBy: string;
  /** Hours before `now` that this was filed. */
  filedHoursAgo: number;
  status: IssueStatus;
  upvotes: number;
  /** Overrides for the richer hand-written stories. */
  proofPhotoKey?: Parameters<typeof photo>[0];
  mergedReports?: number;
  reportedByYou?: boolean;
  severity?: "routine" | "urgent" | "hazard";
}

const SPECS: SeedSpec[] = [
  // ---------------------------------------------------------------- Ward 53
  {
    title: "Garbage dumped on the vacant plot behind Phase 2",
    description:
      "People have been dumping household waste on the empty plot for three weeks. It is right behind the children's park and the smell reaches the houses. Dogs pull the bags apart every morning.",
    category: "garbage-dump",
    photoKey: "garbageTemple",
    landmark: "Vacant plot behind Ayodhya Nagar Phase 2 park",
    wardId: "w-53",
    constituencyId: "narela",
    reportedBy: "Ritu Ahirwar",
    filedHoursAgo: 214,
    status: "escalated",
    upvotes: 47,
    proofPhotoKey: "cleanStreetHyd",
    severity: "urgent",
  },
  {
    title: "Bin outside the vegetable market has not been emptied",
    description:
      "The bin near the sabzi mandi gate is full since Sunday and waste is spilling onto the road where people walk.",
    category: "bin-overflow",
    photoKey: "binOverflow",
    landmark: "Sabzi mandi gate, Ayodhya Nagar main road",
    wardId: "w-53",
    constituencyId: "narela",
    reportedBy: "Salim Sheikh",
    filedHoursAgo: 20,
    status: "resolved",
    upvotes: 12,
    proofPhotoKey: "cleanedStreet",
  },
  {
    title: "Street light out for the whole stretch near the school",
    description:
      "Four poles between the school gate and the water tank are dark. Girls coming back from evening tuition have to walk in the dark.",
    category: "streetlight",
    photoKey: "streetlightPole",
    landmark: "Between Govt. School gate and the overhead water tank",
    wardId: "w-53",
    constituencyId: "narela",
    reportedBy: "Farhana Siddiqui",
    filedHoursAgo: 6,
    status: "assigned",
    upvotes: 23,
    severity: "urgent",
  },
  {
    title: "Drain overflowing across the road near the clinic",
    description:
      "Sewage is coming up out of the drain and flowing across the road. It has been like this since yesterday night and people have to walk through it.",
    category: "drain-blocked",
    photoKey: "drainOpen",
    landmark: "Opposite Jan Aushadhi clinic, Ayodhya Nagar",
    wardId: "w-53",
    constituencyId: "narela",
    reportedBy: "Deepak Nagar",
    filedHoursAgo: 21,
    status: "resolved-claimed",
    upvotes: 31,
    proofPhotoKey: "municipalTruck",
    severity: "hazard",
  },
  {
    title: "Water stands here every time it rains",
    description:
      "The whole junction fills up after twenty minutes of rain. Two-wheelers cannot cross and the water enters the ground floor shops.",
    category: "waterlogging",
    photoKey: "waterlogging1",
    landmark: "Ayodhya Nagar Phase 1 junction",
    wardId: "w-53",
    constituencyId: "narela",
    reportedBy: "Kavita Sen",
    filedHoursAgo: 52,
    status: "in-progress",
    upvotes: 64,
    mergedReports: 12,
    severity: "urgent",
  },
  {
    title: "Malba left on the road after the house construction",
    description:
      "Sand and broken bricks have been lying on half the road for two weeks after a house was built. Cars have to go on the wrong side.",
    category: "construction-debris",
    photoKey: "debrisBag",
    landmark: "Street 7, near the corner kirana shop",
    wardId: "w-53",
    constituencyId: "narela",
    reportedBy: "Arun Kushwaha",
    filedHoursAgo: 96,
    status: "escalated",
    upvotes: 18,
  },

  // ---------------------------------------------------------------- Ward 54
  {
    title: "Deep pothole at the Awadhpuri crossing",
    description:
      "There is a pit in the middle of the crossing that has been growing since the monsoon. A scooter fell in it last week.",
    category: "road-damage",
    photoKey: "potholeBig",
    landmark: "Awadhpuri crossing, near the petrol pump",
    wardId: "w-54",
    constituencyId: "narela",
    reportedBy: "Mahesh Yadav",
    filedHoursAgo: 640,
    status: "escalated",
    upvotes: 88,
    mergedReports: 7,
    severity: "hazard",
  },
  {
    title: "Cattle sitting on the main road at night",
    description:
      "Eight or nine cattle sit on the road after dark. There are no reflectors and it is completely dark there.",
    category: "stray-cattle",
    photoKey: "cattleRoad",
    landmark: "Awadhpuri main road, near the temple",
    wardId: "w-54",
    constituencyId: "narela",
    reportedBy: "Pooja Malviya",
    filedHoursAgo: 30,
    status: "in-progress",
    upvotes: 29,
  },
  {
    title: "Community toilet has no water since Friday",
    description:
      "The community toilet block is unusable. There is no water in the tank and the caretaker says nobody has come to fill it.",
    category: "public-toilet",
    photoKey: "toiletBlock",
    landmark: "Community toilet block, Awadhpuri Sector B",
    wardId: "w-54",
    constituencyId: "narela",
    reportedBy: "Shabana Ansari",
    filedHoursAgo: 40,
    status: "rejected-reopened",
    upvotes: 21,
    proofPhotoKey: "toiletBlock",
  },

  // ---------------------------------------------------------------- Ward 52
  {
    title: "Garbage vehicle has not come to this lane for six days",
    description:
      "The collection vehicle stopped coming into our lane. Everyone has started throwing waste at the corner instead.",
    category: "garbage-dump",
    photoKey: "garbageMunicipal",
    landmark: "Lane 4, Ashoka Garden, behind the dispensary",
    wardId: "w-52",
    constituencyId: "narela",
    reportedBy: "Imran Khatri",
    filedHoursAgo: 144,
    status: "escalated",
    upvotes: 55,
    mergedReports: 4,
  },
  {
    title: "Road broken outside the dispensary gate",
    description:
      "The road in front of the dispensary has broken up completely. Ambulances have to slow to walking speed.",
    category: "road-damage",
    photoKey: "potholeRoad",
    landmark: "Ashoka Garden dispensary gate",
    wardId: "w-52",
    constituencyId: "narela",
    reportedBy: "Ritu Ahirwar",
    filedHoursAgo: 300,
    status: "in-progress",
    upvotes: 34,
  },
  {
    title: "Bin near the bus stop is overflowing again",
    description: "Same bin, same problem as last month. It fills up by Tuesday every week.",
    category: "bin-overflow",
    photoKey: "binLitter",
    landmark: "Ashoka Garden bus stop",
    wardId: "w-52",
    constituencyId: "narela",
    reportedBy: "Salim Sheikh",
    filedHoursAgo: 9,
    status: "assigned",
    upvotes: 8,
  },

  // ---------------------------------------------------------------- Ward 56
  {
    title: "Burning waste at the Nishatpura dump every evening",
    description:
      "Somebody sets the waste pile on fire around 7 pm. The smoke comes straight into the houses and the children start coughing.",
    category: "garbage-dump",
    photoKey: "garbageBurning",
    landmark: "Open ground, Nishatpura, near the railway wall",
    wardId: "w-56",
    constituencyId: "narela",
    reportedBy: "Kavita Sen",
    filedHoursAgo: 70,
    status: "escalated",
    upvotes: 102,
    mergedReports: 19,
    severity: "hazard",
  },
  {
    title: "Water logged outside the primary school gate",
    description:
      "Children have to wade through knee-deep water to reach the school gate after rain.",
    category: "waterlogging",
    photoKey: "waterlogging2",
    landmark: "Primary school gate, Nishatpura",
    wardId: "w-56",
    constituencyId: "narela",
    reportedBy: "Mahesh Yadav",
    filedHoursAgo: 18,
    status: "filed",
    upvotes: 15,
    severity: "urgent",
  },

  // ------------------------------------------------- other constituencies
  {
    title: "Pothole on the Piplani service road",
    description: "A wide pit on the service road, right where vehicles merge.",
    category: "road-damage",
    photoKey: "potholeCity",
    landmark: "Piplani service road, near BHEL gate 3",
    wardId: "w-61",
    constituencyId: "govindpura",
    reportedBy: "Devendra Bhalse",
    filedHoursAgo: 190,
    status: "resolved",
    upvotes: 26,
    proofPhotoKey: "cleanedStreet",
  },
  {
    title: "Bin not lifted near the Barkheda market",
    description: "The market bin has not been lifted for four days.",
    category: "bin-overflow",
    photoKey: "binOverflow",
    landmark: "Barkheda Pathani market",
    wardId: "w-62",
    constituencyId: "govindpura",
    reportedBy: "Pooja Malviya",
    filedHoursAgo: 14,
    status: "resolved",
    upvotes: 9,
    proofPhotoKey: "cleanStreetHyd",
  },
  {
    title: "Street light out on the Kolar approach road",
    description: "A long dark stretch on the approach road with fast traffic.",
    category: "streetlight",
    photoKey: "streetlightPole",
    landmark: "Kolar approach road, near Sarvadharm gate",
    wardId: "w-80",
    constituencyId: "huzur",
    reportedBy: "Arun Kushwaha",
    filedHoursAgo: 62,
    status: "escalated",
    upvotes: 41,
  },
  {
    title: "Sewage flowing into the drain near the houses",
    description: "The drain has backed up and the water is standing outside the gates.",
    category: "drain-blocked",
    photoKey: "drainAgra",
    landmark: "Bagsewaniya, near the community hall",
    wardId: "w-81",
    constituencyId: "huzur",
    reportedBy: "Imran Khatri",
    filedHoursAgo: 33,
    status: "in-progress",
    upvotes: 17,
  },
  {
    title: "Cattle blocking the Jehangirabad market road",
    description: "Cattle sit across the market road and buses cannot pass.",
    category: "stray-cattle",
    photoKey: "cattleVaranasi",
    landmark: "Jehangirabad market road",
    wardId: "w-21",
    constituencyId: "bhopal-uttar",
    reportedBy: "Farhana Siddiqui",
    filedHoursAgo: 80,
    status: "resolved",
    upvotes: 22,
    proofPhotoKey: "cleanStreetHyd",
  },
  {
    title: "Waterlogging outside the Aishbagh stadium wall",
    description: "Water collects along the stadium wall and does not drain for days.",
    category: "waterlogging",
    photoKey: "waterlogging3",
    landmark: "Aishbagh stadium wall",
    wardId: "w-31",
    constituencyId: "bhopal-madhya",
    reportedBy: "Deepak Nagar",
    filedHoursAgo: 120,
    status: "escalated",
    upvotes: 38,
  },
  {
    title: "Debris left after the drain repair at Shahpura",
    description: "The team dug up the drain, repaired it, and left the mud on the footpath.",
    category: "construction-debris",
    photoKey: "debrisBag",
    landmark: "Shahpura E-2, near the park gate",
    wardId: "w-41",
    constituencyId: "bhopal-dakshin-paschim",
    reportedBy: "Kavita Sen",
    filedHoursAgo: 50,
    status: "resolved",
    upvotes: 11,
    proofPhotoKey: "cleanedStreet",
  },
  {
    title: "Footpath taken over by parked vehicles",
    description:
      "The footpath outside the shops is fully parked over, so people walk on the road.",
    category: "encroachment",
    photoKey: "cleanStreetHyd",
    landmark: "Chuna Bhatti main market",
    wardId: "w-42",
    constituencyId: "bhopal-dakshin-paschim",
    reportedBy: "Salim Sheikh",
    filedHoursAgo: 210,
    status: "filed",
    upvotes: 13,
  },
  {
    title: "Garbage piled at the Berasia bus stand corner",
    description: "The corner near the bus stand has become a permanent dumping spot.",
    category: "garbage-dump",
    photoKey: "garbageTemple",
    landmark: "Berasia bus stand, west corner",
    wardId: "w-1",
    constituencyId: "berasia",
    reportedBy: "Ritu Ahirwar",
    filedHoursAgo: 260,
    status: "escalated",
    upvotes: 44,
  },
];

const OFFICER_BY_DEPT: Record<string, string> = {
  swm: "R. K. Bhilala, Sanitary Inspector",
  sanitation: "R. K. Bhilala, Sanitary Inspector",
  roads: "Shabana Ansari, Junior Engineer",
  streetlight: "Praveen Malviya, Line Superintendent",
  sewerage: "N. S. Thakur, Assistant Engineer",
  stormwater: "N. S. Thakur, Assistant Engineer",
  water: "Anil Rathore, Sub Engineer",
  veterinary: "Dr. Sarita Uikey, Veterinary Officer",
  enforcement: "Vikas Chouhan, Enforcement Officer",
};

/** Builds the timeline that matches the declared end state. */
function buildTimeline(spec: SeedSpec, filedAt: string, dueAt: string): TimelineEvent[] {
  const def = CATEGORY_BY_ID[spec.category];
  const officer = OFFICER_BY_DEPT[def.department];
  const sla = def.slaHours;
  const t: TimelineEvent[] = [
    {
      at: filedAt,
      kind: "filed",
      actor: spec.reportedBy,
      actorRole: "citizen",
      note: "Complaint filed with a geotagged photograph.",
      photo: photo(spec.photoKey),
    },
    {
      at: addHours(filedAt, 0.02),
      kind: "routed",
      actor: "JanLink",
      actorRole: "system",
      note: `Read the photo and routed it to ${def.department.toUpperCase()} without asking the citizen to pick a department.`,
    },
  ];

  const assign = (h: number) =>
    t.push({
      at: addHours(filedAt, h),
      kind: "assigned",
      actor: officer,
      actorRole: "officer",
      note: "Acknowledged and added to the ward round.",
    });

  const start = (h: number) =>
    t.push({
      at: addHours(filedAt, h),
      kind: "started",
      actor: officer,
      actorRole: "officer",
      note: "Field team dispatched.",
    });

  const breach = (h: number, level: number, to: string) => {
    t.push({
      at: addHours(filedAt, h),
      kind: "sla-breached",
      actor: "JanLink",
      actorRole: "system",
      note: "The promised window passed with no fix on record.",
    });
    t.push({
      at: addHours(filedAt, h + 0.05),
      kind: "escalated",
      actor: "JanLink",
      actorRole: "system",
      note: `Escalated automatically to the ${to}.`,
    });
    void level;
  };

  switch (spec.status) {
    case "filed":
      break;

    case "assigned":
      assign(0.6);
      break;

    case "in-progress":
      assign(0.5);
      start(Math.min(spec.filedHoursAgo * 0.5, sla * 0.8));
      if (spec.filedHoursAgo > sla) breach(sla, 1, "zonal officer");
      break;

    case "resolved-claimed":
      assign(0.4);
      start(sla * 0.4);
      t.push({
        at: addHours(filedAt, spec.filedHoursAgo - 3),
        kind: "closure-claimed",
        actor: officer,
        actorRole: "officer",
        note: "Marked as cleared, with a photograph from the site.",
        photo: spec.proofPhotoKey ? photo(spec.proofPhotoKey) : undefined,
      });
      break;

    case "resolved":
      assign(0.4);
      start(sla * 0.3);
      t.push({
        at: addHours(filedAt, sla * 0.7),
        kind: "closure-claimed",
        actor: officer,
        actorRole: "officer",
        note: "Cleared and photographed from the same spot.",
        photo: spec.proofPhotoKey ? photo(spec.proofPhotoKey) : undefined,
      });
      t.push({
        at: addHours(filedAt, sla * 0.8),
        kind: "citizen-accepted",
        actor: spec.reportedBy,
        actorRole: "citizen",
        note: "Confirmed fixed. The complaint closes only on this line.",
      });
      break;

    case "rejected-reopened":
      assign(0.5);
      start(sla * 0.5);
      t.push({
        at: addHours(filedAt, sla * 0.9),
        kind: "closure-claimed",
        actor: officer,
        actorRole: "officer",
        note: "Marked as resolved.",
        photo: spec.proofPhotoKey ? photo(spec.proofPhotoKey) : undefined,
      });
      t.push({
        at: addHours(filedAt, sla * 1.1),
        kind: "citizen-rejected",
        actor: spec.reportedBy,
        actorRole: "citizen",
        note: "The proof photo shows a different corner. The problem is still there.",
      });
      t.push({
        at: addHours(filedAt, sla * 1.15),
        kind: "escalated",
        actor: "JanLink",
        actorRole: "system",
        note: "A rejected closure escalates immediately. It does not restart the clock.",
      });
      break;

    case "escalated": {
      assign(0.6);
      const ratio = spec.filedHoursAgo / sla;
      breach(sla, 1, "zonal officer");
      if (ratio >= 2) breach(sla * 2, 2, "Commissioner's grievance cell");
      if (ratio >= 3)
        t.push({
          at: addHours(filedAt, sla * 3),
          kind: "escalated",
          actor: "JanLink",
          actorRole: "system",
          note: "Flagged to the MLA constituency office and published on the ward report card.",
        });
      break;
    }
  }

  void dueAt;
  return t.sort((a, b) => +new Date(a.at) - +new Date(b.at));
}

function escalationFor(spec: SeedSpec, sla: number): Issue["escalation"] {
  if (spec.status === "resolved") return 0;
  const ratio = spec.filedHoursAgo / sla;
  if (spec.status === "rejected-reopened") return 1;
  if (ratio >= 5) return 4;
  if (ratio >= 3) return 3;
  if (ratio >= 2) return 2;
  if (ratio >= 1) return 1;
  return 0;
}

export function buildSeedIssues(now: Date = new Date()): Issue[] {
  counter = 4800;
  return SPECS.map((spec, index) => {
    const def = CATEGORY_BY_ID[spec.category];
    const filedAt = new Date(now.getTime() - spec.filedHoursAgo * 3600_000).toISOString();
    const dueAt = addHours(filedAt, def.slaHours);
    return {
      id: `seed-${index}`,
      publicId: nextPublicId(new Date(filedAt).getFullYear()),
      title: spec.title,
      description: spec.description,
      category: spec.category,
      department: def.department,
      photo: photo(spec.photoKey),
      proofPhoto: spec.proofPhotoKey ? photo(spec.proofPhotoKey) : undefined,
      landmark: spec.landmark,
      wardId: spec.wardId,
      constituencyId: spec.constituencyId,
      reportedBy: spec.reportedBy,
      reportedByYou: spec.reportedByYou,
      filedAt,
      dueAt,
      status: spec.status,
      escalation: escalationFor(spec, def.slaHours),
      upvotes: spec.upvotes,
      mergedReports: spec.mergedReports,
      timeline: buildTimeline(spec, filedAt, dueAt),
      triage: {
        confidence: 0.9,
        reason: "Seeded record.",
        severity: spec.severity ?? "routine",
        source: "fallback",
      },
    } satisfies Issue;
  });
}
