"""
i-Vigilant PhaseOpt HCDP Backend
NeqSim Python API for accurate thermodynamic calculations
Uses Peng-Robinson EoS with UNIFAC_UMRPRU mixing rule (Simplified PhaseOpt)
"""
import json, time, sys, os
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from scipy.interpolate import interp1d

app = Flask(__name__)
CORS(app)

# ─── NeqSim imports ───────────────────────────────────────────────
import neqsim
from neqsim.thermo.thermoTools import fluid, dewt, bubt, dewp, bubp
from neqsim import jneqsim

jneqsim.util.database.NeqSimDataBase.useExtendedComponentDatabase(True)
# import csv

# names = sorted(str(n) for n in jneqsim.util.database.NeqSimDataBase.getComponentNames())

# with open("neqsim_components.csv", "w", newline="", encoding="utf-8") as f:
#     writer = csv.writer(f)
#     writer.writerow(["Component Name"])

#     for name in names:
#         writer.writerow([name])

# print("Saved:", len(names), "components")

# ─── Default simplified composition (from HCDP.ipynb Cell 13/14/15) ─
DEFAULT_COMPONENTS = {
    "nitrogen":0.258178,"CO2":0.493548,"methane":91.812941,
    "ethane":4.207966,"propane":1.585725,"i-butane":0.321649,
    "n-butane":0.565527,"i-pentane":0.216916,"n-pentane":0.215255,
    "n-hexane":0.176911,"n-heptane":0.112991,"n-octane":0.025624,"n-nonane":0.00677
}

DEFAULT_PRESSURES = [10.0, 16.6, 23.3, 30.0, 36.6, 43.3, 50.0, 56.6, 63.3, 70.0]


def create_fluid(components, eos='pr'):
    """Create a NeqSim fluid object from composition dict."""
    f = fluid(eos)
    for name, value in components.items():
        f.addComponent(name, value)
    f.setMixingRule("classic")
    #f.setMixingRule("HV", "UNIFAC_UMRPRU")
    return f


def calculate_phase_envelope(components, eos='pr'):
    """
    CRISP-DM Pipeline Step 4: Modeling
    Calculate PT phase envelope using NeqSim PR/UMR-PRU EoS.
    Returns dew/bubble curves, cricondenbar, cricondentherm.
    """
    t0 = time.time()
    f = create_fluid(components, eos)
    thermoOps = jneqsim.thermodynamicoperations.ThermodynamicOperations(f)
    thermoOps.calcPTphaseEnvelope()

    dewT = [round(x, 4) for x in list(thermoOps.getOperation().get("dewT"))]
    dewP = [round(x, 4) for x in list(thermoOps.getOperation().get("dewP"))]
    bubT = [round(x, 4) for x in list(thermoOps.getOperation().get("bubT"))]
    bubP = [round(x, 4) for x in list(thermoOps.getOperation().get("bubP"))]

    # Find cricondenbar (max pressure on dew curve)
    max_p_idx = int(np.argmax(dewP))
#    cricondenbar = {
#        'T_K': dewT[max_p_idx], 'P_bar': dewP[max_p_idx],
#        'T_C': round(dewT[max_p_idx] - 273.15, 2)
#    }
    cricondenbar = {
        'T_K': round(float(dewT[max_p_idx]), 4),
        'P_bar': round(float(dewP[max_p_idx]), 4),
        'T_C': round(float(dewT[max_p_idx] - 273.15), 4)
    }

    # Find cricondentherm (max temperature on dew curve)
    max_t_idx = int(np.argmax(dewT))
    cricondentherm = {
        'T_K': dewT[max_t_idx], 'P_bar': dewP[max_t_idx],
        'T_C': round(dewT[max_t_idx] - 273.15, 2)
    }

    latency = round((time.time() - t0) * 1000)

    return {
        'dewT': dewT, 'dewP': dewP,
        'bubT': bubT, 'bubP': bubP,
        'cricondenbar': cricondenbar,
        'cricondentherm': cricondentherm,
        'latency_ms': latency,
        'eos': eos
    }


def calculate_dew_points(components, pressures, eos='pr'):
    """
    CRISP-DM Pipeline Step 4: Modeling
    Calculate dew point temperature at specific pressures using NeqSim dewt().
    """
    t0 = time.time()
    f = create_fluid(components, eos)
    results = []
    for p in pressures:
        f.setPressure(p, 'bara')
        f.setTemperature(260.0, 'K')  # Good initial guess near dew region
        try:
            t = dewt(f)
            results.append({
                'number': len(results) + 1,
                'pressure': p,
                'dewTemp_K': round(t, 2),
                'dewTemp_C': round(t - 273.15, 2)
            })
        except Exception as e:
            results.append({
                'number': len(results) + 1,
                'pressure': p,
                'dewTemp_K': None,
                'dewTemp_C': None,
                'error': str(e)
            })
    latency = round((time.time() - t0) * 1000)
    return {'trendPoints': results, 'latency_ms': latency}


