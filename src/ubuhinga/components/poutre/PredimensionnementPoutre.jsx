import { useState, useEffect } from "react";

const COND_APPUI = [
  { label: "Appuis simples (bi-appuyée)", kMin: 10, kMax: 15, desc: "L/15 ≤ h ≤ L/10" },
  { label: "Encastrée sur 2 appuis", kMin: 12, kMax: 15, desc: "L/15 ≤ h ≤ L/12" },
  { label: "Console / porte-à-faux", kMin: 7, kMax: 10, desc: "L/10 ≤ h ≤ L/7" },
];

export default function PredimensionnementPoutre({ data, onChange }) {
  const [nTravees, setNTravees] = useState(data?.nTravees || 1);
  const [spans, setSpans] = useState(data?.spans || [{ L: "" }]);
  const [condAppui, setCondAppui] = useState(data?.condAppui ?? 0);
  const [hSelected, setHSelected] = useState(data?.hSelected || "");
  const [b0, setB0] = useState(data?.b0 || "");
  const [dalle_h, setDalleH] = useState(data?.dalle_h || "");
  const [b_table, setBTable] = useState(data?.b_table || "");

  const handleNTravees = (n) => {
    const num = parseInt(n) || 1;
    setNTravees(num);
    setSpans(Array.from({ length: num }, (_, i) => spans[i] || { L: "" }));
  };

  const setSpanL = (i, v) => setSpans(prev => prev.map((s, idx) => idx === i ? { ...s, L: v } : s));

  const cond = COND_APPUI[condAppui];
  const Lmax = Math.max(...spans.map(s => parseFloat(s.L) || 0), 0);
  const hMin = Lmax > 0 ? Lmax / cond.kMin : null; // en cm
  const hMax = Lmax > 0 ? Lmax / cond.kMax : null;
  const hOptions = Array.from({ length: 29 }, (_, i) => 20 + i * 5); // 20..160cm

  const hNum = parseFloat(hSelected) || 0;
  const b0Num = parseFloat(b0) || 0;
  const hfNum = parseFloat(dalle_h) || 0;
  const b0_calc_min = Math.ceil(0.3 * hNum);
  const b0_calc_max = Math.ceil(0.4 * hNum);
  const b_table_max = Lmax > 0 ? (Lmax / 10 + b0Num) : null;

  useEffect(() => {
    onChange({ nTravees, spans, condAppui, hSelected, b0, dalle_h, b_table, Lmax });
  }, [nTravees, spans, condAppui, hSelected, b0, dalle_h, b_table]);

  const f = (n, d = 1) => (!n || isNaN(n) ? "—" : n.toFixed(d));

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">
        1. Prédimensionnement de la Poutre en T
      </h3>

      {/* Conditions d'appui */}
      <div>
        <p className="text-sm font-semibold mb-2">Type d'appui :</p>
        <div className="space-y-2">
          {COND_APPUI.map((c, i) => (
            <label key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${condAppui === i ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="radio" name="condAppui" checked={condAppui === i} onChange={() => setCondAppui(i)} className="accent-primary" />
              <span className="text-sm font-medium flex-1">{c.label}</span>
              <span className="text-xs text-muted-foreground font-mono">{c.desc}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Nombre de travées */}
      <div>
        <label className="text-sm font-semibold mb-2 block">Nombre de travées :</label>
        <div className="flex gap-2 flex-wrap">
          {[1, 2, 3, 4, 5, 6, 7].map(n => (
            <button key={n} onClick={() => handleNTravees(n)}
              className={`w-10 h-10 rounded-lg border text-sm font-bold transition-all ${nTravees === n ? "bg-primary text-white border-primary" : "bg-card border-border hover:bg-secondary"}`}>{n}</button>
          ))}
        </div>
      </div>

      {/* Portées */}
      <div>
        <p className="text-sm font-semibold mb-2">Portées (cm) :</p>
        <table className="w-full border-collapse text-sm">
          <thead><tr className="bg-primary/10">
            <th className="border border-border px-3 py-2 text-left">Travée</th>
            <th className="border border-border px-3 py-2 text-center">L (cm)</th>
          </tr></thead>
          <tbody>{spans.map((s, i) => (
            <tr key={i}>
              <td className="border border-border px-3 py-2 font-medium">T{i + 1}</td>
              <td className="border border-border px-2 py-1">
                <input type="number" value={s.L} onChange={e => setSpanL(i, e.target.value)} placeholder="ex: 500"
                  className="w-full px-2 py-1 rounded border border-border bg-background text-center focus:outline-none focus:ring-1 focus:ring-primary" />
              </td>
            </tr>
          ))}</tbody>
        </table>
        {Lmax > 0 && <p className="text-xs text-muted-foreground mt-1">L<sub>max</sub> = <strong>{Lmax} cm</strong></p>}
      </div>

      {/* Résultat ht */}
      {Lmax > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p>Formule : {cond.desc}</p>
          {hMax && <p>h<sub>min</sub> = L/{cond.kMin} = {Lmax}/{cond.kMin} = <strong>{f(hMax)} cm</strong></p>}
          {hMin && <p>h<sub>max</sub> = L/{cond.kMax} = {Lmax}/{cond.kMax} = <strong>{f(hMin)} cm</strong></p>}
          {hMax && <p>0,3h ≤ b₀ ≤ 0,4h</p>}
        </div>
      )}

      {/* Dimensions retenues */}
      <div className="space-y-4">
        <p className="text-sm font-semibold">Dimensions retenues :</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Hauteur h (cm)</label>
            <select value={hSelected} onChange={e => setHSelected(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">-- Choisir --</option>
              {hOptions.map(v => <option key={v} value={v}>{v} cm</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Largeur âme b₀ (cm){b0_calc_min > 0 ? ` — entre ${b0_calc_min} et ${b0_calc_max} cm` : ""}</label>
            <input type="number" value={b0} onChange={e => setB0(e.target.value)} placeholder={b0_calc_min ? `${b0_calc_min}–${b0_calc_max}` : "ex: 20"}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Épaisseur table h<sub>f</sub> = dalle (cm)</label>
            <input type="number" value={dalle_h} onChange={e => setDalleH(e.target.value)} placeholder="ex: 15"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Largeur table b<sub>eff</sub> (cm){b_table_max ? ` ≤ ${f(b_table_max, 0)} cm` : ""}</label>
            <input type="number" value={b_table} onChange={e => setBTable(e.target.value)} placeholder={b_table_max ? `≤ ${f(b_table_max, 0)}` : "ex: 140"}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
        </div>

        {b_table_max && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm">
            <p className="font-semibold text-blue-800">Largeur de table efficace (BAEL A.4.1.3) :</p>
            <p className="font-mono mt-1">b<sub>eff</sub> ≤ L/10 + b₀ = {f(Lmax / 10, 1)} + {b0 || "b₀"} = <strong>{f(b_table_max, 1)} cm</strong></p>
          </div>
        )}

        {hSelected && b0 && (
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono space-y-1">
            <p className="font-bold text-foreground">Section retenue :</p>
            <p>h = <strong>{hSelected} cm</strong> &nbsp;|&nbsp; b₀ = <strong>{b0} cm</strong></p>
            {dalle_h && <p>h<sub>f</sub> = <strong>{dalle_h} cm</strong> &nbsp;|&nbsp; b<sub>eff</sub> = <strong>{b_table || "—"} cm</strong></p>}
            <p>d = 0,9h = <strong>{f(0.9 * hNum)} cm</strong></p>
          </div>
        )}
      </div>
    </div>
  );
}