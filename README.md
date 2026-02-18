<p align="center">
  <img src="./assets/images/logo-full.png" width="100" alt="CareSakhi Partner Logo" />
</p>

<h1 align="center">CareSakhi Partner</h1>

<p align="center">
  <strong>B2B Supply-Chain Platform for Menstrual Health & Wellness</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-3.1-blue" alt="Version 3.1" />
  <img src="https://img.shields.io/badge/Expo_SDK-54-000020?logo=expo" alt="Expo SDK 54" />
  <img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?logo=react" alt="React Native" />
  <img src="https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/AI-Llama_3.3-orange" alt="AI Powered" />
  <img src="https://img.shields.io/badge/i18n-EN_|_HI-green" alt="Bilingual" />
</p>

<p align="center">
  Connects <strong>pharmacies & stores</strong> with <strong>distributors</strong> to streamline ordering, inventory management, and sustainable-product distribution — powered by an <strong>EcoCoin</strong> rewards system and <strong>Sakhi AI</strong> assistant.
</p>

---

## 🌟 What Makes CareSakhi Different

| Strength | Description |
|----------|------------|
| 🎯 **Purpose-Driven** | Built for India's menstrual health ecosystem — addressing real supply-chain gaps in pharmacy/distributor networks |
| 🤖 **AI-Powered** | Integrated Sakhi AI assistant (Groq Llama 3.3) for contextual help in English & Hindi |
| 🌿 **Sustainability First** | EcoCoin rewards system incentivizes eco-friendly product distribution and timely deliveries |
| ⚡ **Real-Time Everything** | Live order tracking, instant notifications, and real-time chat via Supabase Realtime |
| 🇮🇳 **India-First Design** | Phone OTP authentication with +91, bilingual UI (English/Hindi), INR currency formatting |
| 🔒 **Enterprise Security** | Row-Level Security on all 10 database tables, JWT-authenticated API calls, session persistence |
| 📱 **Cross-Platform** | Single codebase runs on Android, iOS, and Web via Expo |

---

## 📊 Architecture

```mermaid
graph TB
    subgraph Client["📱 Mobile App — React Native + Expo SDK 54"]
        direction LR
        Screens["26+ Screens"]
        Components["22 Components"]
        Contexts["4 Context Providers"]
        Hooks["3 Realtime Hooks"]
    end
    
    subgraph Services["⚙️ Service Layer — 14 Modular APIs"]
        direction LR
        Auth["authApi"]
        Orders["orderApi"]
        Products["productApi"]
        Stock["stockApi"]
        Chat["chatApi"]
        AI["aiAssistantApi"]
        Rewards["rewardsApi"]
        Relations["relationshipApi"]
    end
    
    subgraph Backend["☁️ Supabase Backend"]
        direction LR
        SAuth["Auth Engine<br/>Phone OTP + Email"]
        DB["PostgreSQL<br/>10 Tables + RLS"]
        RT["Realtime Engine<br/>6 Subscriptions"]
        Edge["Edge Function<br/>AI Chat (Groq)"]
    end
    
    Client --> Services --> Backend
```

### Provider Hierarchy

```
ErrorBoundary → GestureHandler → SafeArea → Toast → Language (i18n)
  → React Query (staleTime: 5min) → Auth → Cart → Stack Navigator
```

---

## 🔄 How It Works

```mermaid
graph TD
    A["🏥 Pharmacy Places Order"] --> B{"Linked to Distributor?"}
    B -- Yes --> C["📦 Distributor Dashboard"]
    B -- No --> D["🔧 Admin Dashboard"]
    C --> E["Accept / Reject"]
    D --> E
    E --> F["Fulfil Pipeline"]
    F --> G["✅ Delivered"]
    G --> H["🌿 EcoCoins Credited"]
```

**Order Routing Logic:**

1. **Linked pharmacy** → Order appears on linked distributor's dashboard
2. **Unlinked pharmacy** → Order routes to the Admin Dashboard for manual assignment

Once accepted, the distributor processes through: `accepted → processing → packed → dispatched → delivered`

---

## ✨ Feature Matrix

### 👥 Pharmacy / Store (12 Screens)

