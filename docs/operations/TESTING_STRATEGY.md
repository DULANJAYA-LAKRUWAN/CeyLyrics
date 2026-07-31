# CeyLyrics Enterprise QA Strategy & Testing Architecture

> **Doc ID**: `QA-CEY-2026-V1`  
> **Author**: Chief Quality Assurance Architect  
> **Testing Pyramid**: Unit (60%) | Integration (25%) | E2E & Visual (15%)  
> **Quality Gates**: 90%+ Code Coverage | 100% WCAG AA Compliance | 95+ Lighthouse Score  

---

## 1. Testing Pyramid & QA Architecture

The CeyLyrics Testing Architecture establishes automated quality gates across every deployment stage to guarantee zero-regression releases at 10M MAU scale.

```
                                      /\
                                     /  \
                                    /E2E \            (15% Playwright & Visual)
                                   /------\
                                  /  INT   \          (25% Supertest & Microservices)
                                 /----------\
                                /    UNIT    \        (60% Vitest / Jest Core Logic)
                               /--------------\
```

---

## 2. Unit Testing Strategy (Vitest / Jest)

* **Target Coverage**: $\ge 90\%$ statement and branch coverage.
* **Scope**: Pitch transposition algorithms (`chordUtils.ts`), ChordPro tokenizers, LRC time-sync parsers, RRF fusion math.

```typescript
// tests/unit/chordUtils.test.ts
import { describe, it, expect } from 'vitest';
import { transposeNote, parseChordPro } from '@/lib/chordUtils';

describe('Pitch Transposition Engine', () => {
  it('should correctly transpose Em up by 1 semitone to Fm', () => {
    expect(transposeNote('Em', 1)).toBe('Fm');
  });

  it('should correctly transpose G up by 2 semitones to A', () => {
    expect(transposeNote('G', 2)).toBe('A');
  });

  it('should parse ChordPro content with floating chord tags', () => {
    const rawContent = "[Em]නිම් හිම් [D]සෙවූ";
    const parsed = parseChordPro(rawContent, 0);
    expect(parsed[0].tokens[0].chord).toBe('Em');
    expect(parsed[0].tokens[1].chord).toBe('D');
  });
});
```

---

## 3. Integration Testing Strategy (Supertest & Prisma)

* **Scope**: REST & GraphQL API endpoints, database transactions, Redis cache invalidation, Kafka consumer event listeners.

```typescript
// tests/integration/songsApi.test.ts
import request from 'supertest';
import { app } from '@/api/app';

describe('GET /v1/songs/:slug Endpoint', () => {
  it('should return 200 OK with full song knowledge payload', async () => {
    const res = await request(app)
      .get('/v1/songs/nim-him-sewwa')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.slug).toBe('nim-him-sewwa');
    expect(res.body.data.artists[0].nameEn).toBe('Pandith W. D. Amaradeva');
  });
});
```

---

## 4. End-to-End (E2E) Testing Strategy (Playwright)

* **Scope**: Critical user journeys across Chromium, WebKit (Safari), and Firefox (Desktop & Mobile viewports).

```typescript
// tests/e2e/lyricsViewer.spec.ts
import { test, expect } from '@playwright/test';

test('User can search, view lyrics, and transpose chords', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Search query
  await page.fill('input[placeholder*="Search"]', 'Nim Him Sewwa');
  await page.click('text=Nim Him Sewwa');

  // Verify Song Page URL
  await expect(page).toHaveURL(/.*songs\/nim-him-sewwa/);
  
  // Toggle to Romanized Script Tab
  await page.click('button:has-text("Romanized")');
  await expect(page.locator('text=Nim him sewwa')).toBeVisible();

  // Switch to Chords Studio Tab & Transpose Key
  await page.click('button:has-text("Guitar Chords Studio")');
  await page.click('button[title*="Transpose Up"]');
  await expect(page.locator('text=Key: Fm')).toBeVisible();
});
```

---

## 5. Accessibility Testing Strategy (axe-core & Pa11y)

Automated WCAG 2.1 Level AA accessibility verification using **axe-core**:

```typescript
// tests/a11y/accessibility.spec.ts
import { test, expect } from '@playwright/test';
import InjectAxe, { checkA11y } from 'axe-playwright';

test('Song Knowledge Page passes WCAG AA accessibility audit', async ({ page }) => {
  await page.goto('http://localhost:3000/songs/nim-him-sewwa');
  await checkA11y(page, null, {
    detailedReport: true,
    detailedReportOptions: { html: true }
  });
});
```

---

## 6. Performance & Core Web Vitals (Lighthouse CI)

```yaml
# lighthouserc.yaml
ci:
  collect:
    numberOfRuns: 3
    url:
      - http://localhost:3000/
      - http://localhost:3000/songs/nim-him-sewwa
  assert:
    assertions:
      "categories:performance": ["error", { minScore: 0.95 }]
      "categories:accessibility": ["error", { minScore: 1.00 }]
      "categories:seo": ["error", { minScore: 1.00 }]
      "first-contentful-paint": ["error", { maxNumericValue: 1000 }]
      "largest-contentful-paint": ["error", { maxNumericValue: 1200 }]
      "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }]
```

---

## 7. Distributed Load & Stress Testing (k6)

Simulates 500,000 DAU spikes with distributed **k6** scripts targeting API Gateways:

```javascript
// tests/load/apiLoadTest.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 500 },   // Ramp-up to 500 VUs
    { duration: '3m', target: 5000 },  // Spike to 5,000 VUs
    { duration: '1m', target: 0 },     // Ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<50', 'p(99)<120'],
    http_req_failed: ['rate<0.001'],
  },
};

export default function () {
  const res = http.get('https://api.ceylyrics.lk/v1/songs/nim-him-sewwa');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(0.5);
}
```

---

## 8. Visual Regression & Security Scanning

1. **Visual Snapshot Comparison (Playwright / Percy)**: Captures pixel-perfect screenshots of song pages across dark/light modes to catch unintentional layout shifts.
2. **Security Vulnerability Scanning**:
   - **Static Analysis (SAST)**: Semgrep scans code for SQLi/XSS risks.
   - **Dependency Scanning**: Trivy & Dependabot monitor node package CVEs.
   - **Dynamic Scanning (DAST)**: OWASP ZAP scans staging endpoints.
