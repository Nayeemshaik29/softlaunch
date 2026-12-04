// Desires (ids = user-service model/Desire.java). Flirty, suggestive, NEVER explicit: no body parts, no sex acts.
// That keeps the app inside App Store 1.1.4 and Google Play's sexual-content policy.
// anim = the little animation its symbol plays when you open it (see globals.css, "desire-*").

export type DesireAnim = "flicker" | "pulse" | "sway" | "float" | "spin" | "spark" | "bounce";

export type DesireGroup = "spark" | "play" | "out" | "me";
export const DESIRE_GROUPS: { id: DesireGroup; label: string }[] = [
  { id: "spark", label: "The spark" },
  { id: "play", label: "Playful" },
  { id: "out", label: "Nights & days out" },
  { id: "me", label: "Very me" },
];

export interface DesireInfo {
  id: string;
  emoji: string;
  group: DesireGroup;
  label: string;
  line: string; // one sentence: what it means
  anim: DesireAnim;
}

export const DESIRES: DesireInfo[] = [
  { id: "TAKING_IT_SLOW", emoji: "🔥", group: "spark", label: "Slow Burn", line: "Long looks, longer build-up. The wait is half the fun.", anim: "flicker" },
  { id: "INSTANT_CHEMISTRY", emoji: "✨", group: "spark", label: "Sparks on Sight", line: "That pull you feel from across the room.", anim: "spark" },
  { id: "MAKING_OUT", emoji: "💋", group: "play", label: "Make-Out Sessions", line: "Kissing like it's the only plan for the night.", anim: "pulse" },
  { id: "PLAYFUL_TEASING", emoji: "🪶", group: "play", label: "Tease Me", line: "A little push, a little pull, and a lot of grinning.", anim: "sway" },
  { id: "FLIRTY_TEXTS", emoji: "💌", group: "spark", label: "Late-Night Texts", line: "Messages you'd never read out loud.", anim: "bounce" },
  { id: "DEEP_TALKS", emoji: "🌙", group: "spark", label: "Pillow Talk", line: "3 a.m. confessions, whispered in the dark.", anim: "float" },
  { id: "CUDDLING", emoji: "🧸", group: "spark", label: "Tangled Up", line: "Lazy mornings, nowhere to be, no space between.", anim: "pulse" },
  { id: "SLOW_DANCING", emoji: "🎷", group: "out", label: "Close Dancing", line: "Low lights, one slow song, hands on hips.", anim: "sway" },
  { id: "MASSAGES", emoji: "🫶", group: "play", label: "Warm Hands", line: "Candles, oil, and taking turns.", anim: "float" },
  { id: "ROMANCE", emoji: "🕯️", group: "spark", label: "Candlelight", line: "Flowers, fairy lights, being swept off your feet.", anim: "flicker" },
  { id: "DRESSING_UP", emoji: "👠", group: "play", label: "Dressed to Kill", line: "Getting ready for each other. Outfits that start conversations.", anim: "spark" },
  { id: "ROLE_PLAY", emoji: "🎭", group: "play", label: "Role Play", line: "New names, new stories, same chemistry.", anim: "spin" },
  { id: "TAKING_THE_LEAD", emoji: "👑", group: "play", label: "In Charge", line: "You set the pace. They follow.", anim: "bounce" },
  { id: "BEING_LED", emoji: "🎀", group: "play", label: "Your Rules", line: "Hand over the reins and enjoy the ride.", anim: "sway" },
  { id: "BEING_SPOILED", emoji: "🎁", group: "spark", label: "Spoil Me", line: "Breakfast in bed, surprises, all the attention.", anim: "bounce" },
  { id: "TRYING_NEW_THINGS", emoji: "🧭", group: "play", label: "Curious", line: "Open mind, new ideas, always asking first.", anim: "spin" },
  { id: "WEEKEND_GETAWAYS", emoji: "🛎️", group: "out", label: "Do Not Disturb", line: "A weekend away, phones off, door locked.", anim: "float" },
  { id: "LATE_NIGHT_DRIVES", emoji: "🌃", group: "out", label: "Midnight Drive", line: "City lights, windows down, no destination.", anim: "float" },
  { id: "SPONTANEOUS_PLANS", emoji: "🎯", group: "out", label: "No Plans", line: "Say yes first, figure it out later.", anim: "spin" },
  { id: "WILD_IMAGINATION", emoji: "🪐", group: "spark", label: "Wild Imagination", line: "My head is a fun place to visit.", anim: "float" },
  { id: "SWEET_AND_SIMPLE", emoji: "🍦", group: "spark", label: "Sweet & Simple", line: "No tricks. Just us, done well.", anim: "sway" },
  { id: "BIG_BRAIN", emoji: "🧠", group: "spark", label: "Big Brain Energy", line: "Explain something clever. Slowly.", anim: "pulse" },
  { id: "GOOD_WORDS", emoji: "🥰", group: "spark", label: "Good Words", line: "Say something nice. Now say it again.", anim: "pulse" },
  { id: "SOFT_SIDE", emoji: "😇", group: "spark", label: "Soft Side", line: "Good manners, gentle hands.", anim: "float" },
  { id: "TROUBLE", emoji: "😈", group: "spark", label: "Trouble", line: "I know better. I do it anyway.", anim: "bounce" },
  { id: "STAY_FOR_BREAKFAST", emoji: "🥐", group: "spark", label: "Stay for Breakfast", line: "The morning after is the best part.", anim: "sway" },
  { id: "LOVE_BITES", emoji: "🧛", group: "play", label: "Love Bites", line: "A little nibble never hurt. Much.", anim: "bounce" },
  { id: "FIRM_HAND", emoji: "🖐️", group: "play", label: "Firm Hand", line: "A bit of rough and tumble, always with a yes.", anim: "bounce" },
  { id: "EYES_CLOSED", emoji: "🙈", group: "play", label: "Eyes Closed", line: "Guess what's next.", anim: "float" },
  { id: "FIRE_AND_ICE", emoji: "🧊", group: "play", label: "Fire & Ice", line: "Warm, then cold, then goosebumps.", anim: "flicker" },
  { id: "MIRROR_MIRROR", emoji: "🪞", group: "play", label: "Mirror Mirror", line: "We look good together. Let's check.", anim: "spark" },
  { id: "ALL_EYES_ON_ME", emoji: "👀", group: "play", label: "All Eyes on Me", line: "I'm better with an audience of one.", anim: "pulse" },
  { id: "IN_COSTUME", emoji: "🦸", group: "play", label: "In Costume", line: "Who are we tonight?", anim: "spin" },
  { id: "HEAD_TO_TOE", emoji: "🦶", group: "play", label: "Head to Toe", line: "Every inch counts, right down to the socks.", anim: "sway" },
  { id: "GENDER_FREE", emoji: "🦋", group: "play", label: "Gender Is a Playground", line: "Wear what you like. Be who you like.", anim: "float" },
  { id: "GOOD_PERFUME", emoji: "🌸", group: "play", label: "Good Perfume", line: "One breath and I'm yours.", anim: "sway" },
  { id: "INKED", emoji: "🖋️", group: "play", label: "Inked", line: "Show me the one with a story.", anim: "spark" },
  { id: "PIERCED", emoji: "💎", group: "play", label: "Pierced", line: "A little sparkle in the right place.", anim: "spark" },
  { id: "ALL_NATURAL", emoji: "🌿", group: "play", label: "All Natural", line: "Come as you are. Leave the razor.", anim: "sway" },
  { id: "DANCE_FLOOR", emoji: "💃", group: "out", label: "Dance Floor", line: "First one on, last one off.", anim: "sway" },
  { id: "RAVE_TILL_SUNRISE", emoji: "🪩", group: "out", label: "Rave Till Sunrise", line: "Front left speaker. Find me there.", anim: "spin" },
  { id: "DRAG_NIGHTS", emoji: "💅", group: "out", label: "Drag Nights", line: "Big wigs, bigger laughs.", anim: "spark" },
  { id: "MAKE_ME_LAUGH", emoji: "🎤", group: "out", label: "Make Me Laugh", line: "Funny gets you a second date.", anim: "bounce" },
  { id: "BACK_ROW", emoji: "🍿", group: "out", label: "Back Row Seats", line: "We may miss the plot.", anim: "bounce" },
  { id: "GALLERY_DATES", emoji: "🖼️", group: "out", label: "Gallery Dates", line: "You look at the art. I'll look at you.", anim: "float" },
  { id: "ADRENALINE", emoji: "🪂", group: "out", label: "Adrenaline", line: "If it needs a helmet, I'm in.", anim: "bounce" },
  { id: "FRESH_AIR", emoji: "🏕️", group: "out", label: "Fresh Air", line: "Tent for two, signal for none.", anim: "sway" },
  { id: "SOBER_DATES", emoji: "🍵", group: "out", label: "Sober Dates", line: "Clear heads, real butterflies.", anim: "float" },
  { id: "SAME_PLAYLIST", emoji: "🎧", group: "me", label: "Same Playlist", line: "One earbud each.", anim: "bounce" },
  { id: "COOK_FOR_ME", emoji: "🍝", group: "me", label: "Cook for Me", line: "Feed me and I'll follow you home.", anim: "float" },
  { id: "OLD_SOUL", emoji: "📻", group: "me", label: "Old Soul", line: "Vinyl, letters, thrifted jackets.", anim: "sway" },
  { id: "PROUD_NERD", emoji: "🤓", group: "me", label: "Proud Nerd", line: "Ask me about my favourite theory.", anim: "spin" },
  { id: "PLAYER_TWO", emoji: "🎮", group: "me", label: "Player Two", line: "Loser makes dinner.", anim: "bounce" },
  { id: "ANIME_NIGHTS", emoji: "🍥", group: "me", label: "Anime Nights", line: "One more episode. We both know it's five.", anim: "spin" },
  { id: "GAME_NIGHT", emoji: "🎲", group: "me", label: "Game Night", line: "I play fair. Mostly.", anim: "spin" },
  { id: "READ_TO_ME", emoji: "📚", group: "me", label: "Read to Me", line: "Pick a page. Use your slow voice.", anim: "float" },
  { id: "PRIDE", emoji: "🏳️‍🌈", group: "me", label: "Pride", line: "Every colour, out loud.", anim: "sway" },
  { id: "EQUALS", emoji: "⚖️", group: "me", label: "Equals", line: "Fifty-fifty, in everything.", anim: "sway" },
  { id: "SMOKE_FREE", emoji: "🚭", group: "me", label: "Smoke-Free", line: "Fresh breath, better kisses.", anim: "pulse" },
  { id: "BREATHE_WITH_ME", emoji: "🧘", group: "me", label: "Breathe With Me", line: "Yoga mats, slow mornings.", anim: "float" },
  { id: "DONE_THE_WORK", emoji: "🛋️", group: "me", label: "Done the Work", line: "I talk about feelings. On purpose.", anim: "float" },
  { id: "STAR_SIGNS", emoji: "🔮", group: "me", label: "Star Signs", line: "I already looked up your birth chart.", anim: "spark" },
];

export const desireInfo = (id: string) => DESIRES.find((d) => d.id === id);
export const desireLabel = (id: string) => desireInfo(id)?.label ?? id;

export type Level = "none" | "into" | "openTo" | "notInto";
export const LIMIT = { into: 10, openTo: 10 } as const;

/** Tap cycles: none → into → open to → not into → none (full lists are skipped). */
export function nextLevel(current: Level, counts: { into: number; openTo: number }): Level {
  const order: Level[] = ["none", "into", "openTo", "notInto"];
  for (let i = 1; i <= order.length; i++) {
    const cand = order[(order.indexOf(current) + i) % order.length];
    if (cand === "into" && counts.into >= LIMIT.into) continue;
    if (cand === "openTo" && counts.openTo >= LIMIT.openTo) continue;
    return cand;
  }
  return "none";
}