| Feature | Description |
|---------|------------|
| 🛍️ **Product Catalog** | Browse by category, search, eco-badges, sustainability scores |
| 🛒 **Smart Cart** | Add/remove items, quantity control, savings calculator, persistent via AsyncStorage |
| 📦 **Order Tracking** | Real-time status pipeline with JSONB timeline history |
| 💬 **Chat** | Direct messaging with linked distributor |
| 🤖 **Sakhi AI** | AI-powered assistant for order queries, product search, help |
| 🪪 **Identity Card** | Flip-able profile card with license & contact info |
| 🔗 **Link Distributor** | Connect to a distributor via coupon code |
| 🏥 **Community & Consult** | Community features and health consultation access |
| 🔔 **Notifications** | Real-time order updates, promos, system alerts |
| 📄 **Document Upload** | Upload business documents and prescriptions |

### 🏪 Distributor (14 Screens)

| Feature | Description |
|---------|------------|
| 📊 **Rich Dashboard** | Live stats, banner carousel, educational content (46KB screen!) |
| 📦 **Order Management** | Accept/reject, status updates, partial fulfillment support |
| 📋 **My Orders** | Orders placed by the distributor to their upstream |
| 📦 **Inventory** | Stock levels, low-stock alerts, real-time updates |
| 🌿 **EcoCoin Rewards** | Balance, transaction history, redeem to Bank/UPI |
| 🛍️ **Products** | Full product catalog with cart |
| 🌐 **Network** | Manage linked pharmacies, view connections |
| 💬 **Chat** | Message pharmacies directly |
| 🤖 **Sakhi AI** | Contextual AI assistant with Hindi quick actions |
| 💳 **Pay Later** | Credit/pay-later financing feature with FAQ |
| 🪪 **Identity Card** | GST number, coupon code, business details |
| 📢 **Referral System** | Share referral posters via WhatsApp with unique coupon codes |
| 🔔 **Notifications** | New orders, stock alerts, reward notifications |

### 🔧 Admin Role

- External dashboard (separate from mobile app)
- Handles unlinked pharmacy orders and manual distributor assignment
- User management, KYC verification, system analytics

---

## 🤖 Sakhi AI Assistant

| Aspect | Detail |
|--------|--------|
| **Backend** | Supabase Edge Function (`ai-chat`) |
| **LLM** | Groq → **Llama 3.3 70B** |
| **Context** | User role, name, language preference, last 20 messages |
| **Auth** | Authenticated via user's JWT session token |
| **Fallback** | Direct Supabase queries when Edge Function is unavailable |
| **Languages** | Quick actions in both English and Hindi |

**Fallback queries**: Order history, EcoCoin balance, product search — work even without AI backend.

---

## 🔐 Authentication

### Supported Methods

| Method | Details |
|--------|---------|
| 📱 **Phone OTP** (Primary) | 10-digit Indian numbers (+91), 6-digit OTP via Supabase Auth |
| 📧 **Email OTP** | Passwordless 6-digit code verification |
| 📧 **Email + Password** | Standard credential-based signup/login |

### Auth Architecture

```mermaid
sequenceDiagram
    participant U as 👤 User
    participant App as 📱 App
    participant S as ☁️ Supabase Auth
    participant DB as 🗄️ PostgreSQL

    U->>App: Enter phone number
    App->>S: signInWithOtp(+91XXXXXXXXXX)
    S-->>U: SMS with 6-digit OTP
    U->>App: Enter OTP
    App->>S: verifyOtp(phone, token)
    S->>DB: Trigger — handle_new_user()
    Note over DB: Auto-creates profile<br/>Generates Partner ID (D/P + 8 chars)<br/>Generates Coupon Code (8 chars)<br/>Sets KYC status
    DB-->>App: Return user profile
    App->>App: Setup Realtime subscriptions
    App->>App: Persist session to AsyncStorage
    App-->>U: Navigate to role dashboard
```

### Security Features

- **Persistent sessions** with AsyncStorage + auto token refresh
- **Profile sync** — auto-fetches profile after every auth event
- **Realtime setup** — subscribes to notifications immediately on login
- **Onboarding tracking** — first-time user flow management
- **Registration coordination** — signal-based flow to prevent race conditions

