# CeyLyrics Cross-Platform Mobile App Architecture Specification

> **Doc ID**: `MOB-CEY-2026-V1`  
> **Author**: Principal Mobile Architect  
> **Target Framework**: React Native 0.76+ (Expo SDK 52) with New Architecture (Fabric Render Engine & TurboModules)  
> **Target OS**: iOS 16+ (Apple HIG) & Android 12+ (Material Design 3)  
> **Core Value**: 100% Offline Lyrics, Chords, and Karaoke Playback with Bi-directional Delta Cloud Sync  

---

## 1. High-Level Mobile Application Architecture

The CeyLyrics mobile platform adopts an **Offline-First Architecture** centered around **WatermelonDB (SQLite)** and **react-native-mmkv** for ultra-fast local state access, coupled with an asynchronous cloud synchronization engine.

```
                              +---------------------------------------+
                              |        MOBILE CLIENT APP LAYER        |
                              |  (React Native / Expo Fabric Engine)  |
                              +-------------------+-------------------+
                                                  |
           +--------------------------------------+--------------------------------------+
           |                                      |                                      |
+----------v----------+                +----------v----------+                +----------v----------+
|  PRESENTATION LAYER |                |   STATE & DATABASE  |                |  NATIVE INTEGRATION |
|  - iOS HIG Components|               |  - WatermelonDB SQL |                |  - iOS WidgetKit    |
|  - Android Material3|               |  - MMKV Fast Cache  |                |  - Android App Widget|
|  - Reanimated 3 UI  |               |  - TanStack Query   |                |  - Background Fetch |
+----------+----------+                +----------+----------+                +----------+----------+
           |                                      |                                      |
           +--------------------------------------+--------------------------------------+
                                                  |
                                      +-----------v-----------+
                                      | Delta Cloud Sync Engine|
                                      | (WebSocket / gRPC)    |
                                      +-----------+-----------+
                                                  |
                                      +-----------v-----------+
                                      | CeyLyrics Edge API    |
                                      +-----------------------+
```

---

## 2. Technology Stack & Native Module Selection

| Domain | Library / Module | Purpose / Advantage |
| :--- | :--- | :--- |
| **Framework Base** | Expo SDK 52 / React Native 0.76 | New Architecture Fabric renderer, JSI TurboModules, Hermes JS engine. |
| **Local Database** | WatermelonDB (SQLite) | Reactive local database handling 100k+ offline records with zero UI lag. |
| **Key-Value Cache** | `react-native-mmkv` | Caches user preferences, active key transposition, and session tokens ($< 1\text{ms}$). |
| **UI Motion Engine**| `react-native-reanimated` v3 | 60/120 FPS UI animations running natively on the UI thread without JS bridge traffic. |
| **Audio Driver** | `expo-av` / `react-native-track-player` | Low-latency audio playback, background audio controls, LRC line synchronization. |
| **Local Vector AI** | ONNX Runtime Mobile / ExecuTorch | On-device semantic query processing and similarity calculations without network. |
| **Push Engine** | `@react-native-firebase/messaging` | Firebase Cloud Messaging (FCM) & Apple Push Notification service (APNs). |
| **Home Widgets** | `react-native-widgetkit` & Android AppWidget | Live home screen widgets for trending lyrics, daily song quote, and quick search. |

---

## 3. Offline Data Architecture & Delta Sync Engine

```
[Local User Action: Bookmark Song] ──> [WatermelonDB Local Insert] ──> [UI Updates Instantly (0ms)]
                                                     │
                                             (Background Worker)
                                                     │
                                                     ▼
[Delta Sync Engine] ──(Push Delta JSON)──> [CeyLyrics Sync Endpoint]
                                                     │
                                            (Server Processes)
                                                     │
[Client Storage] <──(Pull Server Changes)────────────┘
```

