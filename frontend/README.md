# KaratPlus — AI Jewellery Intelligence Platform

A premium, scroll-based storytelling frontend for the KaratPlus jewellery CAED extraction app.
Built with React, Tailwind CSS, GSAP, and Lenis smooth scrolling.

---

## Tech Stack

- **React 18** — Component architecture
- **Tailwind CSS** — Utility-first styling
- **GSAP + ScrollTrigger** — Scroll animations, parallax, pinning
- **Lenis** — Buttery smooth scrolling
- **Vite** — Fast dev server & build tool

---

## Project Structure

```
src/
├── components/
│   ├── Cursor.jsx          # Custom gold cursor with follower
│   ├── Nav.jsx             # Sticky glassmorphism navbar
│   ├── Hero.jsx            # Hero section with GSAP entrance
│   ├── StorySection.jsx    # Problem/solution narrative
│   ├── HowItWorks.jsx      # Animated 3-step process
│   ├── UploadTool.jsx      # Drag & drop upload (CORE FEATURE)
│   ├── ProcessingSection.jsx  # Animated loading states
│   ├── ResultsSection.jsx  # CAED result cards + export
│   └── Footer.jsx          # Footer
├── utils/
│   └── api.js              # Backend API logic (DO NOT MODIFY)
├── App.jsx                 # Root — orchestrates state + flow
├── main.jsx                # Entry point
└── index.css               # Global styles, animations, variables
```

---

## Setup & Run

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Create a `.env` file in the root:
```env
# Your backend API URL
VITE_API_URL=http://localhost:8000

# Set to 'true' to use mock data instead of the real backend
VITE_USE_MOCK=false
```

### 3. Run dev server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

### 4. Build for production
```bash
npm run build
npm run preview
```

---

## API Integration

The API logic lives **only** in `src/utils/api.js`.

```js
// Real API call (preserves your existing backend)
export async function analyzeJewellery(imageFile) {
  const formData = new FormData();
  formData.append('file', imageFile);

  const response = await fetch(`${API_BASE_URL}/api/jewelry/upload`, {
    method: 'POST',
    body: formData,
  });
  return response.json();
}
```

**To connect your real backend:**
1. Leave `VITE_USE_MOCK` unset, or set `VITE_USE_MOCK=false` in `.env`
2. Set `VITE_API_URL` to your backend URL
3. Ensure your backend is running and exposes `POST /api/jewelry/upload` accepting `multipart/form-data` field `file`

**Expected API response shape:**
```json
{
  "type": "Gold Necklace",
  "purity": "22K (91.6%)",
  "weight": "18.4g",
  "estimated_value": "₹92,000 – ₹96,000",
  "confidence": 94.7,
  "metal_composition": "Yellow Gold",
  "craftsmanship": "Handcrafted",
  "hallmark_detected": true,
  "analysis_id": "KP-1234567890"
}
```
Fields like `confidence`, `craftsmanship`, `hallmark_detected`, and `analysis_id` are optional — the UI handles missing fields gracefully.

---

## Design System

| Token | Value | Usage |
|-------|-------|-------|
| `--gold` | `#D4AF37` | Primary accent |
| `--gold-light` | `#F5D98B` | Shimmer highlight |
| `--obsidian` | `#0b0b0b` | Main background |
| `--charcoal` | `#141414` | Card background |
| Font: Display | Cormorant Garamond | Headlines, italic |
| Font: Body | Jost | UI text, buttons |
| Font: Mono | DM Mono | Labels, IDs, data |

---

## Customization

- **API endpoint**: Edit `src/utils/api.js`
- **Colors**: Edit CSS variables in `src/index.css`
- **Animations**: Each section has its own GSAP context in `useEffect`
- **Sections**: Add/remove sections in `src/App.jsx`

---

## Features

- ✅ Drag & drop image upload
- ✅ File preview with metadata
- ✅ Animated loading states (6 stages)
- ✅ CAED result cards (type, purity, weight, value)
- ✅ Copy to clipboard + Export JSON
- ✅ Custom cursor
- ✅ Smooth scroll (Lenis)
- ✅ GSAP scroll-triggered animations
- ✅ Fully responsive (mobile + desktop)
- ✅ Mock mode for development