def calculate_validated_trend(components, pressures, eos='pr'):
    """
    CRISP-DM Pipeline Step 5: Evaluation
    Interpolation-based dew point from phase envelope (as in Cell 14).
    """
    t0 = time.time()
    f = create_fluid(components, eos)
    thermoOps = jneqsim.thermodynamicoperations.ThermodynamicOperations(f)
    thermoOps.calcPTphaseEnvelope()

    envelope_P = np.array(list(thermoOps.getOperation().get("dewP")))
    envelope_T = np.array(list(thermoOps.getOperation().get("dewT")))

    # Filter for dew branch (up to max pressure)
    max_p_idx = np.argmax(envelope_P)
    dew_branch_P = envelope_P[:max_p_idx + 1]
    dew_branch_T = envelope_T[:max_p_idx + 1]

    f_dew = interp1d(dew_branch_P, dew_branch_T, kind='linear', fill_value="extrapolate")

    results = []
    for i, p in enumerate(pressures):
        t_k = float(f_dew(p))
        results.append({
            'number': i + 1,
            'pressure': p,
            'dewTemp_K': round(t_k, 1),
            'dewTemp_C': round(t_k - 273.15, 2)
        })

    latency = round((time.time() - t0) * 1000)
    return {'trendPoints': results, 'latency_ms': latency, 'method': 'interpolated'}


# ─── API Routes ───────────────────────────────────────────────────

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'engine': 'NeqSim'})


@app.route('/api/calculate', methods=['POST'])
def calculate():
    """Full HCDP calculation pipeline."""
    data = request.json or {}
    components = data.get('components', DEFAULT_COMPONENTS)
    pressures = data.get('pressures', DEFAULT_PRESSURES)
    eos = data.get('eos', 'pr')

    try:
        # Step 1: Phase Envelope
        envelope = calculate_phase_envelope(components, eos)
        # Step 2: Dew points at specific pressures (dewt method)
        dew_points = calculate_dew_points(components, pressures, eos)
        # Step 3: Validated trend (interpolation method)
        validated = calculate_validated_trend(components, pressures, eos)

        return jsonify({
            'success': True,
            'envelope': envelope,
            'dewPoints': dew_points,
            'validatedTrend': validated,
            'components': components,
            'pressures': pressures,
            'totalLatency_ms': envelope['latency_ms'] + dew_points['latency_ms'] + validated['latency_ms']
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/envelope', methods=['POST'])
def envelope():
    data = request.json or {}
    components = data.get('components', DEFAULT_COMPONENTS)
    eos = data.get('eos', 'pr')
    try:
        result = calculate_phase_envelope(components, eos)
        return jsonify({'success': True, **result})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/dewpoints', methods=['POST'])
def dewpoints():
    data = request.json or {}
    components = data.get('components', DEFAULT_COMPONENTS)
    pressures = data.get('pressures', DEFAULT_PRESSURES)
    eos = data.get('eos', 'pr')
    try:
        result = calculate_dew_points(components, pressures, eos)
        return jsonify({'success': True, **result})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/variations', methods=['POST'])
def variations():
    """Calculate phase envelopes for varying a single component across datapoints."""
    data = request.json or {}
    vary_component = data.get('component', 'methane')
    values = data.get('values', [90, 91, 92, 93, 94, 95])
    base_components = data.get('baseComponents', DEFAULT_COMPONENTS)
    eos = data.get('eos', 'pr')

    t0 = time.time()
    results = []

    for val in values:
        # Adjust the varied component, redistribute the difference to maintain ~100% total
        comp = dict(base_components)
        original_val = comp.get(vary_component, 0)
        diff = val - original_val
        comp[vary_component] = val

        # Redistribute the difference proportionally across other components
        others_total = sum(v for k, v in comp.items() if k != vary_component)
        if others_total > 0 and diff != 0:
            scale = (others_total - diff) / others_total
            for k in comp:
                if k != vary_component:
                    comp[k] = round(comp[k] * scale, 6)

        try:
            env = calculate_phase_envelope(comp, eos)
            # Also get dew/bubble temp at a reference pressure (30 bar)
            f = create_fluid(comp, eos)
            f.setPressure(30.0, 'bara')
            f.setTemperature(260.0, 'K')
            dew_t = round(dewt(f), 2)
            f2 = create_fluid(comp, eos)
            f2.setPressure(30.0, 'bara')
            f2.setTemperature(180.0, 'K')
            try:
                bub_t = round(bubt(f2), 2)
            except Exception:
                bub_t = None

            results.append({
                'value': val,
                'component': vary_component,
                'composition': comp,
                'envelope': env,
                'dewTemp_K_at30bar': dew_t,
                'dewTemp_C_at30bar': round(dew_t - 273.15, 2),
                'bubTemp_K_at30bar': bub_t,
                'bubTemp_C_at30bar': round(bub_t - 273.15, 2) if bub_t else None,
            })
        except Exception as e:
            results.append({
                'value': val,
                'component': vary_component,
                'error': str(e)
            })

    latency = round((time.time() - t0) * 1000)
    return jsonify({
        'success': True,
        'variations': results,
        'totalLatency_ms': latency
    })


if __name__ == '__main__':
    print("Starting i-Vigilant PhaseOpt HCDP Backend on port 5000...")
    app.run(host='0.0.0.0', port=5000, debug=False)

