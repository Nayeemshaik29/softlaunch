# SoftLaunch 💘

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/banner-light.svg">
    <img src=".github/assets/banner-dark.svg" width="100%" alt="SoftLaunch: dating that doesn't waste your evening">
  </picture>
</p>

> A dating platform built as a **cloud-native microservice system** with Java 25, Spring Boot 4, Spring Cloud, Kafka, PostgreSQL and Redis.

[![CI](https://github.com/Nayeemshaik29/softlaunch/actions/workflows/ci.yml/badge.svg)](https://github.com/Nayeemshaik29/softlaunch/actions/workflows/ci.yml)
![Java](https://img.shields.io/badge/Java-25-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1-6DB33F?logo=springboot)
![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2025-6DB33F?logo=spring)
![Kafka](https://img.shields.io/badge/Apache%20Kafka-4.0%20KRaft-231F20?logo=apachekafka)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-336791?logo=postgresql)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)
![Status](https://img.shields.io/badge/status-active%20development-F28C28)

SoftLaunch is a learning-driven, production-style backend for a modern dating app: sign up, build a rich profile, swipe, match, and get notified. Every service owns its own data. Services find each other through a registry, and they talk synchronously (REST + OpenFeign) when they need an answer now and asynchronously (Kafka events) when they don't.


## ✨ Showcase

<p align="center">
  <img src="https://img.shields.io/badge/Night-%230B0B0C-0B0B0C?style=for-the-badge" alt="Night #0B0B0C"/>
  <img src="https://img.shields.io/badge/Ember-%23171513-171513?style=for-the-badge" alt="Ember #171513"/>
  <img src="https://img.shields.io/badge/Sunset_Orange-%23F28C28-F28C28?style=for-the-badge&labelColor=0B0B0C" alt="Sunset orange #F28C28"/>
  <img src="https://img.shields.io/badge/Peach_Cream-%23F3D9C6-F3D9C6?style=for-the-badge&labelColor=0B0B0C" alt="Peach cream #F3D9C6"/>
  <img src="https://img.shields.io/badge/Dusk-%23B9A595-B9A595?style=for-the-badge&labelColor=0B0B0C" alt="Dusk #B9A595"/>
</p>
<p align="center"><sub>The app's own colour palette: a warm, after-dark look with one loud orange.</sub></p>

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/app/discover.jpg" width="200" alt="Discover deck"/><br/><b>🔥 Discover</b><br/><sub>Ranked nearby deck, shared interests, King of the Hill</sub></td>
    <td align="center"><img src="docs/screenshots/app/profile.jpg" width="200" alt="Full profile"/><br/><b>👤 Full profile</b><br/><sub>Tap a card: prompts, intent, lifestyle</sub></td>
    <td align="center"><img src="docs/screenshots/app/matches.jpg" width="200" alt="Matches"/><br/><b>💞 Matches</b><br/><sub>Mutual likes, new-match strip</sub></td>
    <td align="center"><img src="docs/screenshots/app/chat.jpg" width="200" alt="Chat"/><br/><b>💬 Chat</b><br/><sub>Real-time, stickers, gifts, 24 h fade</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/app/ringing.jpg" width="200" alt="Incoming call"/><br/><b>📞 Calls</b><br/><sub>Audio + video over WebRTC, both must say yes</sub></td>
    <td align="center"><img src="docs/screenshots/app/video.jpg" width="200" alt="Video call"/><br/><b>🎥 Video</b><br/><sub>Unlocked after 3 call days, never recorded</sub></td>
    <td align="center"><img src="docs/screenshots/app/day4.jpg" width="200" alt="Day 4 free video"/><br/><b>🎁 Day 4</b><br/><sub>"Video's on us" moment</sub></td>
    <td align="center"><img src="docs/screenshots/app/desires.jpg" width="200" alt="Desires"/><br/><b>🌶️ Desires</b><br/><sub>Only shared ones ever show</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/app/plus.jpg" width="200" alt="Plus"/><br/><b>⭐ Plus</b><br/><sub>From ₹49, free for verified women</sub></td>
    <td align="center"><img src="docs/screenshots/app/hearts.jpg" width="200" alt="Hearts"/><br/><b>❤️ Hearts</b><br/><sub>Crowns, notes, gifts, call passes</sub></td>
    <td align="center"><img src="docs/screenshots/app/filters.jpg" width="200" alt="Filters"/><br/><b>🎚️ Filters</b><br/><sub>Who, age and distance</sub></td>
    <td align="center"><img src="docs/screenshots/app/activity.jpg" width="200" alt="Activity"/><br/><b>🔔 Activity</b><br/><sub>Kafka-driven notifications</sub></td>
  </tr>
</table>

### 🧡 What I built

| | Feature | How it works |
|---|---|---|
| 🔐 | **Sign up & sessions** | Email or Google, BCrypt, short JWT + rotating refresh token (HttpOnly cookie on web, secure storage in the apps) |
| ✅ | **Verified people, 18+** | DigiLocker KYC; verified women and non-binary members get Plus free |
| 📍 | **Discover near you** | Redis GEO feed ranked by distance, shared interests and intent; "King of the Hill" crowns go first |
| 💌 | **Like with a note** | 5 ❤ note sent with a like; they can only reply by liking back |
| 💬 | **Chat that fades** | WebSocket/STOMP, 24 h disappearing messages, flirty stickers and animated gifts, screenshot blocking on Android |
| 📞 | **Audio & video calls** | WebRTC with perfect negotiation, STOMP signalling, coturn relay; first 24 h free, then a ₹50 / 10 ❤ day pass; video unlocks after 3 call days |
| 💳 | **Payments** | Razorpay (UPI apps, cards, net banking, wallets), server-side signature check, hardened webhook; Plus passes + Hearts wallet |
| 🛡️ | **Safety & privacy** | Report/block, Private Mode, veiled photos, discreet icon, account deletion |
| 🤖 | **AI helper** | Openers, profile tips and scam detection (local Ollama + pgvector) |
| 📱 | **Web + Android + iOS** | One Next.js 16 codebase, shipped to phones with Capacitor 8 (back button, haptics, secure storage) |

### 🛠️ Built with

<p>
  <img src="https://img.shields.io/badge/Java_25-F28C28?style=for-the-badge&logo=openjdk&logoColor=0B0B0C"/>
  <img src="https://img.shields.io/badge/Spring_Boot_4-F28C28?style=for-the-badge&logo=springboot&logoColor=0B0B0C"/>
  <img src="https://img.shields.io/badge/Spring_Cloud-F28C28?style=for-the-badge&logo=spring&logoColor=0B0B0C"/>
  <img src="https://img.shields.io/badge/Kafka-F3D9C6?style=for-the-badge&logo=apachekafka&logoColor=0B0B0C"/>
  <img src="https://img.shields.io/badge/PostgreSQL-F3D9C6?style=for-the-badge&logo=postgresql&logoColor=0B0B0C"/>
  <img src="https://img.shields.io/badge/Redis-F3D9C6?style=for-the-badge&logo=redis&logoColor=0B0B0C"/>
  <img src="https://img.shields.io/badge/MongoDB-F3D9C6?style=for-the-badge&logo=mongodb&logoColor=0B0B0C"/>
  <img src="https://img.shields.io/badge/Next.js_16-171513?style=for-the-badge&logo=nextdotjs&logoColor=F28C28"/>
  <img src="https://img.shields.io/badge/React-171513?style=for-the-badge&logo=react&logoColor=F28C28"/>
  <img src="https://img.shields.io/badge/Tailwind-171513?style=for-the-badge&logo=tailwindcss&logoColor=F28C28"/>
  <img src="https://img.shields.io/badge/Capacitor_8-171513?style=for-the-badge&logo=capacitor&logoColor=F28C28"/>
  <img src="https://img.shields.io/badge/WebRTC-171513?style=for-the-badge&logo=webrtc&logoColor=F28C28"/>
  <img src="https://img.shields.io/badge/Razorpay-171513?style=for-the-badge&logo=razorpay&logoColor=F28C28"/>
  <img src="https://img.shields.io/badge/Docker-171513?style=for-the-badge&logo=docker&logoColor=F28C28"/>
  <img src="https://img.shields.io/badge/Grafana_+_Loki-171513?style=for-the-badge&logo=grafana&logoColor=F28C28"/>
</p>

---

## Table of Contents
- [Showcase](#-showcase)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Status](#project-status)
- [Services](#services)
- [Event-Driven Flow](#event-driven-flow)
- [Key Engineering Decisions](#key-engineering-decisions)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Repository Layout](#repository-layout)

---

## Architecture

![SoftLaunch architecture](SoftLunch_Architecture.jpeg)

The diagram above is the original **target design**. The diagram below shows what the code runs today: 11 services, each with its own store.

```mermaid
flowchart LR
    Client["Web, Android, iOS<br/>(Next.js + Capacitor)"] -->|HTTPS + JWT| GW

    subgraph Platform
        GW["API Gateway :8080<br/>JWT, X-User-Id, rate limit"]
        REG["Eureka :8761"]
        CFG["Config Server :8888"]
    end

    GW --> US["user-service :8081"]
    GW --> MS["match-service :8082"]
    GW --> NS["notification-service :8083"]
    GW --> DS["discovery-service :8084"]
    GW --> CS["chat-service :8085"]
    GW --> VS["verification-service :8086"]
    GW --> SS["safety-service :8087"]
    GW --> AI["ai-service :8088"]

    US --- UDB[("user_db<br/>Postgres")]
    MS --- MDB[("match_db<br/>Postgres")]
    NS --- NDB[("notification_db<br/>Postgres")]
    VS --- VDB[("verification_db<br/>Postgres")]
    AI --- ADB[("ai_db<br/>Postgres + pgvector")]
    CS --- MON[("MongoDB<br/>chat_db, safety_db")]
    SS --- MON
    DS --- RD[("Redis<br/>GEO feed, quotas")]
    MS --- RD

    DS -.->|gRPC :9091| MS
    MS -.->|OpenFeign| US
    DS -.->|OpenFeign| US
    DS -.->|OpenFeign| AI
    CS -.->|OpenFeign| MS
    SS -.->|OpenFeign| MS

    MS -->|match.created, match.removed| K{{"Kafka 4.0<br/>KRaft"}}
    US -->|"outbox events, profile.updated"| K
    CS -->|"message.sent, message.screening, screenshot.taken"| K
    K --> NS
    K --> AI
    K --> SS
    K --> CS
```

**Legend:** solid arrows are client or event traffic, dotted arrows are synchronous service-to-service calls. Every service reads its config from the Config Server and registers with Eureka; those links are left out to keep the diagram readable.

--- UDB[("user_db<br/>Postgres :5433")]
    MS --- MDB[("match_db<br/>Postgres :5434")]
    MS --- RD[("Redis :6379<br/>swipe quotas")]
    NS --- NDB[("notification_db<br/>Postgres :5435")]

    MS -.->|"OpenFeign + Resilience4j<br/>/internal/users/{id}"| US
    MS -->|match.created<br/>match.removed| K{{"Kafka :9092<br/>(KRaft)"}}
    K -->|consumer group<br/>notification-service| NS
    K -.->|failures| DLT{{"*.DLT topics"}}
```

**Legend:** solid arrows are synchronous REST, dotted arrows are internal or service-to-service calls, and the arrows through Kafka are asynchronous events.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Language / Runtime | Java 25 |
| Framework | Spring Boot 4.1, Spring Framework 7 |
| Service discovery | Spring Cloud Netflix Eureka |
| Central configuration | Spring Cloud Config Server (native, `config-repo/`) |
| Edge | Spring Cloud Gateway (reactive / WebFlux) |
| Security | JWT (jjwt 0.12, HS256), BCrypt |
| Persistence | Spring Data JPA, Hibernate 7, PostgreSQL 17 (one database per service) |
| Caching / counters | Redis 7 |
| Sync communication | OpenFeign + Spring Cloud LoadBalancer |
| Fault tolerance | Resilience4j circuit breaker + time limiter |
| Messaging | Apache Kafka 4 (KRaft, no ZooKeeper), Spring for Apache Kafka |
| Serialization | Jackson 3 (`tools.jackson`) |
| Validation | Jakarta Bean Validation (Hibernate Validator) |
| Error format | RFC 9457 `ProblemDetail` |
| Build | Maven |
| Local infrastructure | Docker Compose |
| API testing | Postman (collection variables, auto-saved token, scripted UUIDs) |

---

## Project Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Platform backbone: Eureka, Config Server, API Gateway | ✅ Done |
| 2 | User Service: signup/login, BCrypt, JWT, validation, ProblemDetail | ✅ Done |
| 2.5 | Rich profiles: bio, intents, interests, hangouts, prompts, lifestyle, completion % | ✅ Done |
| 3 | Gateway security: JWT filter, `X-User-Id` propagation, header anti-spoofing | ✅ Done |
| 4 | Match Service: swipes, mutual-like matching, unmatch, Redis daily quota, Feign + circuit breaker | ✅ Done |
| 5 | Kafka events: `match.created`, Notification Service, idempotency, retries + DLT, event validation | ✅ Done |
| 5 | `match.removed`: consumed by notification, chat and AI services | ✅ Done |
| 3+ | Redis rate limiting at the gateway | ✅ Done |
| 6 | Discovery Service: Redis GEO nearby feed, ranking, crowns | ✅ Done |
| 7 | Chat Service: WebSocket/STOMP, MongoDB, 24h disappearing messages, stickers, WebRTC calls | ✅ Done |
| 8 | Verification (KYC / DigiLocker, 18+) and Safety (report, block, screenshots) | ✅ Done |
| 9 | Observability: Prometheus + Grafana, Loki centralised logging | ✅ Done |
| 10 | AI Assistant: openers, tips, scam detection (Ollama + pgvector) | ✅ Done |
| 11 | Media and cloud: S3-compatible storage, Dockerfiles, one-command startup | ✅ Done |
| 12 | Clients: Next.js web + Android/iOS apps (Capacitor), Razorpay payments | ✅ Done |

---

## Services

| Service | Port | Store | What it does |
|---|---|---|---|
| registry-service | 8761 | none | Eureka server |
| config-server | 8888 | `config-repo/` | Central configuration |
| api-gateway | 8080 | Redis | JWT check, `X-User-Id`, routing, rate limits |
| user-service | 8081 | `user_db` (Postgres) | Accounts, profiles, photos, Plus, Hearts wallet, purchases, admin |
| match-service | 8082 | `match_db` (Postgres), Redis | Swipes, matches, blocks, daily quota, gRPC on 9091 |
| notification-service | 8083 | `notification_db` (Postgres) | In-app notifications from Kafka events |
| discovery-service | 8084 | Redis | Nearby feed, ranking, private-mode filter |
| chat-service | 8085 | MongoDB `chat_db` | WebSocket/STOMP chat, call signalling, 24 h messages |
| verification-service | 8086 | `verification_db` (Postgres) | KYC (DigiLocker) and review status, outbox events |
| safety-service | 8087 | MongoDB `safety_db` | Reports, blocks, screenshot and scam events |
| ai-service | 8088 | `ai_db` (Postgres + pgvector) | Openers, profile tips, scam screening (local Ollama) |

The sections below go deeper on the first services built.


### 🧭 Registry Service (`:8761`)
Eureka server. Every service registers here, and the gateway and Feign clients resolve `lb://service-name` through it.

### ⚙️ Config Server (`:8888`)
Serves configuration from `config-repo/` in native mode. Shared settings live in `application.yaml` and per-service settings in `<service>.yaml`. Services fail fast if the Config Server is unreachable.

### 🚪 API Gateway (`:8080`)
- Single entry point for all clients
- A global JWT filter validates the token and forwards the caller's identity as `X-User-Id`
- Strips any client-supplied `X-User-Id` header, which prevents identity spoofing
- Public paths: `/api/users/auth/**`
- `/internal/**` endpoints are **never** routed, so they are reachable only service-to-service

### 👤 User Service (`:8081`, `user_db`)
- Signup and login with BCrypt, issuing a short-lived JWT (15 min)
- **Constant-time login:** a dummy hash comparison for unknown emails, which defeats timing-based user enumeration
- Custom `@Adult` validator (18+ only)
- Rich profile: bio, relationship intents (long-term, short-term, casual, and more), interests, favourite hangout places, prompts, lifestyle habits, and a profile completion percentage
- Public profile endpoint with an allow-list DTO, so no private fields leak
- `/profile-options` endpoint so clients can render pickers from server-side enums
- Internal endpoint `/internal/users/{id}`, used by the Match Service

### 💞 Match Service (`:8082`, `match_db` + Redis)
- `LIKE` / `PASS` / `SUPER_LIKE` swipes with a unique `(swiper, target)` constraint
- Mutual like creates a `Match` stored as a **sorted user pair**, so A↔B and B↔A can never create duplicates (race-safe through a DB constraint)
- Daily swipe quota with a Redis `INCR` + TTL, returning **429** when exceeded
- Verifies that the target user exists through **OpenFeign**, protected by a **Resilience4j circuit breaker**:
  - a 404 is not counted as a failure
  - returns 503 when User Service is unavailable
- Publishes `match.created` and `match.removed` **after the DB transaction commits**

### 🔔 Notification Service (`:8083`, `notification_db`)
- Consumes Kafka events and stores in-app notifications for **both** users in a match
- **Idempotent:** a unique `(source_event_id, recipient_id)` key means a redelivered event never creates a duplicate
- Validates events (`@NotNull` fields) and rejects bad ones immediately, without retrying
- Retries temporary failures (2 retries, 1s apart), then routes to a **Dead Letter Topic** with full error headers
- `GET /api/notifications`, `PATCH /api/notifications/{id}/read` (ownership-checked)

---

## Event-Driven Flow

```mermaid
sequenceDiagram
    participant P as Priya
    participant GW as Gateway
    participant MS as Match Service
    participant DB as match_db
    participant K as Kafka
    participant NS as Notification Service

    P->>GW: POST /api/matches/swipes (LIKE Nayeem)
    GW->>MS: + X-User-Id
    MS->>DB: save swipe + match (1 transaction)
    DB-->>MS: commit ✅
    MS-->>P: 201 { matched: true }
    MS--)K: match.created (key = matchId)
    K--)NS: deliver (group: notification-service)
    NS->>NS: validate → dedupe → save 2 notifications
```

| Topic | Producer | Consumer(s) | Key | Partitions |
|---|---|---|---|---|
| `match.created` | Match Service | Notification Service | `matchId` | 3 |
| `match.removed` | Match Service | Notification Service | `matchId` | 3 |
| `match.created.DLT` / `match.removed.DLT` | Error handler | Ops / manual replay | original | 3 |

Other topics found in the code, with the services that listen to them:

| Topic | Consumed by |
|---|---|
| `user.deleted` | ai, chat, notification, safety (each removes its own copy of the user's data) |
| `match.removed` | ai, chat, notification |
| `profile.updated` | ai |
| `message.sent` | notification |
| `message.screening` | ai |
| `scam.suspected`, `screenshot.taken` | safety |
| `chat.kept` | chat |
| `user.verified`, `user.review_status` | published by verification-service |

**Proven behaviours:**
- **Resilience:** with Notification Service stopped, matching still succeeds. On restart, the service catches up from its committed offset and no events are lost.
- **Late joiner:** a brand-new consumer group with `auto-offset-reset: earliest` processes the event history.
- **Poison pills:** invalid JSON or invalid events go to the DLT once, and the partition keeps flowing.

---

## Key Engineering Decisions

| Decision | Why |
|---|---|
| **Database per service** | Services deploy and scale independently, with no hidden coupling through shared tables |
| **Gateway-terminated JWT** | Downstream services trust `X-User-Id` and don't each re-implement auth |
| **`@TransactionalEventListener(AFTER_COMMIT)`** | Never publishes an event for data that was rolled back (mitigates the dual-write problem; user-service, verification-service and safety-service also use a transactional outbox) |
| **`matchId` as the Kafka key** | All events for one match land on the same partition, so they're processed in order |
| **Sync for queries, async for side effects** | Feign is used when the answer is needed now (does the user exist?). Kafka is used when the work can happen later (notifications), so one service being down doesn't break the others |
| **Idempotent consumers** | Kafka is at-least-once, so duplicates are expected and harmless |
| **Fail fast on permanent errors** | Validation and JSON errors skip retries and go straight to the DLT |
| **DB constraints as a safety net** | Unique keys guard against races that application checks alone can't catch |
| **`ProblemDetail` everywhere** | Consistent, machine-readable error responses |

---

## API Reference

All requests go through the gateway at `http://localhost:8080`. Endpoints marked 🔒 require `Authorization: Bearer <token>`.

### Auth & Users
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/users/auth/signup` | Create an account (18+) |
| POST | `/api/users/auth/login` | Get a JWT |
| GET 🔒 | `/api/users/me` | Current user |
| DELETE 🔒 | `/api/users/me` | Delete my account (body `{"password"}`) → `204`, data removed everywhere via `user.deleted` |
| GET | `/delete-account` | Web page to delete an account without the app (Play Store rule) |
| GET | `/privacy` | Privacy policy page (written from [docs/DATA_INVENTORY.md](docs/DATA_INVENTORY.md)) |
| POST | `/api/users/auth/deletion-requests` | Email me a deletion link (body `{"email"}`) → always `202` |
| POST | `/api/users/auth/deletion-requests/confirm` | Delete with the emailed link (body `{"token"}`) → `204`, or `400` if expired/used |
| GET 🔒 | `/api/users/me/profile` | My full profile + completion % |
| PUT 🔒 | `/api/users/me/profile` | Create or update my profile |
| GET 🔒 | `/api/users/{userId}/profile` | Someone's public profile |
| GET 🔒 | `/api/users/profile-options` | Enum options for intents, interests and habits |

### Matches
| Method | Endpoint | Description |
|---|---|---|
| POST 🔒 | `/api/matches/swipes` | Swipe `{ targetUserId, direction }` → `201 { matched, matchId }` |
| GET 🔒 | `/api/matches` | My matches |
| DELETE 🔒 | `/api/matches/{matchId}` | Unmatch → `204` |

### Notifications
| Method | Endpoint | Description |
|---|---|---|
| GET 🔒 | `/api/notifications` | My notifications (newest first) |
| PATCH 🔒 | `/api/notifications/{id}/read` | Mark as read |

**Common errors:** `400` validation · `401` missing or invalid token · `404` not found · `409` already swiped · `429` daily swipe limit · `503` dependency unavailable

---

## Getting Started

### Prerequisites
- JDK 25
- Maven 3.9+
- Docker Desktop

### Option A: everything in Docker (what CI runs)
```bash
cp .env.example .env          # then set JWT_SECRET, DB_PASSWORD, REDIS_PASSWORD and the other values
docker compose --profile all build
docker compose --profile all up -d
```
Smaller profiles exist: `core`, `chat`, `safety` and `ai`. See [docs/DEPLOY.md](docs/DEPLOY.md) for going live.

### Option B: run services from source

#### 1. Start the infrastructure
```bash
docker compose up -d
```
This starts the databases, Redis and Kafka that the services connect to.

#### 2. Start the services, in this order
```bash
cd registry-service      && mvn spring-boot:run   # 1. :8761
cd config-server         && mvn spring-boot:run   # 2. :8888
cd api-gateway           && mvn spring-boot:run   # 3. :8080
cd user-service          && mvn spring-boot:run   # 4. :8081
cd match-service         && mvn spring-boot:run   # 5. :8082
cd notification-service  && mvn spring-boot:run   # 6. :8083
```
Run each command in its own terminal. Wait about 30–60s for the services to register, then check the Eureka dashboard at http://localhost:8761.

#### 3. Try it
```bash
curl -X POST http://localhost:8080/api/users/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"supersecret123","dateOfBirth":"2000-01-01"}'
```

### Useful Kafka commands
```bash
# List topics
docker exec -it softlaunch-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list

# Watch match events
docker exec -it softlaunch-kafka /opt/kafka/bin/kafka-console-consumer.sh \
  --bootstrap-server localhost:9092 --topic match.created --from-beginning --property print.key=true

# Consumer lag
docker exec -it softlaunch-kafka /opt/kafka/bin/kafka-consumer-groups.sh \
  --bootstrap-server localhost:9092 --describe --group notification-service
```

> ⚠️ **Security note:** the secrets in `config-repo/` (DB passwords, the JWT signing key) are **local development values only**. In any real deployment they must come from a secret manager or environment variables.

---

## Repository Layout

```
softlaunch/
├── .github/workflows/        # ci.yml (unit tests, full-system smoke test, web), deploy.yml
├── ci/                       # smoke test, Lighthouse and phone audit scripts, throwaway .env generator
├── config-repo/              # per-service YAML served by the Config Server (+ -docker variants)
├── deploy/                   # server setup, update, backup and restore scripts
├── docker/                   # one Dockerfile for all services, image build script
├── docs/                     # DEPLOY, MOBILE, DATA_*, AI_DATA, DESIGN_RESEARCH, screenshots
├── observability/            # Prometheus, Grafana, Loki, alert webhook
├── scripts/                  # admin, Razorpay, Android release and share helpers
├── web/                      # Next.js 16 app, plus Capacitor Android and iOS projects
├── registry-service/  config-server/  api-gateway/
├── user-service/  match-service/  notification-service/  discovery-service/
├── chat-service/  verification-service/  safety-service/  ai-service/
├── docker-compose.yml  docker-compose.prod.yml
└── LICENSE
```

---

## Author

**Shaik Nayeem Basha**, Associate Software Engineer.
[GitHub](https://github.com/Nayeemshaik29) · [LinkedIn](https://www.linkedin.com/in/nayeem-shaik29/)

---

## Copyright

© 2026 **Shaik Nayeem Basha**. All rights reserved. SoftLaunch (code, design, name and logo) is proprietary: see [LICENSE](LICENSE). Visible for portfolio and review only; no copying, reuse or redistribution without written permission.
