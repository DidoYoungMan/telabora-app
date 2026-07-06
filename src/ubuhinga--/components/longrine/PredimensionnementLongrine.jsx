import { useState, useEffect } from "react";

export default function PredimensionnementLongrine({ data, onChange }) {
  const [nTravees, setNTravees] = useState(data?.nTravees || 1);
  const [spans, setSpans] = useState(data?.spans || [{ L: "" }]);
  const [condAppui, setCondAppui] = useState(data?.condAppui ?? 0);
  const [hSelected, setHSelected] = useState(data?.hSelected || "");
  const [bSelected, setBSelected] = useState(data?.bSelected || "");

  const APPUIS = [
    { label: "Appuis simples", kMin: 10, kMax: 15, desc: "L/15 ≤ h ≤ L/10" },
    { label: "Encastrée sur 2 appuis", kMin: 12, kMax: 15, desc: "L/15 ≤ h ≤ L/12" },
    { label: "Console", kMin: 7, kMax: 10, desc: "L/10 ≤ h ≤ L/7" },
  ];

  const handleNTravees = (n) => {
    setNTravees(n);
    setSpans(Array.from({ length: n }, (_, i) => spans[i] || { L: "" }));
  };

  const cond = APPUIS[condAppui];
  const Lmax = Math.max(...spans.map(s => parseFloat(s.L) || 0), 0);
  const hMin = Lmax > 0 ? Lmax / cond.kMin : null;
  const hMax = Lmax > 0 ? Lmax / cond.kMax : null;
  const hOptions = Array.from({ length: 25 }, (_, i) => 15 + i * 5);
  const hNum = parseFloat(hSelected) || 0;
  const bMin = Math.ceil(0.3 * hNum);
  const bMax = Math.ceil(0.4 * hNum);

  useEffect(() => {
    onChange({ nTravees, spans, condAppui, hSelected, bSelected, Lmax });
  }, [nTravees, spans, condAppui, hSelected, bSelected]);

  const f = (n, d = 1) => (!n || isNaN(n) ? "—" : n.toFixed(d));

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-foreground text-base border-b border-border pb-2">1. Prédimensionnement de la Longrine</h3>

      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
        <strong>Longrine / Poutre rectangulaire :</strong> L/15 ≤ h ≤ L/10 &nbsp;|&nbsp; 0,3h ≤ b ≤ 0,4h
      </div>

      <div>
        <p className="text-sm font-semibold mb-2">Type d'appui :</p>
        <div className="space-y-2">
          {APPUIS.map((c, i) => (
            <label key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${condAppui === i ? "bg-primary/10 border-primary/40" : "border-border hover:bg-secondary/30"}`}>
              <input type="radio" name="condAppuiLG" checked={condAppui === i} onChange={() => setCondAppui(i)} className="accent-primary" />
              <span className="text-sm font-medium flex-1">{c.label}</span>
              <span className="text-xs text-muted-foreground font-mono">{c.desc}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold mb-2 block">Nombre de travées :</label>
        <div className="flex gap-2 flex-wrap">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <button key={n} onClick={() => handleNTravees(n)}
              className={`w-10 h-10 rounded-lg border text-sm font-bold transition-all ${nTravees === n ? "bg-primary text-white border-primary" : "bg-card border-border hover:bg-secondary"}`}>{n}</button>
          ))}
        </div>
      </div>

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
                <input type="number" value={s.L} onChange={e => setSpans(prev => prev.map((sp, idx) => idx === i ? { ...sp, L: e.target.value } : sp))}
                  placeholder="ex: 400" className="w-full px-2 py-1 rounded border border-border bg-background text-center focus:outline-none focus:ring-1 focus:ring-primary" />
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      {Lmax > 0 && (
        <div className="bg-secondary/40 rounded-xl p-4 text-sm font-mono space-y-1">
          <p>L<sub>max</sub> = {Lmax} cm</p>
          <p>h<sub>max</sub> = L/{cond.kMin} = <strong>{f(hMin)} cm</strong> &nbsp;|&nbsp; h<sub>min</sub> = L/{cond.kMax} = <strong>{f(hMax)} cm</strong></p>
        </div>
      )}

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
          <label className="text-xs text-muted-foreground mb-1 block">Largeur b (cm){bMin > 0 ? ` — entre ${bMin} et ${bMax}` : ""}</label>
          <select value={bSelected} onChange={e => setBSelected(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
            <option value="">-- Choisir --</option>
            {[15, 20, 25, 30, 35, 40].map(v => <option key={v} value={v}>{v} cm</option>)}
          </select>
        </div>
      </div>

      {hSelected && bSelected && (
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm font-mono">
          Section : <strong>{bSelected} cm × {hSelected} cm</strong> &nbsp;|&nbsp;
          d = 0,9h = <strong>{f(0.9 * parseFloat(hSelected))} cm</strong>
        </div>
      )}
    </div>
  );
}