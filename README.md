# i-Vigilant PhaseOpt HCDP Analyzer

Hydrocarbon Dew Point Calculator using NeqSim (Peng-Robinson EoS + UNIFAC_UMRPRU).

## Quick Start

### Step 1 — Backend (Python 3.10 + NeqSim)

> **Important:** Use Python 3.10. `neqsim==2.5.35` requires `numpy==1.26.4` which has no pre-built wheel for Python 3.11+. Using a higher Python version will cause a build failure.

**Check Python 3.10 is available:**
```cmd
py -3.10 --version
# Expected: Python 3.10.x
```

**Create and activate the virtual environment:**
```cmd
cd app
''py -3.10 -m venv .venv310
py -3.10 -m venv .venv_test
''.venv310\Scripts\activate
.venv_test\Scripts\activate
```

> You should see `(.venv310)` in your prompt. Always activate this environment before running the backend.

**Install dependencies (with venv active):**
```cmd
'''pip install neqsim==2.5.35 numpy==1.26.4 pandas flask flask-cors scipy
pip install neqsim==3.7.0 numpy==1.26.4 pandas flask flask-cors scipy
```

**Start the backend:**
```cmd
'''python backend.py
python backend_venv_test.py
# Runs on http://localhost:5000
```

**Common mistake — wrong Python:** If you see `ImportError: cannot import name 'jNeqSim'`, you are using the system Python instead of `.venv310`. Re-activate the venv and retry.

**API endpoints:**
- `GET  /api/health` — engine status
- `POST /api/calculate` — full pipeline (envelope + dew points + validated trend)
- `POST /api/envelope` — phase envelope only
- `POST /api/dewpoints` — dew temps at specific pressures
- `POST /api/variations` — phase envelopes across component mol% variations

---

### Step 2 — Frontend (React + Vite)

> Run in a **separate terminal** while the backend is running.

**Option A — Existing Vite app (recommended):**
```cmd
cd app
npm install
npm run dev
# Opens at http://localhost:3000
```

**Option B — Create React App (standalone):**
```cmd
npx create-react-app hcdp-app
cp app/app.jsx hcdp-app/src/App.jsx
cd hcdp-app
npm install recharts
npm start
# Opens at http://localhost:3000
```

> The frontend proxies `/api` requests to `http://localhost:5000`. Both processes must be running simultaneously.

## CRISP-DM Pipeline

| Step | Action |
|------|--------|
| 1. Business Understanding | HCDP spec compliance for gas pipelines |
| 2. Data Understanding | GC composition analysis (13 components) |
| 3. Data Preparation | Normalize mol%, validate Σ ≈ 100% |
| 4. Modeling | PR EoS + UNIFAC_UMRPRU via NeqSim `calcPTphaseEnvelope()` + `dewt()` |
| 5. Evaluation | Trend points validated against phase envelope |
| 6. Deployment | Flask API + React frontend |

## Composition (Simplified PhaseOpt)

| Component | mol% |
|-----------|------|
| methane | 92.8303 |
| ethane | 3.4970 |
| nitrogen | 1.5038 |
| CO2 | 0.5295 |
| propane | 0.4182 |
| i-butane | 0.3800 |
| n-butane | 0.0582 |
| i-pentane | 0.0620 |
| n-pentane | 0.0158 |
| 2-m-C5 | 0.0437 |
| 3-m-C5 | 0.0252 |
| n-hexane | 0.0069 |
| n-heptane | 0.0422 |

## Key Results

- **Cricondenbar**: 79.48 bar at 230.2 K (−42.94°C)
- **Cricondentherm**: 262.03 K (−11.12°C) at 31.07 bar

## Files

| File | Description |
|------|-------------|
| `app.jsx` | React frontend with 4 tabs (Envelope, Trend, Validate, Table) |
| `backend.py` | Flask API wrapping NeqSim for live calculations |
| `neqsim_results.json` | Pre-computed results for offline/embedded use |
| `composition.csv` | Input gas composition at 10 pressure points |
| `HCDP.ipynb` | Reference Jupyter notebook |

## References

- [NeqSim Python](https://github.com/equinor/neqsim-python)
- [i-Vigilant Technologies](https://i-vigilant.com/)
- PhaseOpt: Skouras et al., IGRC 2014