### WatermelonDB Local Database Schema (`schema.js`)
```javascript
import { appSchema, tableSchema } from '@nozbe/watermelondb'

export const mobileSchema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'songs',
      columns: [
        { name: 'slug', type: 'string', isIndexed: true },
        { name: 'title_en', type: 'string' },
        { name: 'title_si', type: 'string' },
        { name: 'key_signature', type: 'string' },
        { name: 'tempo_bpm', type: 'number' },
        { name: 'lyrics_si', type: 'string' },
        { name: 'lyrics_roman', type: 'string' },
        { name: 'chord_pro_content', type: 'string' },
        { name: 'is_downloaded', type: 'boolean' },
        { name: 'updated_at', type: 'number' },
      ]
    }),
    tableSchema({
      name: 'user_favorites',
      columns: [
        { name: 'song_id', type: 'string', isIndexed: true },
        { name: 'created_at', type: 'number' },
      ]
    })
  ]
})
```

---

## 4. Offline Interactive Chords & Transposition Engine

The mobile app includes a C++ JSI (JavaScript Interface) native module for pitch transposition, enabling zero-latency key changes offline.

```
[Local Transpose Tap (+1)] ──> [JSI Native C++ Transposer] ──> [Re-renders ChordPro in 2ms]
```

---

## 5. Offline Synchronized Karaoke Engine

The karaoke engine parses LRC timing files and binds audio timestamps to text animations on the native UI thread:

```typescript
// Native Reanimated Sync Hook Example
import { useSharedValue, useAnimatedStyle } from 'react-native-reanimated';

export function useKaraokeLineSync(currentTimeMs: number, lineStartMs: number, durationMs: number) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (currentTimeMs >= lineStartMs && currentTimeMs <= lineStartMs + durationMs) {
      progress.value = (currentTimeMs - lineStartMs) / durationMs;
    }
  }, [currentTimeMs]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value > 0 ? 1 : 0.4,
    transform: [{ scale: progress.value > 0 ? 1.05 : 1.0 }]
  }));

  return animatedStyle;
}
```

---

## 6. Home Screen Widgets Architecture

1. **iOS WidgetKit Integration**:
   - `TrendingSongWidget`: Displays #1 trending Sinhala song with cover art.
   - `DailyLyricWidget`: Displays a daily inspirational Sinhala poetic quote.
2. **Android AppWidget Integration**:
   - Built using Android Glance (Jetpack Compose) rendering Material 3 quick-search and transposer controls directly on the home screen.

---

## 7. Push Notifications & Local Vault Downloads

* **Smart Offline Vault**: Downloads song metadata, Sinhala/Romanized lyrics, ChordPro sheets, and audio stems into encrypted local storage (`RNFS.DocumentDirectoryPath`).
* **Notification Channels**:
  - `channel_daily_lyrics`: Daily quote notifications.
  - `channel_artist_releases`: Instant notifications when a followed artist publishes new songs.

---

## 8. Mobile Design Guidelines Adaptation

```
                    +-----------------------------------+
                    |     DESIGN SYSTEM ADAPTATION      |
                    +-----------------+-----------------+
                                      |
       +------------------------------+------------------------------+
       |                                                             |
+------v-----------------------+                             +-------v----------------------+
|    iOS: APPLE HIG SPEC       |                             | ANDROID: MATERIAL DESIGN 3   |
| - SF Pro / Noto Sans Fonts   |                             | - Roboto / Noto Sans Fonts   |
| - Large Navigation Titles    |                             | - Dynamic Color / Monochromatic|
| - Blur Translucency Bars     |                             | - Bottom Navigation Rail     |
| - Haptic Feedback (Impact)   |                             | - Floating Action Buttons    |
+------------------------------+                             +------------------------------+
```

---

## 9. Mobile Accessibility & Screen Readers

1. **VoiceOver (iOS) & TalkBack (Android)**: Every custom button, chord marker, and script switcher includes explicit `accessible={true}` and `accessibilityLabel` attributes.
2. **Dynamic Type Support**: Fonts automatically scale with OS text size settings without breaking lyrics formatting.
3. **High-Contrast Dark Theme**: Enforces a minimum **7:1 contrast ratio** for night-mode stage use.