---

## 🗄️ Database Schema (10 Tables)

```mermaid
erDiagram
    profiles ||--o{ orders : "places / receives"
    profiles ||--o{ stock_items : "manages"
    profiles ||--o{ notifications : "receives"
    profiles ||--o{ eco_transactions : "earns / redeems"
    profiles ||--o{ pharmacy_distributor_links : "linked to"
    profiles ||--o{ conversations : "participates"
    orders ||--|{ order_items : "contains"
    products ||--o{ order_items : "referenced in"
    conversations ||--|{ messages : "contains"

    profiles {
        uuid id PK
        text name
        text role "pharmacy | distributor"
        text phone
        text email
        text partner_id UK "D/P + 8 alphanum"
        uuid linked_distributor_id FK
        text coupon_code "8-char referral code"
        text kyc_status "pending | verified | rejected"
        int eco_coins "default 0"
        text gst_number "distributor"
        text license_number "pharmacy"
    }

    orders {
        uuid id PK
        text order_number UK "CS-YYYY-timestamp"
        uuid pharmacy_id FK
        uuid distributor_id FK
        numeric total_amount
        text status "8 statuses"
        text priority "normal | urgent | critical"
        jsonb timeline "status history"
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        int quantity
        int fulfilled_qty "partial fulfillment"
        numeric price
        numeric total
    }

    products {
        uuid id PK
        text name
        text brand
        text category
        numeric price
        numeric mrp
        boolean in_stock
        int stock_qty
        text[] tags
    }

    conversations {
        uuid id PK
        uuid pharmacy_id FK
        uuid distributor_id FK
        text last_message
        timestamptz last_message_at
    }

    messages {
        uuid id PK
        uuid conversation_id FK
        uuid sender_id FK
        text content
    }

    pharmacy_distributor_links {
        uuid id PK
        uuid pharmacy_id FK
        uuid distributor_id FK
        text status "active | inactive"
        timestamptz linked_at
        timestamptz unlinked_at
    }

    stock_items {
        uuid id PK
        uuid distributor_id FK
        uuid product_id FK
        int current_stock
        int min_stock
        int max_stock
    }

    notifications {
        uuid id PK
        uuid user_id FK
        text type "order | reward | stock | system | promo"
        text title
        text message
        boolean read
    }

    eco_transactions {
        uuid id PK
        uuid user_id FK
        text type "earned | redeemed"
        int amount
        text description
        uuid order_id FK
    }
```

### Row Level Security (RLS)

All 10 tables have RLS enabled:

| Table | Policy |
|-------|--------|
| `profiles` | Own profile CRUD + cross-profile read for order participants |
| `orders` | Pharmacy sees own orders, distributor sees assigned orders |
| `order_items` | Accessible if user is party to the parent order |
| `notifications` | User sees/updates own only |
| `stock_items` | Distributor manages own only |
| `eco_transactions` | User views own only |
| `conversations` | Both participants can view/create/update |
| `messages` | View/send only in own conversations |
| `categories` | Public read |
| `products` | Public read |

### Database Trigger

`handle_new_user()` fires AFTER INSERT on `auth.users`:
- Generates role-prefixed **Partner ID** (`D` + 8 chars for distributor, `P` + 8 chars for pharmacy)
- Generates unique **Coupon Code** (8 random alphanumeric chars)
- Sets `kyc_status = 'pending'` for distributors

---

## 📦 Order Management

### Status Pipeline

```
pending → accepted → processing → packed → dispatched → delivered → EcoCoins Credited
   ↓                                                         
rejected / cancelled (from any pre-delivery state)
```

| Status | Who Updates | Description |
|--------|------------|-------------|
| `pending` | System | Pharmacy submitted order |
| `accepted` | Distributor | Order confirmed |
| `processing` | Distributor | Being prepared |
| `packed` | Distributor | Items packaged |
| `dispatched` | Distributor | Out for delivery |
| `delivered` | Distributor | Completed → EcoCoins auto-credited |
| `rejected` | Distributor | Order declined |
| `cancelled` | Pharmacy/Admin | Order cancelled |

### Order Features

