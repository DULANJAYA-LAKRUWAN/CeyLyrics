# CeyLyrics Sri Lanka Digital Music Archive Architecture & Preservation Specification

> **Doc ID**: `ARCHIVE-CEY-2026-V1`  
> **Author**: Chief Archival Architect & Cultural Heritage Director  
> **Standards Compliance**: ISO 14721 (OAIS Open Archival Information System) | Dublin Core | METS / MODS | FADGI 4-Star  
> **Archival Formats**: 96kHz/24-bit WAV (Audio Master) | 600 DPI 48-bit TIFF (Visual Master) | ALTO XML / PDF/A-1b  

---

## 1. Archival Preservation & Digitization Standards

To preserve Sri Lanka's musical heritage against physical decay, magnetic degradation, and vinyl degradation, CeyLyrics establishes strict archival capture standards.

```
                              +---------------------------------------+
                              |      PHYSICAL HERITAGE SOURCE         |
                              | Vinyl, Cassette, CD, Songbooks, Photos|
                              +-------------------+-------------------+
                                                  |
           +--------------------------------------+--------------------------------------+
           |                                      |                                      |
+----------v----------+                +----------v----------+                +----------v----------+
|  ANALOGUE AUDIO     |                |  PRINT & PAPER      |                |  METADATA & FIXITY  |
|  - 96kHz/24-bit WAV |                |  - 600 DPI TIFF     |                |  - Dublin Core XML  |
|  - Uncompressed FLAC|                |  - Uncompressed 48b |                |  - SHA-256 Checksum |
+----------+----------+                +----------+----------+                +----------+----------+
           |                                      |                                      |
           +--------------------------------------+--------------------------------------+
                                                  |
                                      +-----------v-----------+
                                      | OAIS Archival Vault   |
                                      | (AWS S3 Glacier Deep) |
                                      +-----------------------+
```

### Preservation Technical Specifications Matrix

| Physical Media Type | Archival Master Format | Access Copy Format | Capture Equipment & Resolution Standard |
| :--- | :--- | :--- | :--- |
| **Vinyl Records (LP/45s)** | 96kHz / 24-bit Broadcast WAV | 320kbps MP3 / AAC | Turntable with Microline Stylus + Studio Preamplifier |
| **Compact Cassettes** | 96kHz / 24-bit Uncompressed WAV | 256kbps AAC | 3-Head Deck with Azimuth Alignment & Dolby Off |
| **Compact Discs (CD)** | AccurateRip Exact Audio Copy WAV | 320kbps MP3 | Bit-perfect EAC Parity Verification Rip |
| **Songbooks & Manuscripts**| 600 DPI 48-bit Color TIFF | WebP (80% / 1600px) | Overhead Planetary Scanner (ISO 19264 compliant) |
| **Concert Posters & Photos**| 1200 DPI Uncompressed TIFF | WebP (80% / 2400px) | Flatbed CCD Scanner with SilverFast iSRD Scratch Removal |
| **Press Articles & Journals**| 400 DPI Searchable PDF/A | Searchable Web Text | OCR Engine + ALTO XML Structural Layout Output |

---

## 2. End-to-End Digitization Workflow Engine

```
[1. Physical Intake & Cataloging] ──> [2. Restoration & Cleaning]
                                               │
                                  (Ultrasonic Vinyl Washer / Tape Baking)
                                               │
                                               ▼
[3. Precision High-Res Capture] ──> [4. Integrity Checksum (SHA-256)]
                                               │
                                               ▼
[5. OCR & AI Metadata Extraction] ──> [6. OAIS Ingestion & S3 Deep Archive]
```

### Workflow Stage Operational Rules
1. **Intake & Accession**: Physical artifact assigned a unique UUID (`artf_01H9A3B4C5D6`) and RFID tracking tag.
2. **Physical Restoration**: Vinyl records cleaned via multi-stage ultrasonic bath; degraded magnetic cassette tapes undergo temperature-controlled tape baking ($50^\circ\text{C}$ for 8 hours).
3. **Fixity & Integrity Verification**: SHA-256 checksum generated immediately upon capture to verify file integrity over centuries.

---

## 3. Metadata Standards (Dublin Core & METS / MODS)

Every digital artifact is packaged with standardized XML metadata conforming to the **Dublin Core Metadata Element Set**.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:identifier>cey_arch_vnl_1978_0042</dc:identifier>
  <dc:title xml:lang="si">නිම් හිම් සෙවූ මා</dc:title>
  <dc:title xml:lang="en">Nim Him Sewwa</dc:title>
  <dc:creator>Pandith W. D. Amaradeva</dc:creator>
  <dc:contributor>Mahagama Sekara (Lyricist)</dc:contributor>
  <dc:publisher>Radio Ceylon / Soorya Records</dc:publisher>
  <dc:date>1978</dc:date>
  <dc:type>Physical Vinyl Record (7-inch 45 RPM)</dc:type>
  <dc:format>audio/x-wav (96kHz, 24-bit)</dc:format>
  <dc:language>si_LK</dc:language>
  <dc:rights>Public Cultural Heritage Access (Educational Exemption)</dc:rights>
</metadata>
```

---

## 4. Deep Archival Storage Architecture (OAIS Compliant)

```
[Digitized Archival Master] ──> [Primary Vault: AWS S3 Glacier Deep Archive (us-east-1)]
                                         │
                                (Cross-Region Lock)
                                         │
                                         ▼
[Secondary Vault: AWS S3 Glacier (eu-west-1)] ──> [IPFS Decentralized Heritage Node]
```

### Integrity Verification (Data Scrubber Cron)
An automated quarterly cron job reads stored archival checksums and performs bit-rot validation across all digital masters.

---

## 5. Rights Management & Cultural Access Framework

1. **Public Domain Artifacts (Pre-1974)**: Fully accessible for online playback, high-res download, and academic research.
2. **In-Copyright Protected Heritage**: Streamable in snippet/access quality (128kbps) for educational non-profit study with full bibliographic metadata exposed.
