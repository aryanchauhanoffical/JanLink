import type { Constituency, Officer, Ward } from "./types";

/**
 * Geography is real: Bhopal's seven assembly constituencies and locality names
 * that exist on the ground. Everything attached to them here is not.
 *
 * Representatives are FICTIONAL people. We deliberately did not attach invented
 * performance numbers to real elected officials, because a synthetic scorecard
 * with a real name on it is a smear, not a demo. See /honesty.
 */

export const CITY = {
  city: "Bhopal",
  state: "Madhya Pradesh",
  municipalBody: "Bhopal Municipal Corporation",
  municipalBodyShort: "BMC",
};

const w = (
  number: number,
  name: string,
  constituencyId: string,
  population: number,
): Ward => ({
  id: `w-${number}`,
  number,
  name,
  constituencyId,
  population,
});

export const WARDS: Ward[] = [
  // Narela
  w(52, "Ashoka Garden", "narela", 31480),
  w(53, "Ayodhya Nagar", "narela", 28115),
  w(54, "Awadhpuri", "narela", 24960),
  w(55, "Anna Nagar", "narela", 19240),
  w(56, "Nishatpura", "narela", 33702),
  // Govindpura
  w(61, "Piplani", "govindpura", 27305),
  w(62, "Barkheda Pathani", "govindpura", 22890),
  w(63, "Sonagiri", "govindpura", 18447),
  w(64, "Indrapuri", "govindpura", 25631),
  // Huzur
  w(80, "Kolar Sarvadharm", "huzur", 34120),
  w(81, "Bagsewaniya", "huzur", 29874),
  w(82, "Misrod", "huzur", 21055),
  w(83, "Katara Hills", "huzur", 17690),
  // Bhopal Uttar
  w(21, "Jehangirabad", "bhopal-uttar", 30218),
  w(22, "Ibrahimpura", "bhopal-uttar", 23440),
  w(23, "Shahjahanabad", "bhopal-uttar", 26905),
  // Bhopal Madhya
  w(31, "Aishbagh", "bhopal-madhya", 28760),
  w(32, "Jinsi", "bhopal-madhya", 20115),
  w(33, "Ibrahimganj", "bhopal-madhya", 22380),
  // Bhopal Dakshin-Paschim
  w(41, "Shahpura", "bhopal-dakshin-paschim", 26440),
  w(42, "Chuna Bhatti", "bhopal-dakshin-paschim", 24018),
  w(43, "Arera Colony", "bhopal-dakshin-paschim", 21762),
  w(44, "Sant Hirdaram Nagar", "bhopal-dakshin-paschim", 30990),
  // Berasia
  w(1, "Berasia Nagar", "berasia", 18320),
  w(2, "Parvalia Sadak", "berasia", 12475),
];