- **Order number format**: `CS-YYYY-<timestamp><random>`
- **JSONB timeline**: Full status change history with timestamps and notes
- **Partial fulfillment**: `fulfilled_qty` per item for partial order completion
- **Auto-notifications**: Created for distributor on new order, for pharmacy on status changes
- **Priority levels**: normal, urgent, critical

---

## 💰 EcoCoin Rewards System

### Earning Mechanisms

| Activity | Reward |
|----------|--------|
| 📦 Order delivery | Coins per completed order |
| 👥 Pharmacy referral | **50 EcoCoins** when referred pharmacy places first order |
| 🌿 Sustainability goals | Bonus for eco-friendly product targets |
| ⏰ Timely deliveries | Incentives for on-time fulfillment |

### Redemption

- **Minimum threshold**: 1,000 EcoCoins
- **Methods**: Bank account or UPI transfer
- **Processing**: 3–5 business days
- **Tracked**: Full transaction history in `eco_transactions` table

---

## ⚡ Real-Time System

6 Postgres Changes subscriptions across 3 custom hooks:

| Subscription | Table | Events | Filter |
|-------------|-------|--------|--------|
| Orders | `orders` | `*` | `pharmacy_id` or `distributor_id` |
| Notifications | `notifications` | `INSERT` | `user_id` |
| Stock | `stock_items` | `*` | `distributor_id` |
| Messages | `messages` | `INSERT` | `conversation_id` |
| Conversations | `conversations` | `*` | `pharmacy_id` or `distributor_id` |

**Custom Hooks**: `useRealtimeOrders`, `useRealtimeNotifications`, `useRealtimeStock` — auto-fetch on change with optimistic updates.

---

## 🌐 Internationalization (i18n)

| Language | File | Size | Status |
|----------|------|------|--------|
| 🇺🇸 English | `i18n/en.ts` | 24KB | Complete |
| 🇮🇳 Hindi | `i18n/hi.ts` | 39KB | Complete (default) |

- Managed by `LanguageContext` with `t()` translation function
- Parameterized strings with `{key}` pattern replacement
- Language preference persisted to AsyncStorage
- Hindi set as default language for India-first approach

---

## 🎨 Design System

### Role-Based Theming

| Role | Primary | Accent | Gradient |
|------|---------|--------|----------|
| **Distributor** | Pink `#EC4899` | Rose `#F43F5E` | `['#EC4899', '#F472B6']` |
| **Pharmacy** | Purple `#A855F7` | Fuchsia `#D946EF` | `['#9333EA', '#A855F7']` |

### Shared Tokens

- **Typography**: Inter family — Regular 400, Medium 500, SemiBold 600, Bold 700
- **Semantic Colors**: Success (green), Info (blue), Warning (amber), Error (red), Neutral (gray scale)
- **Spacing**: Consistent scale defined in `theme/spacing.ts`

### Component Library (22 Components)

| Component | Purpose |
|-----------|---------|
| `Button` | Primary actions with loading states and variants |
| `Card` | Container wrapper with elevation and shadow |
| `Input` | Text inputs with error validation and auto-focus |
| `Badge` | Status indicators with variant-based styling |
| `IdentityCard` | Flip-able ID card with role-specific front/back designs |
| `BannerCarousel` | Auto-playing image slider with custom intervals |
| `EcoBadge` | Sustainability score display |
| `ImpactCard` | Metric display with icons and value formatting |
| `ProgressRing` | Circular progress with percentage and color themes |
| `ProgressBar` | Linear progress bar |
| `QuickAction` | Action tiles with icon + label |
| `RedeemModal` | Bank/UPI redemption with validation |
| `SustainabilityScore` | Eco rating visualization |
| `DistributorSelector` | Distributor picker for order placement |
| `LinkDistributorModal` | Coupon code entry to link pharmacy ↔ distributor |
| `EmptyState` | Empty lists with custom messages and actions |
| `ErrorBoundary` | Crash recovery with fallback UI |
| `SkeletonLoader` | Shimmer loading states with type variants |
| `Toast` | Auto-dismiss notifications with type styling |
| `ProfileHeader` | User info display with logout action |
| `ClaudeDesktopGuide` | AI setup guide component |

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Framework** | React Native + Expo | SDK 54, RN 0.81.5, React 19.1 |
| **Routing** | Expo Router (file-based) | ~6.0.23 |
| **Backend** | Supabase (Auth + PostgreSQL + Realtime) | JS SDK ^2.58.0 |
| **State** | React Context + TanStack React Query | RQ ^5.90.20 |
| **AI** | Groq (Llama 3.3 70B) via Supabase Edge Function | — |
| **Storage** | AsyncStorage | ^2.2.0 |
| **Animations** | React Native Reanimated | ~4.1.1 |
| **Icons** | Lucide React Native | ^0.544.0 |
| **Fonts** | Inter (Google Fonts) | 4 weights |
| **Build** | EAS Build | CLI ≥ 16.28.0 |
| **Architecture** | New Architecture | Enabled |

