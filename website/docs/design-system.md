## 🎨 Design System

### 1. Colors

| Name            | Hex       | Usage                          |
|-----------------|----------|--------------------------------|
| Primary Blue    | #0056D2  | Main actions, buttons          |
| Success Green   | #28A745  | Success state, correct answer  |
| Error Red       | #DC3545  | Error state, failed status     |
| Background Gray | #F8F9FA  | App background                 |
| Text Primary    | #1F2937  | Main text                      |
| Text Secondary  | #6B7280  | Sub text                       |
| Border          | #E5E7EB  | Input borders, dividers        |

---

### 2. Typography

- Font: `Inter`, fallback `system-ui`
- Headings:
  - Size: 18px
  - Weight: 600
- Body:
  - Size: 14px
  - Weight: 400
- Labels:
  - Size: 12px
  - Weight: 500

---

### 3. Spacing System

Use 8px grid:

| Token | Value |
|------|------|
| xs   | 4px  |
| sm   | 8px  |
| md   | 16px |
| lg   | 24px |
| xl   | 32px |

---

### 4. Components

#### Input
- Height: 48px
- Padding: 0 16px
- Border-radius: 8px
- Border: 1px solid #E5E7EB

#### Button
- Height: 48px
- Padding: 0 16px
- Border-radius: 8px
- Primary:
  - Background: #0056D2
  - Text: white
- Disabled:
  - Opacity: 0.5

#### Card
- Background: white
- Border-radius: 12px
- Shadow: `0 2px 8px rgba(0,0,0,0.1)`
- Padding: 16px

---

### 5. Status Colors

| Status     | Color        |
|-----------|-------------|
| generating| Blue        |
| ready     | Green       |
| failed    | Red         |

---

### 6. Interaction States

- Hover: opacity 0.9
- Active: scale 0.98
- Loading:
  - Spinner (Tailwind animate-spin)
- Disabled:
  - cursor-not-allowed
  - opacity-50

---

### 7. Layout

- Mobile-first
- Max width container: 1280px
- Use flex + grid

---

### 8. Special UI Rules

- Correct answer → text-green-600
- Error message → text-red-500
- Important actions → primary button
- Lists → use card-based layout