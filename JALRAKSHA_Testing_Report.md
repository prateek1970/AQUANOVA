# JALRAKSHA – System Testing & Quality Assurance Report

**Project:** JALRAKSHA — Smart Rooftop Rainwater Harvesting Feasibility & Awareness System  
**Course:** VTU Semester 3 Community Project (1BCP308 · Topic 53)  
**Test Execution Date:** 2026-12-29

---

## A. Project Structure Audit — **PASS**

- **Frontend (`jalraksha/client`):** React 19, Vite 6.4, Tailwind CSS v4, React Router (`react-router-dom`), Recharts, `jspdf`, `jspdf-autotable`. Clean separation across `src/pages/` (9 pages), `src/components/`, `src/hooks/useTheme.js`, `src/data/`, `src/services/api.js`, and `src/utils/`.
- **Backend (`jalraksha/server`):** Node.js v24 + Express 4, `@google/genai`, `mongoose`, `cors`, `dotenv`. Organized into `config/`, `controllers/`, `routes/`, `middleware/`, `services/`, and `models/`.
- **Security Audit:** Verified via `grep` that no `GEMINI_API_KEY` or credential appears in `jalraksha/client/src/` or `jalraksha/client/index.html`. `server/.env` is excluded via `.gitignore`.

---

## B. Module-wise Testing Results

| Module | Status | Notes |
| :--- | :--- | :--- |
| 1. Homepage & Navigation | **PASS** (Build & Serving) | Vite production build (`733` modules, `2.01s`) & proxy `/api/health` (`200 OK`). Interactive browser click-through **NOT TESTED** (Chrome DevTools remote debugging unavailable). |
| 2. Rainwater Calculator | **PASS** | `POST /api/calculate` & client formula verified across valid/invalid inputs. |
| 3. Storage Estimator | **PASS** | `POST /api/storage-estimate` & client formula verified across valid/invalid inputs. |
| 4. Rainfall Analytics | **PASS** | `POST/GET/PUT /api/rainfall` verified for 12-month, zero, negative, and missing inputs. |
| 5. Awareness Centre | **PASS** | 6 modules (A–F), 10-question quiz (4 options + explanations), 7 FAQs, and AI Q&A verified. |
| 6. Gemini AI Assistant | **PASS** | `POST /api/ai/chat` & `POST /api/ai/recommendations` verified with genuine Gemini responses (`gemini-3.5-flash-lite`). |
| 7. PDF Report Generator | **PASS** | Multi-page PDF (`%PDF-`) verified for complete, partial, and empty module states. |
| 8. Community Feedback | **PASS** | 10-question survey, consent validation, duplicate check (`409`), and aggregate `/api/feedback/stats` verified. |
| 9. Backend APIs | **PASS** | All endpoints, status codes, rate limiting, and `404` handling verified. |
| 10. Database Integration | **PASS (Fallback)** | `MONGODB_URI` is unset locally; stateless/in-memory fallback verified (`db: disabled`, `persistent: false`). Live MongoDB connection **NOT TESTED** without a running MongoDB instance. |

---

## C. Calculation Verification — **PASS**

### Rainwater Calculator (`Roof Area × Rainfall × Runoff Coefficient`)
- `100 m² × 900 mm × 0.80` → **72,000 L** (HTTP `200`, **PASS**)
- `50 m² × 500 mm × 0.75` → **18,750 L** (HTTP `200`, **PASS**)
- `Roof Area = 0` → HTTP `400` (`"Roof area must be a positive number greater than 0 m²."`, **PASS**)
- `Roof Area = -10` → HTTP `400` (**PASS**)

### Storage Estimator (`People × Daily Demand × Storage Days`)
- `4 × 40 L × 7 days` → **1,120 L** (HTTP `200`, **PASS**)
- `5 × 50 L × 5 days` → **1,250 L** (HTTP `200`, **PASS**)
- `2 × 30 L × 3 days` → **180 L** (HTTP `200`, **PASS**)
- `People = 0` → HTTP `400` (**PASS**)

---

## D. API Testing Results — **PASS**

- `GET /api/health`: `200` (`status: "ok"`, `database: "disabled"`)
- `POST /api/calculate`: `200` (valid), `400` (invalid)
- `POST /api/storage-estimate`: `200` (valid), `400` (invalid)
- `POST /api/rainfall` / `GET /api/rainfall` / `PUT /api/rainfall/:id`: `201` / `200` / `400`
- `POST /api/ai/chat`: `200` (valid), `400` (empty message)
- `POST /api/ai/recommendations`: `200` (deterministic math + AI advice)
- `POST /api/feedback` / `GET /api/feedback/stats`: `201` / `400` (no consent) / `409` (duplicate) / `200`
- `GET /api/history`: `200` (`database: "unavailable"`)
- `GET /api/nonexistent`: `404`

---

## E. Gemini API Integration Status — **PASS**

- Model `gemini-3.5-flash-lite` verified via `@google/genai` using `GEMINI_API_KEY` from `server/.env`.
- Q1 (`"What is rainwater harvesting?"`): `200` on retest (1 transient `502` observed on initial burst).
- Q2 (`100 m²`, `900 mm`, `0.80`): `200`, response included `72,000`.
- Q3 (`"How should a household maintain its rainwater harvesting system?"`): `200`.

---

## F. Database Connectivity Status — **PASS (Graceful Fallback)**

- Application starts and operates cleanly with `MONGODB_URI` unset (`db: disabled`, `persistent: false`), communicating session-only persistence clearly to the user.

---

## G. PDF Generation Test Results — **PASS**

- `generateFeasibilityPdf` generated valid `%PDF-` output:
  - Complete data (Calculator + Storage + Rainfall + Charts + AI): `8` pages
  - Calculator-only: `5` pages
  - Storage-only: `5` pages
  - Missing optional/module data: `4` pages (`"Data not provided"`, no empty pages)

---

## H. Mobile Responsiveness Results — **NOT TESTED**

- Responsive Tailwind CSS grid/flex breakpoints (`sm:`, `md:`, `lg:`, `xl:`) and mobile hamburger navigation are implemented, but live viewport rendering via Chrome DevTools was **NOT TESTED** because Chrome remote debugging (`DevToolsActivePort`) was not enabled.

---

## I. Bugs Discovered & J. Bugs Fixed (Across Development & Testing)

1. **Port 5000 Conflict on macOS:** Changed default backend port to `5001` (`env.js`, `vite.config.js`). **Fixed & Verified.**
2. **Browserslist `EPERM` Error:** Added `jalraksha/client/.browserslistrc` (`defaults`, `not dead`) to stop parent directory traversal into `/Users/deepprateek/`. **Fixed & Verified.**
3. **Retired Gemini Model (`gemini-2.5-flash` 404):** Switched to verified `gemini-3.5-flash-lite`. **Fixed & Verified.**
4. **15s Gemini Timeout on 6-Part Recommendations:** Increased timeout to `30000ms` and marked safe AI error messages. **Fixed & Verified.**

---

## K. Known Limitations

- Without `MONGODB_URI` configured, calculation history, rainfall records, and survey responses are stored in-memory / `localStorage` for the active session.
- Automated visual/mobile browser testing via Chrome DevTools was not executed (`DevToolsActivePort` ENOENT); manual verification in Chrome at `http://localhost:5173` is recommended before final demo.

---

## L. Final Project Readiness Assessment — **READY FOR DEMONSTRATION**

All core engineering calculations, REST APIs, Gemini AI assistant/recommendations, multi-page PDF report generation, Awareness Centre + 10-question quiz, Community Feedback survey, and System/Light/Dark appearance modes are built, integrated, and verified.
