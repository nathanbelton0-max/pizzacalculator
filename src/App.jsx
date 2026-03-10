import { useState, useMemo } from "react";

const STYLES = {
  neapolitan: { label: "Neapolitan", emoji: "🔥", hydration: 63, salt: 2.5, oil: 0, sugar: 0, ballWeight: 250, note: "High heat, pillowy cornicione, 60-90 sec bake" },
  newYork: { label: "New York", emoji: "🗽", hydration: 62, salt: 2, oil: 2, sugar: 1, ballWeight: 280, note: "Foldable, chewy, slightly crispy bottom" },
  canotto: { label: "Canotto", emoji: "🎈", hydration: 73, salt: 2.5, oil: 0, sugar: 0, ballWeight: 290, note: "Ultra airy, boat-like crust, very wet dough" },
  tondaRomana: { label: "Tonda Romana", emoji: "🪙", hydration: 53, salt: 2.5, oil: 1, sugar: 0, ballWeight: 180, note: "Ultra thin, crispy, cracker-like Roman style" },
  homeOven: { label: "Home Oven", emoji: "🏠", hydration: 65, salt: 2.5, oil: 2, sugar: 1, ballWeight: 265, note: "Optimised for 250C home ovens, extra oil for browning" },
  sicilian: { label: "Sicilian / Pan", emoji: "⚜️", hydration: 78, salt: 2.5, oil: 3, sugar: 1, ballWeight: 400, note: "Thick, focaccia-like, baked in an oiled pan" },
};

const YEASTS = {
  idy: { label: "Instant Dry Yeast", multiplier: 1 },
  ady: { label: "Active Dry Yeast", multiplier: 1.25 },
  fresh: { label: "Fresh Yeast", multiplier: 3.0 },
};

function calcYeastPct(hours, tempC, isRefrigerator = false) {
  if (hours <= 0) return 0;
  const activityFactor = Math.pow(2.5, (tempC - 21) / 10);
  return (isRefrigerator ? 1.4 : 0.82) / (hours * activityFactor);
}

function calcCombinedYeastPct(roomHours, roomTemp, fridgeHours, fridgeTemp) {
  if (roomHours <= 0 && fridgeHours <= 0) return 0;
  if (roomHours <= 0) return calcYeastPct(fridgeHours, fridgeTemp, true);
  if (fridgeHours <= 0) return calcYeastPct(roomHours, roomTemp, false);
  const roomActivity = Math.pow(2.5, (roomTemp - 21) / 10);
  const fridgeActivity = Math.pow(2.5, (fridgeTemp - 21) / 10);
  const equivalentHours = roomHours + (fridgeHours * fridgeActivity) / roomActivity;
  return 0.82 / (equivalentHours * roomActivity);
}

function fmt(n) { return n < 0.1 && n > 0 ? n.toFixed(2) : n.toFixed(1); }