export const CONSTITUENCIES: Constituency[] = [
  {
    id: "narela",
    name: "Narela",
    ...CITY,
    wards: ["w-52", "w-53", "w-54", "w-55", "w-56"],
    representative: {
      name: "Sudha Raghuvanshi",
      nameHi: "सुधा रघुवंशी",
      party: "nvm",
      since: 2023,
      officeAddress: "MLA Office, Ayodhya Bypass Road, Bhopal 462041",
      phone: "0755-2XXXXX1",
      photoSeed: "rep-narela",
    },
  },
  {
    id: "govindpura",
    name: "Govindpura",
    ...CITY,
    wards: ["w-61", "w-62", "w-63", "w-64"],
    representative: {
      name: "Devendra Bhalse",
      nameHi: "देवेंद्र भालसे",
      party: "plp",
      since: 2018,
      officeAddress: "MLA Office, Piplani Main Road, Bhopal 462021",
      phone: "0755-2XXXXX2",
      photoSeed: "rep-govindpura",
    },
  },
  {
    id: "huzur",
    name: "Huzur",
    ...CITY,
    wards: ["w-80", "w-81", "w-82", "w-83"],
    representative: {
      name: "Meenakshi Parmar",
      nameHi: "मीनाक्षी परमार",
      party: "nvm",
      since: 2023,
      officeAddress: "MLA Office, Kolar Road, Bhopal 462042",
      phone: "0755-2XXXXX3",
      photoSeed: "rep-huzur",
    },
  },
  {
    id: "bhopal-uttar",
    name: "Bhopal Uttar",
    ...CITY,
    wards: ["w-21", "w-22", "w-23"],
    representative: {
      name: "Firoz Qureshi",
      nameHi: "फ़िरोज़ क़ुरैशी",
      party: "jsd",
      since: 2018,
      officeAddress: "MLA Office, Jehangirabad, Bhopal 462008",
      phone: "0755-2XXXXX4",
      photoSeed: "rep-uttar",
    },
  },
  {
    id: "bhopal-madhya",
    name: "Bhopal Madhya",
    ...CITY,
    wards: ["w-31", "w-32", "w-33"],
    representative: {
      name: "Nusrat Bano",
      nameHi: "नुसरत बानो",
      party: "jsd",
      since: 2023,
      officeAddress: "MLA Office, Aishbagh Road, Bhopal 462010",
      phone: "0755-2XXXXX5",
      photoSeed: "rep-madhya",
    },
  },
  {
    id: "bhopal-dakshin-paschim",
    name: "Bhopal Dakshin-Paschim",
    ...CITY,
    wards: ["w-41", "w-42", "w-43", "w-44"],
    representative: {
      name: "Ajay Kushwaha",
      nameHi: "अजय कुशवाहा",
      party: "sm",
      since: 2023,
      officeAddress: "MLA Office, Shahpura, Bhopal 462039",
      phone: "0755-2XXXXX6",
      photoSeed: "rep-dakshin",
    },
  },
  {
    id: "berasia",
    name: "Berasia",
    ...CITY,
    wards: ["w-1", "w-2"],
    representative: {
      name: "Ramkishore Ahirwar",
      nameHi: "रामकिशोर अहिरवार",
      party: "plp",
      since: 2018,
      officeAddress: "MLA Office, Berasia Tehsil, Bhopal 463106",
      phone: "0755-2XXXXX7",
      photoSeed: "rep-berasia",
    },
  },
];

export const WARD_BY_ID = Object.fromEntries(WARDS.map((x) => [x.id, x])) as Record<
  string,
  Ward
>;

export const CONSTITUENCY_BY_ID = Object.fromEntries(
  CONSTITUENCIES.map((x) => [x.id, x]),
) as Record<string, Constituency>;

export function wardsOf(constituencyId: string): Ward[] {
  return WARDS.filter((x) => x.constituencyId === constituencyId);
}

export function wardLabel(wardId: string): string {
  const ward = WARD_BY_ID[wardId];
  if (!ward) return "Unknown ward";
  return `Ward ${ward.number}, ${ward.name}`;
}

/**
 * PIN code to ward. Real Bhopal PIN codes, synthetic ward mapping. In production
 * this would be a boundary lookup against the ULB's ward shapefile, which is
 * why the UI always lets the citizen correct whatever we guessed.
 */
export const PIN_TO_WARDS: Record<string, string[]> = {
  "462041": ["w-53", "w-54", "w-52"],
  "462022": ["w-52", "w-56"],
  "462021": ["w-61", "w-62", "w-64"],
  "462023": ["w-63", "w-61"],
  "462042": ["w-80", "w-81"],
  "462047": ["w-82", "w-83"],
  "462008": ["w-21", "w-22"],
  "462001": ["w-23", "w-32"],
  "462010": ["w-31", "w-33"],
  "462039": ["w-41", "w-42"],
  "462016": ["w-43", "w-41"],
  "462030": ["w-44"],
  "463106": ["w-1", "w-2"],
};

export const OFFICERS: Officer[] = [
  {
    id: "off-1",
    name: "R. K. Bhilala",
    designation: "Sanitary Inspector",
    department: "swm",
    wardIds: ["w-52", "w-53", "w-54"],
  },
  {
    id: "off-2",
    name: "Shabana Ansari",
    designation: "Junior Engineer",
    department: "roads",
    wardIds: ["w-52", "w-53", "w-54", "w-55", "w-56"],
  },
  {
    id: "off-3",
    name: "Praveen Malviya",
    designation: "Line Superintendent",
    department: "streetlight",
    wardIds: ["w-52", "w-53", "w-54", "w-55", "w-56"],
  },
];