---

## 📁 Project Structure

```
project/
├── app/                            # 📱 Expo Router (file-based routing)
│   ├── (distributor)/              #    14 distributor screens + 2 subdirs
│   │   ├── index.tsx               #      Dashboard (stats, banners, content)
│   │   ├── orders.tsx              #      Incoming order management
│   │   ├── my-orders.tsx           #      Own orders placed upstream
│   │   ├── stock.tsx               #      Inventory management
│   │   ├── rewards.tsx             #      EcoCoin balance & history
│   │   ├── products.tsx            #      Product catalog
│   │   ├── cart.tsx                #      Shopping cart
│   │   ├── profile.tsx             #      ID card, GST, referral
│   │   ├── network.tsx             #      Linked pharmacies
│   │   ├── chat.tsx                #      Conversation list
│   │   ├── ai-assistant.tsx        #      Sakhi AI chatbot
│   │   ├── pay-later.tsx           #      Credit feature
│   │   ├── notifications.tsx       #      Alerts & updates
│   │   └── order/[id].tsx          #      Order detail
│   ├── (pharmacy)/                 #    12 pharmacy screens + 2 subdirs
│   │   ├── index.tsx               #      Home (categories, featured)
│   │   ├── products.tsx            #      Product catalog
│   │   ├── cart.tsx                #      Shopping cart
│   │   ├── orders.tsx              #      Order history & tracking
│   │   ├── profile.tsx             #      ID card, license, settings
│   │   ├── chat.tsx                #      Chat with distributor
│   │   ├── ai-assistant.tsx        #      Sakhi AI chatbot
│   │   ├── community.tsx           #      Community features
│   │   ├── consult.tsx             #      Health consultation
│   │   ├── upload.tsx              #      Document upload
│   │   ├── notifications.tsx       #      Order updates, promos
│   │   └── order/[id].tsx          #      Order detail
│   ├── auth/                       #    7 authentication screens
│   │   ├── role-select.tsx         #      Choose Distributor or Pharmacy
│   │   ├── login.tsx               #      Email / Phone login
│   │   ├── otp.tsx                 #      OTP verification
│   │   ├── signup.tsx              #      General signup
│   │   ├── distributor-signup.tsx   #      Distributor-specific form
│   │   └── pharmacy-signup.tsx      #      Pharmacy-specific form
│   ├── _layout.tsx                 #    Root layout with provider hierarchy
│   ├── index.tsx                   #    Entry point (splash → routing)
│   ├── welcome.tsx                 #    Landing page
│   └── onboarding.tsx              #    First-time walkthrough
├── components/                     # 🧩 22 reusable UI components
├── context/                        # 🔄 4 React Contexts
│   ├── AuthContext.tsx              #    User session, auth, profile sync
│   ├── CartContext.tsx              #    Shopping cart state (AsyncStorage)
│   ├── LanguageContext.tsx          #    i18n (EN/HI) translation
│   └── ToastContext.tsx             #    Toast notification system
├── services/                       # ⚙️ 14 API service modules
│   ├── api.ts                      #    Barrel re-export (backward compat)
│   ├── authApi.ts                  #    OTP, email/password auth
│   ├── orderApi.ts                 #    Order CRUD, fulfillment, timeline
│   ├── productApi.ts               #    Categories, products, search
│   ├── stockApi.ts                 #    Inventory management
│   ├── rewardsApi.ts               #    EcoCoin transactions
│   ├── notificationApi.ts          #    Fetch, mark read
│   ├── chatApi.ts                  #    Conversations, messaging
│   ├── aiAssistantApi.ts           #    Edge Function → Groq AI
│   ├── relationshipApi.ts          #    Pharmacy ↔ Distributor linking
│   ├── userApi.ts                  #    Profile management
│   ├── supabase.ts                 #    Client singleton + realtime subs
│   ├── profileMapper.ts            #    snake_case ↔ camelCase conversion
│   └── types.ts                    #    Core TypeScript type definitions
├── hooks/                          # 🪝 Custom hooks
│   └── useRealtime.ts              #    Orders, notifications, stock hooks
├── theme/                          # 🎨 Design system
│   ├── colors.ts                   #    Role-based palettes, gradients
│   ├── spacing.ts                  #    Spacing scale
│   └── typography.ts               #    Inter font styles
├── types/                          # 📝 TypeScript type definitions
├── utils/                          # 🔧 Formatters, validators, helpers
├── constants/                      # 📌 App config, API endpoints, keys
├── i18n/                           # 🌐 Translations
│   ├── en.ts                       #    English (24KB)
│   └── hi.ts                       #    Hindi (39KB, default)
├── config/                         # ⚙️ Environment configuration
│   └── env.ts                      #    Supabase URL/key validation
└── supabase/                       # 🗄️ Database setup
    ├── schema.sql                  #    Full schema (384 lines, 10 tables)
    └── seed.sql                    #    Sample categories & products
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+
- **npm** (or yarn)
- **Expo CLI** (`npx expo`)
- **Supabase project** with Auth + PostgreSQL enabled

### Setup

```bash
# 1. Clone & install
git clone https://github.com/your-org/caresakhi-partner.git
cd caresakhi-partner/project
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your Supabase project URL and anon key