export default function PizzaCalculator() {
  const [style, setStyle] = useState("neapolitan");
  const [numPizzas, setNumPizzas] = useState(4);
  const [ballWeight, setBallWeight] = useState(250);
  const [hydration, setHydration] = useState(63);
  const [salt, setSalt] = useState(2.5);
  const [oil, setOil] = useState(0);
  const [sugar, setSugar] = useState(0);
  const [yeastType, setYeastType] = useState("idy");
  const [roomHours, setRoomHours] = useState(8);
  const [roomTemp, setRoomTemp] = useState(21);
  const [fridgeHours, setFridgeHours] = useState(16);
  const [fridgeTemp, setFridgeTemp] = useState(4);
  const [useFridge, setUseFridge] = useState(true);
  const [unitSystem, setUnitSystem] = useState("metric");

  function applyStyle(key) {
    const s = STYLES[key];
    setStyle(key); setHydration(s.hydration); setSalt(s.salt); setOil(s.oil); setSugar(s.sugar); setBallWeight(s.ballWeight);
  }

  const recipe = useMemo(() => {
    const totalDough = numPizzas * ballWeight;
    const divisor = 1 + hydration / 100 + salt / 100 + oil / 100 + sugar / 100;
    const flour = totalDough / divisor;
    let yeastPctIDY = useFridge
      ? calcCombinedYeastPct(roomHours, roomTemp, fridgeHours, fridgeTemp)
      : calcYeastPct(roomHours, roomTemp, false);
    yeastPctIDY = Math.max(0.005, Math.min(yeastPctIDY, 2.0));
    const yeastG = flour * (yeastPctIDY / 100) * YEASTS[yeastType].multiplier;
    return { flour, water: flour * (hydration / 100), saltG: flour * (salt / 100), oilG: flour * (oil / 100), sugarG: flour * (sugar / 100), yeastG, yeastPctIDY, totalDough };
  }, [numPizzas, ballWeight, hydration, salt, oil, sugar, yeastType, roomHours, roomTemp, fridgeHours, fridgeTemp, useFridge]);

  const totalHours = useFridge ? roomHours + fridgeHours : roomHours;
  const dg = (g) => unitSystem === "imperial" ? `${(g / 28.35).toFixed(1)} oz` : `${fmt(g)} g`;

  // Dough formula sliders with emoji
  const doughSliders = [
    { emoji: "💧", label: "Hydration", val: hydration, set: setHydration, min: 48, max: 85, step: 1, unit: "%" },
    { emoji: "🧂", label: "Salt",      val: salt,      set: setSalt,      min: 1,  max: 3.5, step: 0.1, unit: "%" },
    { emoji: "🫒", label: "Olive Oil", val: oil,       set: setOil,       min: 0,  max: 6,   step: 0.5, unit: "%" },
    { emoji: "🍬", label: "Sugar",     val: sugar,     set: setSugar,     min: 0,  max: 3,   step: 0.5, unit: "%" },
  ];

  return (
    <div style={{ fontFamily: "Georgia, serif", minHeight: "100vh", background: "#1A3580", color: "#E8F0FF" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input[type=range] { -webkit-appearance: none; width: 100%; height: 4px; border-radius: 2px; background: #2E4FA8; outline: none; cursor: pointer; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%; background: #FFD700; cursor: pointer; border: 2px solid #1A3580; box-shadow: 0 2px 6px rgba(0,0,0,0.4); }
        .sb { border: 1.5px solid #4268C4; background: transparent; color: #C8D8F8; padding: 8px 12px; border-radius: 6px; cursor: pointer; font-family: Georgia,serif; font-size: 13px; transition: all 0.15s; }
        .sb:hover { background: #2A4490; }
        .sb.on { background: #FFD700; color: #1A3580; border-color: #FFD700; font-weight: 700; }
        .tb { border: 1.5px solid #4268C4; background: transparent; color: #C8D8F8; padding: 5px 14px; border-radius: 4px; cursor: pointer; font-family: monospace; font-size: 12px; }
        .tb.on { background: #FFD700; color: #1A3580; border-color: #FFD700; font-weight: 700; }
        select, .ni { background: #243F7A; border: 1.5px solid #4268C4; color: #E8F0FF; padding: 7px 10px; border-radius: 6px; font-size: 14px; }
        .ni { font-family: monospace; font-size: 15px; width: 80px; text-align: center; }
        select { font-family: Georgia,serif; width: 100%; cursor: pointer; }
        .sl { font-size: 10px; letter-spacing: .15em; text-transform: uppercase; color: #8AAAE0; margin-bottom: 8px; font-family: monospace; }
        .dv { border: none; border-top: 1px solid #2E4FA8; margin: 20px 0; }
        .ir { display: flex; justify-content: space-between; align-items: baseline; padding: 10px 0; border-bottom: 1px dashed #2E4FA8; }
        .ir:last-child { border-bottom: none; }
        .cb { width: 28px; height: 28px; border: 1.5px solid #4268C4; background: transparent; border-radius: 4px; cursor: pointer; font-size: 16px; color: #C8D8F8; display: flex; align-items: center; justify-content: center; }
        .cb:hover { background: #2A4490; }
        .fs { background: rgba(255,255,255,0.06); border: 1px solid #4268C4; border-radius: 8px; padding: 14px; }
      `}</style>

      {/* Header */}
      <div style={{ background: "#0F1D4A", padding: "24px 28px 20px", borderBottom: "3px solid #FFD700" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div style={{ color: "#8AAAE0", fontSize: 11, letterSpacing: "0.2em", fontFamily: "monospace", marginBottom: 6 }}>FREE PIZZA DOUGH CALCULATOR</div>
            <h1 style={{ fontSize: 30, fontWeight: 900, color: "#FFD700", fontFamily: "Georgia,serif" }}>🍕 Nathan Belton's Pizza Calculator</h1>
            <p style={{ color: "#C8D8F8", fontSize: 13, marginTop: 4 }}>Baker's math · Dynamic yeast scaling · 6 pizza styles</p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className={`tb ${unitSystem === "metric" ? "on" : ""}`} onClick={() => setUnitSystem("metric")}>g</button>
            <button className={`tb ${unitSystem === "imperial" ? "on" : ""}`} onClick={() => setUnitSystem("imperial")}>oz</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "24px 20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>

        {/* LEFT PANEL */}
        <div>
          {/* Style selector */}
          <div style={{ marginBottom: 24 }}>
            <div className="sl">Pizza Style</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {Object.entries(STYLES).map(([k, s]) => (
                <button key={k} className={`sb ${style === k ? "on" : ""}`} onClick={() => applyStyle(k)}>{s.emoji} {s.label}</button>
              ))}
            </div>
            <div style={{ marginTop: 10, fontSize: 12, color: "#A0BEE8", fontStyle: "italic", padding: "8px 12px", background: "rgba(255,255,255,0.06)", borderRadius: 6, border: "1px solid #4268C4" }}>
              {STYLES[style].note}
            </div>
          </div>

          <hr className="dv" />

          {/* Quantity */}
          <div style={{ marginBottom: 24 }}>
            <div className="sl">Quantity</div>
            <div style={{ display: "flex", gap: 24 }}>
              {[["Pizzas", numPizzas, setNumPizzas, 1, 50, 1], ["Ball weight (g)", ballWeight, setBallWeight, 100, 600, 5]].map(([label, val, set, min, max, step]) => (
                <div key={label}>
                  <div style={{ fontSize: 12, color: "#8AAAE0", marginBottom: 6 }}>{label}</div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <button className="cb" onClick={() => set(Math.max(min, val - step))}>−</button>
                    <input className="ni" type="number" min={min} max={max} value={val} onChange={e => set(Number(e.target.value))} />
                    <button className="cb" onClick={() => set(Math.min(max, val + step))}>+</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <hr className="dv" />

          {/* Dough formula sliders with emojis */}
          <div style={{ marginBottom: 24 }}>
            <div className="sl">Dough Formula (Baker's %)</div>
            {doughSliders.map(({ emoji, label, val, set, min, max, step, unit }) => (
              <div style={{ marginBottom: 16 }} key={label}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13, color: "#C8D8F8" }}>
                  <span>{emoji} {label}</span>
                  <span style={{ fontFamily: "monospace", color: "#FFD700", fontWeight: 500 }}>{Number(val).toFixed(step < 1 ? 1 : 0)}{unit}</span>
                </div>
                <input type="range" min={min} max={max} step={step} value={val} onChange={e => set(Number(e.target.value))} />
              </div>
            ))}
          </div>

          <hr className="dv" />

          {/* Yeast */}
          <div style={{ marginBottom: 24 }}>
            <div className="sl">Yeast Type</div>
            <select value={yeastType} onChange={e => setYeastType(e.target.value)}>
              {Object.entries(YEASTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>

          <hr className="dv" />

          {/* Fermentation */}
          <div>
            <div className="sl">Fermentation Schedule</div>
            <div className="fs" style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: "#C8D8F8", marginBottom: 10, fontWeight: 600 }}>🏡 Room Temperature</div>
              {[["⏳ Duration", roomHours, setRoomHours, 0, 48, 1, "h"], ["🌡️ Temperature", roomTemp, setRoomTemp, 15, 32, 1, "°C"]].map(([label, val, set, min, max, step, unit]) => (
                <div style={{ marginBottom: label.includes("Temperature") ? 0 : 16 }} key={label}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13, color: "#C8D8F8" }}>
                    <span>{label}</span>
                    <span style={{ fontFamily: "monospace", color: "#FFD700", fontWeight: 500 }}>{val}{unit}</span>
                  </div>
                  <input type="range" min={min} max={max} step={step} value={val} onChange={e => set(Number(e.target.value))} />
                </div>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <button className={`tb ${useFridge ? "on" : ""}`} onClick={() => setUseFridge(!useFridge)}>
                {useFridge ? "✓" : "+"} Refrigerator stage
              </button>
            </div>

            {useFridge && (
              <div className="fs">
                <div style={{ fontSize: 13, color: "#C8D8F8", marginBottom: 10, fontWeight: 600 }}>🧊 Refrigerator</div>
                {[["⏳ Duration", fridgeHours, setFridgeHours, 0, 96, 1, "h"], ["🌡️ Temperature", fridgeTemp, setFridgeTemp, 2, 10, 1, "°C"]].map(([label, val, set, min, max, step, unit]) => (
                  <div style={{ marginBottom: label.includes("Temperature") ? 0 : 16 }} key={label}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13, color: "#C8D8F8" }}>
                      <span>{label}</span>
                      <span style={{ fontFamily: "monospace", color: "#FFD700", fontWeight: 500 }}>{val}{unit}</span>
                    </div>
                    <input type="range" min={min} max={max} step={step} value={val} onChange={e => set(Number(e.target.value))} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div>
          <div style={{ background: "#162D6A", border: "2px solid #4268C4", borderRadius: 12, padding: 24, position: "sticky", top: 20 }}>
            <div className="sl" style={{ marginBottom: 4 }}>Your Dough Recipe</div>
            <h2 style={{ fontSize: 22, fontWeight: 700, fontFamily: "Georgia,serif", marginBottom: 4, color: "#FFD700" }}>
              {numPizzas}× {STYLES[style].label} Pizza
            </h2>
            <div style={{ fontFamily: "monospace", fontSize: 12, color: "#8AAAE0", marginBottom: 20 }}>
              {dg(recipe.totalDough)} total · {totalHours}h ferment
            </div>

            {[
              { name: "🌾 Flour", val: recipe.flour, pct: "100%" },
              { name: "💧 Water", val: recipe.water, pct: `${hydration}%` },
              { name: "🧂 Salt", val: recipe.saltG, pct: `${salt.toFixed(1)}%` },
              { name: `🧫 ${YEASTS[yeastType].label}`, val: recipe.yeastG, pct: `${(recipe.yeastPctIDY * YEASTS[yeastType].multiplier).toFixed(3)}%` },
              ...(oil > 0 ? [{ name: "🫒 Olive Oil", val: recipe.oilG, pct: `${oil.toFixed(1)}%` }] : []),
              ...(sugar > 0 ? [{ name: "🍬 Sugar", val: recipe.sugarG, pct: `${sugar.toFixed(1)}%` }] : []),
            ].map(({ name, val, pct }) => (
              <div className="ir" key={name}>
                <div>
                  <div style={{ fontSize: 14, color: "#C8D8F8" }}>{name}</div>
                  <div style={{ fontFamily: "monospace", fontSize: 11, color: "#8AAAE0" }}>{pct}</div>
                </div>
                <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 500, color: "#FFD700" }}>{dg(val)}</div>
              </div>
            ))}

            <div style={{ marginTop: 20, background: "rgba(255,215,0,0.08)", border: "1px solid #4268C4", borderRadius: 8, padding: 14 }}>
              <div style={{ fontFamily: "monospace", fontSize: 11, color: "#8AAAE0", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".1em" }}>Fermentation</div>
              {roomHours > 0 && <div style={{ fontSize: 13, color: "#C8D8F8", marginBottom: 4 }}>🌡️ {roomHours}h at {roomTemp}°C</div>}
              {useFridge && fridgeHours > 0 && <div style={{ fontSize: 13, color: "#C8D8F8", marginBottom: 4 }}>🧊 {fridgeHours}h in fridge ({fridgeTemp}°C)</div>}
              <div style={{ fontFamily: "monospace", fontSize: 12, color: "#FFD700", marginTop: 8, fontWeight: 500 }}>
                Total: {totalHours}h ({(totalHours / 24).toFixed(1)} days)
              </div>
            </div>

            <div style={{ marginTop: 14, fontSize: 12, color: "#8AAAE0", fontStyle: "italic", textAlign: "center" }}>
              {hydration < 56 ? "Stiff dough — easy to shape, crispy result" : hydration < 66 ? "Balanced — versatile and forgiving" : hydration < 76 ? "Wet dough — open crumb, requires experience" : "Very wet — advanced technique needed"}
            </div>

            <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px dashed #4268C4" }}>
              <div style={{ fontFamily: "monospace", fontSize: 11, color: "#8AAAE0", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".1em" }}>Per ball ({ballWeight}g)</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, fontSize: 12 }}>
                {[["Flour", recipe.flour], ["Water", recipe.water], ["Salt", recipe.saltG], ["Yeast", recipe.yeastG],
                  ...(oil > 0 ? [["Oil", recipe.oilG]] : []),
                  ...(sugar > 0 ? [["Sugar", recipe.sugarG]] : [])
                ].map(([n, v]) => (
                  <div key={n} style={{ color: "#C8D8F8" }}>
                    <span style={{ color: "#8AAAE0" }}>{n}: </span>
                    <span style={{ fontFamily: "monospace" }}>{dg(v / numPizzas)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16, padding: 16, background: "#0F1D4A", border: "1px solid #2E4FA8", borderRadius: 8, color: "#C8D8F8", fontSize: 12, lineHeight: 1.7 }}>
            <div style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: ".15em", textTransform: "uppercase", color: "#8AAAE0", marginBottom: 8 }}>Pro Tips</div>
            {recipe.yeastG < 0.3 && <p style={{ marginBottom: 6 }}>⚠️ Very small yeast ({fmt(recipe.yeastG)}g) — dissolve in water first.</p>}
            {hydration > 70 && <p style={{ marginBottom: 6 }}>💧 High hydration: stretch-and-fold every 30 min for first 2h.</p>}
            {!useFridge && roomHours < 8 && <p style={{ marginBottom: 6 }}>⏱️ Short ferment may produce less flavour.</p>}
            {useFridge && fridgeHours >= 24 && <p style={{ marginBottom: 6 }}>🧊 {fridgeHours}h cold ferment develops complex flavour. Remove 2h before baking.</p>}
            <p>🌡️ Ideal final dough temp: 23–27°C. Control via water temperature.</p>
          </div>
        </div>
      </div>

      <div style={{ textAlign: "center", padding: "16px 0 28px", color: "#4268C4", fontSize: 11, fontFamily: "monospace" }}>
        Yeast model: TXCraig1 Baker's Yeast Prediction · Baker's Math
      </div>
    </div>
  );
}
