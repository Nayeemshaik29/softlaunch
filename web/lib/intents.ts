/** "Looking for" choices (ids = user-service RelationshipIntent). */
export const INTENTS: { v: string; label: string; emoji: string }[] = [
  { v: "CASUAL_DATING", label: "Casual", emoji: "🍸" },
  { v: "LONG_TERM", label: "Long term", emoji: "💍" },
  { v: "VIRTUAL", label: "Virtual", emoji: "📱" },
  { v: "NON_MONOGAMY", label: "Non-monogamy", emoji: "♾️" },
  { v: "ANYTHING_BUT_BORING", label: "Anything but boring", emoji: "🎢" },
  { v: "LONG_TERM_OPEN_TO_SHORT", label: "Long term, open to short", emoji: "🌱" },
  { v: "SHORT_TERM_OPEN_TO_LONG", label: "Short term, open to more", emoji: "🌤️" },
  { v: "HOOKUP", label: "Hookups", emoji: "🔥" },
  { v: "FRIENDS_WITH_BENEFITS", label: "Friends with benefits", emoji: "😏" },
  { v: "NEW_FRIENDS", label: "New friends", emoji: "👋" },
];
const MORE: Record<string, string> = { SHORT_TERM: "Short term", ONE_NIGHT_STAND: "One night", STILL_FIGURING_OUT: "Still figuring it out" };
export const intentLabel = (v: string) => INTENTS.find((i) => i.v === v)?.label ?? MORE[v] ?? v;

/** The five filter choices. "Casual" and "Long term" also cover their close relatives. */
export const INTENT_FILTERS: { label: string; emoji: string; covers: string[] }[] = [
  { label: "Casual", emoji: "🍸", covers: ["CASUAL_DATING", "SHORT_TERM", "SHORT_TERM_OPEN_TO_LONG", "HOOKUP", "FRIENDS_WITH_BENEFITS", "ONE_NIGHT_STAND"] },
  { label: "Long term", emoji: "💍", covers: ["LONG_TERM", "LONG_TERM_OPEN_TO_SHORT"] },
  { label: "Virtual", emoji: "📱", covers: ["VIRTUAL"] },
  { label: "Non-monogamy", emoji: "♾️", covers: ["NON_MONOGAMY"] },
  { label: "Anything but boring", emoji: "🎢", covers: ["ANYTHING_BUT_BORING"] },
];

export const SEXUALITIES: { v: string; label: string }[] = [
  { v: "STRAIGHT", label: "Straight" }, { v: "GAY", label: "Gay" }, { v: "LESBIAN", label: "Lesbian" }, { v: "BISEXUAL", label: "Bisexual" },
  { v: "PANSEXUAL", label: "Pansexual" }, { v: "QUEER", label: "Queer" }, { v: "ASEXUAL", label: "Asexual" }, { v: "DEMISEXUAL", label: "Demisexual" },
  { v: "QUESTIONING", label: "Questioning" },
];
export const sexualityLabel = (v: string) => SEXUALITIES.find((s) => s.v === v)?.label ?? v;

export const LANGUAGES = ["English", "Hindi", "Telugu", "Tamil", "Kannada", "Malayalam", "Marathi", "Bengali", "Gujarati", "Punjabi", "Urdu", "Odia",
  "Assamese", "Konkani", "French", "Spanish", "German", "Arabic"];
