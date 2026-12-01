# BLACKPINK CRAVE — Independent Digital Platform

> **Positioning:** An independent digital destination for everything BLACKPINK — combining comprehensive discography archives, verified media registries, traceable streaming statistics, and curated fan initiatives.
>
> **Independence Disclosure:**  
> *"BLACKPINK CRAVE is an independent fan platform. We are not affiliated with, endorsed by, or associated with YG Entertainment, THEBLACKLABEL, OA, LLOUD, or BLISSOO. All trademarks, photography, and music rights belong to their respective owners."*

---

## 1. Architecture Overview

BLACKPINK CRAVE is engineered to remain **100% free forever ($0.00/month recurring cost)** with zero vendor lock-in, zero automatic paid upgrades, and zero copyright infringement:

* **Static-First Edge Serving:** Public pages are pre-compiled and served directly from global edge CDNs (Cloudflare Pages / Vercel), ensuring sub-second response times and infinite free egress bandwidth.
* **Zero Copyright Rehosting:** CRAVE never stores, transcodes, or streams copyrighted audio/video files. Media is streamed through official, permissioned **YouTube iframe players** and **Spotify compact embed widgets**.
* **Zero Client Secrets:** All external API tokens and administrative keys reside strictly server-side.
* **Server-Enforced RBAC:** Administrative CMS routes and mutations enforce user role claims (`Owner`, `Editor`, `Analyst`) on every database operation.

```
                    ┌────────────────────────┐
                    │    Cloudflare Pages    │ (Unlimited Egress Bandwidth, $0/mo)
                    └───────────┬────────────┘
                                │
        ┌───────────────────────┴───────────────────────┐
        ▼                                               ▼
┌───────────────┐                               ┌───────────────┐
│  Public UI    │                               │  Private CMS  │
│ (React + Vite)│                               │ (Role Guard)  │
└───────┬───────┘                               └───────┬───────┘
        │                                               │
        ├───────────────────────┬───────────────────────┤
        ▼                       ▼                       ▼
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│ YouTube Embed │       │ Spotify Embed │       │  Database &   │
│ (0 MB egress) │       │ (Live Preview)│       │  Audit Trail  │
└───────────────┘       └───────────────┘       └───────────────┘
```

---

## 2. Visual Identity & Design System

The platform reflects the approved premium editorial design aesthetic:

* **Main Background:** Obsidian `#080809`
* **Secondary Surfaces:** Deep Plum `#171317`
* **Card & Elevated Surfaces:** `#1c171d` / `#241e26` with subtle border `rgba(241, 182, 204, 0.12)`
* **Accent:** Soft Pink `#F1B6CC` (Hover: `#F8D1DF`)
* **Text Primary:** Off-White `#E8E3E5`
* **Typography:**
  * Headlines: Editorial Serif (`Playfair Display` & `Italiana`)
  * Navigation, Controls & Metrics: Clean Sans-Serif (`Plus Jakarta Sans`)

---

## 3. Public Navigation & Features

1. **Home (`/`):**
   * Editorial hero banner featuring authentic group photography and CRAVE identity.
   * **CRAVE FIRST Premiere Spotlight:** Dismissible new release announcement with instant **Spotify playable audio preview**, official YouTube video link, and verified platform destinations.
   * Discover BLACKPINK and all four solo members.
   * Discography showcase and compact statistics snapshot.
   * Curated fan goals with progress bars.
2. **Explore (`/explore`):**
   * Group overview and member portals for **JISOO**, **JENNIE**, **ROSÉ**, and **LISA**.
   * Member detail pages (`/explore/[artist]`): agency, debut date, solo catalogue, embedded music videos, and solo Spotify audio players. No generic fashion/brand filler.
3. **Music (`/music`):**
   * Multi-facet discography catalogue (filter by Group / Member / Release Type).
   * Interactive Spotify player swap for immediate listening.
   * Dedicated release detail pages (`/music/[slug]`): canonical tracklist with duration, title track markers, production credits, official video embed, and verified external streaming links (Spotify, Apple Music, YouTube Music, Melon).
4. **Media Archive (`/media`):**
   * Searchable catalogue of Music Videos, Live Performances, Dance Practices, Behind the Scenes, and Broadcast Interviews.
   * In-page modal player with official channel attribution.
