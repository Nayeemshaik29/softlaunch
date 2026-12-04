// Shapes returned by the gateway (see the Java DTOs named in each comment).

export type Gender = "MAN" | "WOMAN" | "NON_BINARY" | "OTHER";
export type SwipeAction = "LIKE" | "PASS" | "SUPER_LIKE";

/** discovery-service FeedCard */
export interface FeedCard {
  userId: string;
  displayName: string;
  verified: boolean;
  age: number | null;
  distanceKm: number;
  bio: string | null;
  city: string | null;
  lookingFor: string[];
  sharedInterests: string[];
  photoUrls: string[];
  reasons: string[];
  score: number;
  veiled: boolean; // photos are blurred copies until they like you
  isNew?: boolean; // joined in the last 7 days
  couple?: boolean;
  online?: boolean; // has the app open now (never for Private Mode)
  mutualDesires: string[]; // desires you both chose (shown in After dark)
  crownedUntil?: string | null; // King of the Hill: shown first, with a crown, until then
}

/** match-service SwipeResponse */
export interface SwipeResponse {
  swipeId: string;
  targetUserId: string;
  direction: SwipeAction;
  createdAt: string;
  matched: boolean;
  matchId: string | null;
}

/** match-service SwipeQuota */
export interface SwipeQuota {
  limit: number;
  remaining: number;
  resetsAt: string;
  superLikeLimit: number;
  superLikesRemaining: number;
  plus: boolean;
}

export interface Desires {
  into: string[];
  openTo: string[];
  notInto: string[];
}

export interface Plan {
  id: string;
  name: string;
  amountPaise: number;
  currency: string;
  days: number;
  kind: "plus" | "hearts";
  hearts: number; // pack size, or the Plus bonus
}

export interface PlusStatus {
  plus: boolean;
  activeUntil: string | null;
  planId: string | null;
  provider: "mock" | "razorpay";
  freeTier: boolean; // verified woman / non-binary: Plus is on us
}

export interface Checkout {
  orderId: string;
  provider: "mock" | "razorpay";
  amountPaise: number;
  currency: string;
  planName: string;
  checkout: { keyId?: string };
}

export interface Likes {
  count: number;
  plus: boolean;
  likes: { userId: string; superLike: boolean; likedAt: string; note: string | null }[];
}

export type HeartItem = "CROWN" | "NOTE" | "GIFT" | "KEEP_CHAT" | "CALL_PASS";

export interface Wallet {
  balance: number;
  freeTier: boolean;
  freeCrownAvailable: boolean;
  crownedUntil: string | null;
  recent: { delta: number; reason: string; at: string }[];
  prices: Record<HeartItem, number>;
}

export type CallAccess = "FREE_TIER" | "FREE_WINDOW" | "PASS" | "NONE";

export interface CallStatus {
  consent: { mine: string; theirs: string; allowed: string };
  freeUntil: string | null;
  firstCallDone: boolean;
  callDays: number;
  daysForVideo: number;
  videoUnlocked: boolean;
  freeVideoToday: boolean;
  me: CallAccess;
  them: CallAccess;
  passEndsAt: string;
}

/** match-service MatchResponse */
export interface MatchSummary {
  matchId: string;
  otherUserId: string;
  matchedAt: string;
}

/** notification-service NotificationResponse */
export interface AppNotification {
  id: string;
  type: "MATCH_CREATED" | "NEW_MESSAGE";
  message: string;
  referenceId: string;
  read: boolean;
  createdAt: string;
}

/** user-service PublicProfileResponse (fields the web app uses) */
export interface PublicProfile {
  userId: string;
  displayName: string;
  verified: boolean;
  age: number | null;
  bio: string | null;
  city: string | null;
  interests: string[];
  photoUrls: string[];
  veiled?: boolean;
}

export interface PhotoRef {
  photoId: string;
  url: string;
}

/** user-service MyProfileResponse (fields the web app uses) */
export interface MyProfile extends PublicProfile {
  completionPercent: number;
  gender: Gender | null;
  interestedIn: Gender[];
  lookingFor: string[];
  photos: PhotoRef[];
  privateMode: boolean;
  veiledPhotos: boolean;
  heightCm: number | null;
  languages: string[];
  sexuality: string | null;
  couple: boolean;
  filters: DiscoverFilters | null;
  ageMin: number | null;
  ageMax: number | null;
  maxDistanceKm: number | null;
}

/** user-service DiscoverFilters: empty / null / false = don't care */
export interface DiscoverFilters {
  anywhere?: boolean | null;
  onlineOnly?: boolean | null;
  newOnly?: boolean | null;
  verifiedOnly?: boolean | null;
  withPhotos?: boolean | null;
  couples?: "ONLY" | "HIDE" | null;
  heightMin?: number | null;
  heightMax?: number | null;
  lookingFor?: string[] | null;
  desires?: string[] | null;
  languages?: string[] | null;
  sexualities?: string[] | null;
}

export interface PrivacySettings {
  privateMode: boolean;
  veiledPhotos: boolean;
}

/** user-service PhotoService.UploadTicket */
export interface UploadTicket {
  photoId: string;
  uploadUrl: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresAt: string;
}

/** Spring ProblemDetail (+ our extra properties) */
export interface Problem {
  title?: string;
  detail?: string;
  status?: number;
  code?: string;
  resetsAt?: string;
  plus?: boolean;
  errors?: Record<string, string>;
}
