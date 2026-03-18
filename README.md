# i-Vigilant PhaseOpt HCDP Analyzer

Hydrocarbon Dew Point Calculator using NeqSim (Peng-Robinson EoS + UNIFAC_UMRPRU).

## Quick Start

### Backend (Python/NeqSim)

```bash
pip install neqsim==2.5.35 numpy==1.26.4 pandas flask flask-cors scipy
python backend.py
# Runs on http://localhost:5000
```

**API endpoints:**
- `GET  /api/health` — engine status
- `POST /api/calculate` — full pipeline (envelope + dew points + validated trend)
- `POST /api/envelope` — phase envelope only
- `POST /api/dewpoints` — dew temps at specific pressures

### Frontend (React)

The `app.jsx` artifact runs directly in Claude's artifact viewer. It embeds pre-computed NeqSim results for instant rendering.

To run standalone:
```bash
npx create-react-app hcdp-app
cp app.jsx hcdp-app/src/App.jsx
cd hcdp-app && npm install recharts && npm start
```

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
