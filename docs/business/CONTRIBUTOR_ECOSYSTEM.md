# CeyLyrics Wikipedia-Style Contributor & Reputation Ecosystem Specification

> **Doc ID**: `COMM-CEY-2026-V1`  
> **Author**: Chief Community & Gamification Architect  
> **Inspiration**: Wikipedia Editorial Engine + Stack Overflow Reputation System + Genius Annotation Network  
> **Core Objective**: Decentralized community curation with cryptographic trust scoring, peer review, and AI quality pre-checks.  

---

## 1. Contributor Reputation Points Engine

Users earn **Reputation Points (RP)** through high-quality, verified community contributions.

```
                              +---------------------------------------+
                              |        COMMUNITY CONTRIBUTIONS        |
                              +-------------------+-------------------+
                                                  |
           +--------------------------------------+--------------------------------------+
           |                                      |                                      |
+----------v----------+                +----------v----------+                +----------v----------+
|  LYRICS & CHORDS    |                | ANNOTATIONS & MEANING|                | MODERATION ACTIONS  |
|  - Approve Lyrics: +50|               | - Upvoted Explanation|+10           | - Reject Spam: +5   |
|  - Verified Chord: +75|               | - Verified Scholar: +100             | - Flag Abusive: +10 |
+----------+----------+                +----------+----------+                +----------+----------+
           |                                      |                                      |
           +--------------------------------------+--------------------------------------+
                                                  |
                                      +-----------v-----------+
                                      | Dynamic User Level &  |
                                      | Trust Score ($T_{user}$) |
                                      +-----------------------+
```

### Reputation Action Matrix

| Contribution Action | Points Earned / Lost | Auto-Approval Threshold | Verification Requirement |
| :--- | :--- | :--- | :--- |
| **New Song Lyrics Approved** | **+50 RP** | Requires $T_{\text{user}} \ge 85$ | Approved by 1 Moderator or 2 Peers |
| **Verified Guitar Chords Sheet** | **+75 RP** | Requires $T_{\text{user}} \ge 90$ | Approved by 1 Senior Editor |
| **Line-by-Line Translation** | **+30 RP** | Requires $T_{\text{user}} \ge 75$ | Approved by Community Votes |
| **Scholarly Annotation Upvoted**| **+10 RP** per upvote | N/A | Peer Upvotes |
| **Submission Rejected (Low Quality)**| **-25 RP** | N/A | Moderator Review |
| **Spam / Vandalism Detected** | **-100 RP** + Trust Drop | Instant Revocation | Automated AI Filter / Admin |

---

## 2. Dynamic Trust Score Algorithm ($T_{\text{user}}$)

The platform computes a dynamic **Trust Score** ($T_{\text{user}} \in [0, 100]$) for every contributor based on historical edit accuracy, approval ratio, and account longevity.

$$T_{\text{user}} = \min \left( 100, \; 50 + 40 \cdot \left(\frac{N_{\text{approved}}}{N_{\text{total}}}\right) + 10 \cdot \log_{10}(\text{RP} + 1) - 20 \cdot N_{\text{rejections}} \right)$$

Where:
* $N_{\text{approved}}$: Total approved submissions.
* $N_{\text{total}}$: Total submissions attempted.
* $N_{\text{rejections}}$: Total rejected or reverted submissions.

### Automated Trust Tiers & Privileges

```
Level 1: Novice (RP < 100, Trust < 60)      ──> Can submit pending edits.
Level 2: Contributor (RP 100+, Trust 60+)   ──> Can annotate and vote.
Level 3: Curator (RP 1,000+, Trust 80+)     ──> Edits bypass queue for basic songs.
Level 4: Moderator (RP 5,000+, Trust 90+)   ──> Can review queues and grant badges.
```

---

## 3. Contributor Badges & Achievement System

```
[Lyric Pioneer]         [Chord Master]          [Unicode Champion]       [Heritage Scholar]
 100+ Lyrics Approved    50+ Verified Chords     1,000+ Sinhala Fixes     Top Academic Annotator
```

---

## 4. Public & Regional Leaderboards

The CMS computes real-time leaderboards powered by **Redis Sorted Sets**:
1. **Weekly Top Contributors**: Dynamic rolling 7-day reputation gain.
2. **Top Chord Authors**: Ranked by total guitar tab bookmarks.
3. **Master Annotators**: Ranked by total annotation upvotes.
