import type { Party, PartyId } from "./types";

/**
 * INVENTED POLITICAL PARTIES.
 *
 * The point this product makes is about a role, not about any real party or any
 * real politician. Attaching a synthetic record of failure to a real party's
 * symbol and a real MLA's face would be a smear dressed up as a demo, so every
 * party and every representative in this build is fictional. The symbols are
 * drawn here rather than borrowed for the same reason.
 *
 * The metaphor is the real thing: on a ballot unit you press a button next to a
 * symbol, and the person that symbol elects is answerable for your street.
 */
export const PARTIES: Record<PartyId, Party> = {
  nvm: {
    id: "nvm",
    name: "Nagrik Vikas Manch",
    nameHi: "नागरिक विकास मंच",
    abbr: "NVM",
    symbol: "lamp",
    symbolLabel: "Lamp",
  },
  jsd: {
    id: "jsd",
    name: "Jan Samta Dal",
    nameHi: "जन समता दल",
    abbr: "JSD",
    symbol: "pot",
    symbolLabel: "Water pot",
  },
  plp: {
    id: "plp",
    name: "Pragati Lok Party",
    nameHi: "प्रगति लोक पार्टी",
    abbr: "PLP",
    symbol: "wheel",
    symbolLabel: "Wheel",
  },
  sm: {
    id: "sm",
    name: "Sanyukt Morcha",
    nameHi: "संयुक्त मोर्चा",
    abbr: "SM",
    symbol: "tree",
    symbolLabel: "Tree",
  },
  ind: {
    id: "ind",
    name: "Independent",
    nameHi: "निर्दलीय",
    abbr: "IND",
    symbol: "star",
    symbolLabel: "Star",
  },
};

export function partyOf(id: PartyId): Party {
  return PARTIES[id];
}

/**
 * Generated, non-photographic portraits. No real person's face is used, and
 * none of these people exist.
 *
 * The files are vendored into /public rather than fetched from the avatar API
 * at runtime. The representative's face is the single most important image in
 * this product, and it is not going to depend on a third-party service being
 * up on the day somebody reviews this. Generated once with DiceBear
 * (github.com/dicebear/dicebear, "notionists" set, CC0).
 */
export function portraitUrl(seed: string): string {
  return `/reps/${seed}.svg`;
}
