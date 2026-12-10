/**
 * Case-card visuals for the home page, drawn in the Kumo palette.
 * They only show numbers that appear in the card text (R² = 0.989, 324 profiles,
 * 29% lower roughness) or fixed structure (the assistant's tools, a CAN frame's
 * fields). Nothing here is a measurement the text does not already state.
 */

const TOOLS = ['Doctors', 'Availability', 'Find or add patient', 'Book', 'Prices', 'Hand to a person'];

/** AirMed: patient message → AI agent with six tools → hospital system, audited. */
export function AssistantVisual() {
  return (
    <div className="hm-viz hm-viz-flow" role="img" aria-label="Patient messages reach an AI agent with six tools, which writes to the hospital system with an audit log and human handoff">
      <div className="hm-viz-node">
        <span className="hm-viz-kicker">Patient</span>
        <span className="hm-viz-title">Message in chat</span>
      </div>
      <span className="hm-viz-arrow" aria-hidden />
      <div className="hm-viz-node hm-is-core">
        <span className="hm-viz-kicker">
          <span className="hm-viz-dot" aria-hidden />
          AI agent · live 24/7
        </span>
        <span className="hm-viz-chips">
          {TOOLS.map((t) => (
            <span key={t} className="hm-viz-chip">
              {t}
            </span>
          ))}
        </span>
      </div>
      <span className="hm-viz-arrow" aria-hidden />
      <div className="hm-viz-node">
        <span className="hm-viz-kicker">Hospital system</span>
        <span className="hm-viz-title">Audit log · human handoff</span>
      </div>
    </div>
  );
}

/** Printimize: the model's R² on a 0–1 scale, and the 324 measured profiles it learned from. */
export function FitVisual() {
  const dots = Array.from({ length: 324 }, (_, i) => i);
  return (
    <div className="hm-viz hm-viz-panel" role="img" aria-label="Model fit R squared 0.989 on a scale from 0 to 1, trained on 324 measured surface profiles">
      <span className="hm-viz-kicker">Surface roughness model</span>
      <span className="hm-viz-big">R² = 0.989</span>
      <span className="hm-viz-scale" aria-hidden>
        <span className="hm-viz-scale-fill" style={{ width: '98.9%' }} />
      </span>
      <span className="hm-viz-ends" aria-hidden>
        <span>0</span>
        <span>1</span>
      </span>
      {/* one dot per measured profile: 54 × 6 = 324 */}
      <svg className="hm-viz-dots" viewBox="0 0 540 60" aria-hidden>
        {dots.map((i) => (
          <circle key={i} cx={(i % 54) * 10 + 5} cy={Math.floor(i / 54) * 10 + 5} r="3" />
        ))}
      </svg>
      <span className="hm-viz-kicker">324 measured surface profiles</span>
    </div>
  );
}

/** Vibration study: roughness with and without compensation, baseline set to 100. */
export function RoughnessVisual() {
  return (
    <div className="hm-viz hm-viz-panel" role="img" aria-label="Surface roughness relative to baseline: 100 without compensation, 71 with compensation, 29 percent lower">
      <span className="hm-viz-kicker">Surface roughness, baseline = 100</span>
      <span className="hm-viz-row-label">Without compensation</span>
      <span className="hm-viz-hbar is-muted" style={{ width: '100%' }}>
        <span>100</span>
      </span>
      <span className="hm-viz-row-label">With vibration compensation</span>
      <span className="hm-viz-hbar" style={{ width: '71%' }}>
        <span>71</span>
      </span>
      <span className="hm-viz-accent">29% lower, measured</span>
    </div>
  );
}

/** CAN bus tool: the fields of a standard CAN frame under a schematic signal. */
export function CanVisual() {
  // A schematic square wave, not a capture: dominant/recessive levels.
  const wave = 'M0 4 H50 V44 H90 V4 H130 V44 H210 V4 H250 V44 H290 V4 H370 V44 H410 V4 H490 V44 H520 V4 H560';
  return (
    <div className="hm-viz hm-viz-panel" role="img" aria-label="Schematic of a CAN bus frame: identifier, data length, data and checksum fields">
      <span className="hm-viz-kicker">CAN frame, decoded in real time</span>
      <svg className="hm-viz-wave-svg" viewBox="0 0 560 48" preserveAspectRatio="none" aria-hidden>
        <path d={wave} className="hm-viz-wave" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="hm-viz-fields">
        <span className="hm-viz-field-b" style={{ flex: 3 }}>ID</span>
        <span className="hm-viz-field-b" style={{ flex: 1.4 }}>DLC</span>
        <span className="hm-viz-field-b hm-is-data" style={{ flex: 4.6 }}>Data · 0–8 bytes</span>
        <span className="hm-viz-field-b" style={{ flex: 1.6 }}>CRC</span>
      </span>
      <span className="hm-viz-kicker">Schematic, not a capture</span>
    </div>
  );
}

/** Satellite work: the three numbers the card states, as tiles. */
export function TeamVisual() {
  const stats: [string, string][] = [
    ['30+', 'team members led'],
    ['4', 'years as team lead'],
    ['2', 'finals, best result 9th'],
  ];
  return (
    <div className="hm-viz hm-viz-stats" role="img" aria-label="Model-satellite team: more than 30 members, led for four years, two finals with a best result of 9th place">
      <span className="hm-viz-kicker">Türksat Model Satellite Competition</span>
      <div className="hm-viz-stat-row">
        {stats.map(([v, l]) => (
          <div key={l} className="hm-viz-node hm-viz-stat">
            <span className="hm-viz-stat-v">{v}</span>
            <span className="hm-viz-kicker">{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