5. **Charts (`/charts`):**
   * Traceable streaming statistics with transparent methodology disclosures.
   * 7-day historical daily run comparisons.
   * Clear distinction between chart-derived snapshots and official counts.
6. **Projects (`/projects`):**
   * Admin-curated fan milestones and goals.
   * Legitimate streaming guidelines for Spotify and YouTube (anti-filtering tips).
   * Community decision: zero public accounts, zero spam, curated by administrators.
7. **About (`/about`):**
   * Platform mission, independence disclaimer, $0 free-tier architecture, and corrections contact.
8. **Global Search (Accessible from every page):**
   * Hotkey `⌘K` / `Ctrl+K` or search button.
   * Pre-indexed client-side search across artists, releases, tracks, and media with zero per-keystroke serverless queries.

---

## 4. Private CMS Administration & RBAC

Access the CMS console at `/admin` (or `/admin/login`).

### Pre-Configured Administrator Accounts:
* **Owner:** `owner@crave.internal` (Password: `crave2026`)
  * Full privileges: user management, content publishing, system settings, database export/restore, and reset.
* **Editor:** `editor@crave.internal` (Password: `crave2026`)
  * Content management: create/edit releases, publish CRAVE FIRST announcements, add media items, update fan projects, and record manual chart observations.
* **Analyst:** `analyst@crave.internal` (Password: `crave2026`)
  * Read-only access: review dashboards, collector logs, and audit trails. Cannot modify or publish content.

### CMS Modules:
* **CRAVE FIRST Premiere Manager:** Link announcements to canonical release records, set publication/expiry windows, configure frequency caps, and test visitor dismissal state.
* **Releases & Tracklist Editor:** Manage canonical releases, credits, and streaming links.
* **Media Archive Manager:** Add video entries, verify embed permissions, and set attribution.
* **Streaming Records Manager:** Enter verified Melon / Kworb snapshots and toggle stale status flags.
* **Fan Goals Manager:** Update current numbers, daily pace, and target milestones.
* **Immutable Audit Trail:** Logs every mutation with actor email, action type, timestamp, and diff payload.
* **Backup & Recovery Console:** One-click JSON export and restore testing.

---

## 5. Free-Tier Capacity & Resource Estimates

| Provider | Purpose | Free-Tier Allowance | CRAVE Monthly Consumption | Cost |
| :--- | :--- | :--- | :--- | :--- |
| **Cloudflare Pages** | Hosting & Edge Serving | **Unlimited Bandwidth**, 500 builds/mo | ~15 GB Bandwidth, 5 builds/mo | **$0.00** |
| **Cloudflare R2** | Editorial Media Assets | 10 GB Storage, 10M Read ops | ~150 MB Storage, 50k ops | **$0.00** |
| **YouTube CDN** | Video & Thumbnail Delivery | Public Global CDN | 0 MB CRAVE egress | **$0.00** |
| **Spotify iFrame API** | Interactive Audio Previews | Public Web Player CDN | 0 MB CRAVE egress | **$0.00** |
| **GitHub Actions** | Daily Scheduled Collector | 2,000 runner mins/month | ~30 mins/month (1.5% of quota) | **$0.00** |
| **Total Monthly Cost** | | | | **$0.00** |

---

## 6. Local Setup & Development

### Prerequisites:
* Node.js v18+ (tested on Node v24.14.0)
* npm v9+

### Commands:
```bash
# 1. Clone repository and navigate to folder
cd blackpink-crave

# 2. Run local development server
npm run dev

# 3. Build for production (outputs to dist/)
npm run build

# 4. Preview production build locally
npm run preview

# 5. Run automated test suite
node test-db.js
```

---

## 7. Backup, Disaster Recovery & Migration

1. Log into the CMS Console as **Owner** (`owner@crave.internal`).
2. Navigate to **Backup & Recovery** in the sidebar.
3. Click **Download Full Snapshot (.json)** to export a complete, portable archive of all releases, media, chart records, and audit events.
4. To restore, select the `.json` file under **Restore Snapshot Test**. The database schema is instantly restored and verified.
5. Migration path: The exported JSON matches standard PostgreSQL relational models, allowing seamless import into Supabase, Neon, or self-hosted PostgreSQL without manual schema alterations.
