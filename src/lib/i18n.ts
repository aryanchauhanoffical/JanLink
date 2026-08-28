export type Lang = "en" | "hi";

export const LANGS: { id: Lang; label: string; native: string }[] = [
  { id: "en", label: "English", native: "English" },
  { id: "hi", label: "Hindi", native: "हिन्दी" },
];

/**
 * Every string the citizen journey shows. Kept as one flat dictionary rather
 * than nested namespaces because the surface is small and a flat map makes a
 * missing translation obvious at a glance.
 */
export const STRINGS = {
  appName: { en: "JanLink", hi: "जनलिंक" },
  tagline: {
    en: "One photo. The right department. A clock everyone can see.",
    hi: "एक फ़ोटो। सही विभाग। एक घड़ी जो सबको दिखे।",
  },

  navReport: { en: "Report", hi: "शिकायत करें" },
  navFeed: { en: "Ward feed", hi: "वार्ड फ़ीड" },
  navMine: { en: "My complaints", hi: "मेरी शिकायतें" },
  navScorecard: { en: "Report card", hi: "रिपोर्ट कार्ड" },

  // Onboarding
  chooseArea: { en: "Where do you live?", hi: "आप कहाँ रहते हैं?" },
  chooseAreaHelp: {
    en: "We need this once, to know which ward officer is responsible for you.",
    hi: "यह एक बार चाहिए, ताकि पता चले कौन वार्ड अधिकारी आपके लिए ज़िम्मेदार है।",
  },
  pinCode: { en: "PIN code", hi: "पिन कोड" },
  pinCodeHelp: { en: "Six digits, printed on your electricity bill.", hi: "छह अंक, बिजली बिल पर लिखे होते हैं।" },
  yourWard: { en: "Your ward", hi: "आपका वार्ड" },
  yourName: { en: "Your name", hi: "आपका नाम" },
  mobile: { en: "Mobile number", hi: "मोबाइल नंबर" },
  sendOtp: { en: "Send OTP", hi: "ओटीपी भेजें" },
  enterOtp: { en: "Enter the 6-digit OTP", hi: "6 अंकों का ओटीपी डालें" },
  verify: { en: "Verify", hi: "सत्यापित करें" },
  continue: { en: "Continue", hi: "आगे बढ़ें" },
  back: { en: "Back", hi: "पीछे" },

  // Report flow
  reportTitle: { en: "Report a problem", hi: "समस्या दर्ज करें" },
  stepPhoto: { en: "Photo", hi: "फ़ोटो" },
  stepDetails: { en: "Details", hi: "विवरण" },
  stepConfirm: { en: "Confirm", hi: "पुष्टि" },
  takePhoto: { en: "Take a photo", hi: "फ़ोटो लें" },
  choosePhoto: { en: "Choose from gallery", hi: "गैलरी से चुनें" },
  photoHelp: {
    en: "Stand where the problem is. The photo is the complaint.",
    hi: "समस्या के पास खड़े होकर फ़ोटो लें। फ़ोटो ही शिकायत है।",
  },
  describeIt: { en: "Say what is wrong", hi: "बताइए क्या दिक्कत है" },
  describeHelp: {
    en: "In your own words, in any language. You can also speak instead of typing.",
    hi: "अपने शब्दों में, किसी भी भाषा में। बोलकर भी बता सकते हैं।",
  },
  speak: { en: "Speak instead", hi: "बोलकर बताएँ" },
  listening: { en: "Listening", hi: "सुन रहे हैं" },
  landmark: { en: "Nearest landmark", hi: "पास की पहचान" },
  landmarkHelp: {
    en: "A shop, temple, school or bus stop the field team will recognise.",
    hi: "दुकान, मंदिर, स्कूल या बस स्टॉप जो टीम पहचान ले।",
  },
  submit: { en: "File the complaint", hi: "शिकायत दर्ज करें" },

  // Triage
  weThink: { en: "What we understood", hi: "हमने यह समझा" },
  thisGoesTo: { en: "This goes to", hi: "यह जाएगा" },
  mustFixBy: { en: "Must be fixed by", hi: "इस समय तक ठीक होना चाहिए" },
  notRight: { en: "Not right? Change it", hi: "ग़लत है? बदलें" },
  reading: { en: "Reading your photo", hi: "आपकी फ़ोटो पढ़ रहे हैं" },

  // Tracking
  trackTitle: { en: "Your complaint", hi: "आपकी शिकायत" },
  complaintNo: { en: "Complaint number", hi: "शिकायत संख्या" },
  timeLeft: { en: "Time left", hi: "बचा समय" },
  overdue: { en: "Overdue", hi: "समय बीत गया" },
  whoHasIt: { en: "Who has it now", hi: "अभी किसके पास है" },
  escalationLadder: { en: "What happens if nobody acts", hi: "अगर कोई कार्रवाई न हो तो" },
  wasItFixed: { en: "Was it actually fixed?", hi: "क्या वाकई ठीक हुआ?" },
  yesFixed: { en: "Yes, it is fixed", hi: "हाँ, ठीक हो गया" },
  noNotFixed: { en: "No, it is not fixed", hi: "नहीं, ठीक नहीं हुआ" },
  proofPhoto: { en: "Photo the department sent as proof", hi: "विभाग द्वारा भेजा गया प्रमाण" },
  reopened: {
    en: "Reopened. It is now with the next officer up.",
    hi: "फिर से खोला गया। अब यह अगले अधिकारी के पास है।",
  },

  // Feed
  feedTitle: { en: "Reported near you", hi: "आपके पास दर्ज" },
  allCategories: { en: "Everything", hi: "सभी" },
  meToo: { en: "This affects me too", hi: "मुझे भी परेशानी है" },
  filters: { en: "Filter", hi: "छाँटें" },
  noIssues: { en: "Nothing reported here yet.", hi: "यहाँ अभी कुछ दर्ज नहीं है।" },
  beFirst: { en: "Be the first to report something.", hi: "सबसे पहले आप दर्ज करें।" },

  // Scorecard
  scorecardTitle: { en: "Ward report card", hi: "वार्ड रिपोर्ट कार्ड" },
  resolutionRate: { en: "Complaints actually fixed", hi: "वास्तव में हल हुईं" },
  medianTime: { en: "Typical time to fix", hi: "ठीक होने का सामान्य समय" },
  lateCount: { en: "Past the deadline", hi: "समय सीमा पार" },
  falseClosures: { en: "Closed without fixing", hi: "बिना ठीक किए बंद" },
  yourRepresentative: { en: "Your MLA", hi: "आपके विधायक" },


  // Report flow, wired
  photographTheProblem: { en: "Photograph the problem", hi: "समस्या की फ़ोटो लें" },
  photographLead: {
    en: "Stand where the problem is. The photograph is the complaint, and it is what the department has to match when they say it is fixed.",
    hi: "समस्या के पास खड़े होकर फ़ोटो लें। यही फ़ोटो आपकी शिकायत है, और ठीक होने का दावा करते समय विभाग को इसी से मिलान करना होगा।",
  },
  sayWhatIsWrong: { en: "Say what is wrong", hi: "बताइए क्या दिक्कत है" },
  sayWhatLead: {
    en: "In your own words, in any language. There is no category to choose and no department to guess.",
    hi: "अपने शब्दों में, किसी भी भाषा में। न कोई श्रेणी चुननी है, न विभाग का अंदाज़ा लगाना है।",
  },
  whatIsTheProblem: { en: "What is the problem?", hi: "समस्या क्या है?" },
  whatIsTheProblemHint: {
    en: "One or two sentences is enough. Hindi, English or a mix is fine.",
    hi: "एक-दो वाक्य काफ़ी हैं। हिंदी, अंग्रेज़ी या दोनों मिलाकर लिख सकते हैं।",
  },
  checkBeforeItGoes: { en: "Check this before it goes", hi: "भेजने से पहले जाँच लें" },
  checkLead: {
    en: "This is what we understood and where it will be sent. Correct anything that is wrong.",
    hi: "हमने यह समझा है और यहाँ भेजा जाएगा। कुछ ग़लत हो तो सुधार दें।",
  },
  complaintLabel: { en: "Complaint", hi: "शिकायत" },
  goesTo: { en: "Goes to", hi: "भेजा जाएगा" },
  mustBeFixedWithin: { en: "Must be fixed within", hi: "इतने समय में ठीक होना चाहिए" },
  locationLabel: { en: "Location", hi: "जगह" },
  countsAgainst: { en: "Counts against", hi: "किसके खाते में" },
  proofPromise: {
    en: "This cannot be closed without a photograph from the same spot, and you get to reject that photograph if it does not show your problem fixed.",
    hi: "इसे उसी जगह की फ़ोटो के बिना बंद नहीं किया जा सकता, और अगर फ़ोटो में समस्या ठीक नहीं दिखती तो आप उसे अस्वीकार कर सकते हैं।",
  },
  next: { en: "Next", hi: "आगे" },
  readingPhoto: { en: "Reading your photo", hi: "आपकी फ़ोटो पढ़ी जा रही है" },
  treatedHazard: { en: "Treated as a hazard", hi: "ख़तरा माना गया" },
  urgent: { en: "Urgent", hi: "ज़रूरी" },
  readByModel: { en: "Read by an OpenAI model", hi: "OpenAI मॉडल ने पढ़ा" },
  matchedOnDevice: { en: "Matched on your device", hi: "आपके फ़ोन पर मिलान हुआ" },
  chooseRightCategory: { en: "Choose the right category", hi: "सही श्रेणी चुनें" },
  keepThis: { en: "Keep this", hi: "यही रहने दें" },

  // Sign-in gate
  whichArea: { en: "Which area are you reporting for?", hi: "आप किस इलाक़े के लिए शिकायत कर रहे हैं?" },
  whichAreaLead: {
    en: "We ask once. The ward decides which municipal team receives the complaint and which representative it counts against.",
    hi: "यह एक बार पूछा जाता है। वार्ड से तय होता है कि शिकायत किस नगर निगम टीम को जाएगी और किस जनप्रतिनिधि के खाते में गिनी जाएगी।",
  },
  continueAsResident: { en: "Continue as a resident of", hi: "यहाँ के निवासी के रूप में आगे बढ़ें:" },
  chooseDifferentArea: { en: "Choose a different area", hi: "दूसरा इलाक़ा चुनें" },
  noOtpSent: { en: "No OTP is sent", hi: "कोई ओटीपी नहीं भेजा जाता" },

  // Tab bar
  tabHome: { en: "Home", hi: "होम" },
  tabWard: { en: "Ward", hi: "वार्ड" },
  tabReport: { en: "Report", hi: "शिकायत" },
  tabScorecard: { en: "Report card", hi: "रिपोर्ट कार्ड" },
  navHow: { en: "How it works", hi: "कैसे काम करता है" },

  reviewingOnLaptop: { en: "Reviewing on a laptop?", hi: "लैपटॉप पर देख रहे हैं?" },
  pickSample: {
    en: "Pick one of these to continue the journey.",
    hi: "आगे बढ़ने के लिए इनमें से कोई एक चुनें।",
  },
  samplePhotos: { en: "Sample photos", hi: "नमूना फ़ोटो" },
  readingPhotoBusy: { en: "Reading photo", hi: "फ़ोटो पढ़ी जा रही है" },
  removePhoto: { en: "Remove this photo and choose another", hi: "यह फ़ोटो हटाकर दूसरी चुनें" },
  notAnImage: {
    en: "That file is not an image. Please choose a photo.",
    hi: "यह फ़ाइल फ़ोटो नहीं है। कृपया कोई फ़ोटो चुनें।",
  },
  couldNotRead: {
    en: "Could not read that photo. Please try another one.",
    hi: "यह फ़ोटो पढ़ी नहीं जा सकी। कृपया दूसरी चुनें।",
  },

  // Shared
  filedOn: { en: "Filed", hi: "दर्ज किया" },
  status: { en: "Status", hi: "स्थिति" },
  ward: { en: "Ward", hi: "वार्ड" },
  demoData: { en: "Demonstration data", hi: "प्रदर्शन डेटा" },
} as const;

export type StringKey = keyof typeof STRINGS;

export function translate(key: StringKey, lang: Lang): string {
  const entry = STRINGS[key];
  return (entry[lang] ?? entry.en) as string;
}

/* --------------------------------------------------------------- runtime */

/**
 * Which surfaces are translated.
 *
 * The citizen journey is translated because that is what a resident uses. The
 * pitch and disclosure pages are English only in this build, which is a real
 * gap and is listed as one on the disclosure page rather than hidden. Half a
 * translation that pretends to be whole is worse than an honest partial one.
 */
export const TRANSLATED_SURFACES = [
  "navigation",
  "sign-in",
  "report flow",
  "complaint tracking",
  "ward feed headings",
] as const;