# 3. Setup database
# → Run supabase/schema.sql in your Supabase SQL editor
# → Run supabase/seed.sql for sample categories and products
# → Enable Phone Auth in Supabase → Authentication → Providers

# 4. Start development server
npm run dev
```

### Environment Variables

| Variable | Description | Required |
|----------|------------|----------|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL | ✅ |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous (public) key | ✅ |

> **Note:** For EAS builds, set these as EAS Secrets:
> ```bash
> npx eas secret:create --name EXPO_PUBLIC_SUPABASE_URL --value "<url>" --scope project
> npx eas secret:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "<key>" --scope project
> ```

### App Entry Flow

```mermaid
graph TD
    A["App Launch"] --> B["Splash Screen"]
    B --> C{"First time?"}
    C -- Yes --> D["Onboarding (3 slides)"]
    D --> E["Welcome Screen"]
    C -- No --> F{"Logged in?"}
    F -- No --> E
    E --> G["Auth Flow"]
    F -- Yes --> H{"User role?"}
    H -- Distributor --> I["Distributor Tabs (14 screens)"]
    H -- Pharmacy --> J["Pharmacy Tabs (12 screens)"]
```

---

## 📋 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Expo development server |
| `npm run build:web` | Build for web deployment |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript type checking |

### Building with EAS

```bash
# Development build (with dev client)
npx eas build --platform android --profile development

# Preview APK (internal testing)
npx eas build --platform android --profile preview

# Production APK
npx eas build --platform android --profile production

# iOS build
npx eas build --platform ios --profile preview
```

---

## 📐 Code Guidelines

- **TypeScript** for all files — no `any` types unless unavoidable
- **File-based routing** — screens live in `app/`, grouped by role
- **Modular services** — each API domain has its own file under `services/`
- **Barrel exports** — components use `index.ts` for clean imports
- **Design tokens** — always use `theme/` values, never hardcoded colors or spacing
- **i18n-ready** — all user-facing strings go through `t()` translation function
- **Realtime-first** — use hooks from `useRealtime.ts` for live data

---

## 📄 License

Proprietary. All rights reserved.

## 💬 Support

For support, email **support@caresakhi.com** or open an issue.

---

<p align="center">
  Built with 💚 by the <strong>CareSakhi Team</strong>
  <br />
  <em>Empowering India's menstrual health supply chain</em>
</p>
