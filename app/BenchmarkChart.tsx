// ARC-Challenge accuracy (%) with reasoning off. null = not measured yet.
// note: how a JOSIE-3 result differs from the default run; marked with * and listed under the chart.
const RESULTS: { size: string; base: string; josie: number | null; baseScore: number | null; note?: string }[] = [
  { size: "0.8B", base: "Qwen3.5-0.8B", josie: 66.4, baseScore: 63.6 },
  { size: "2B", base: "Qwen3.5-2B", josie: 81.9, baseScore: 41.7 },
  { size: "3B", base: "Ministral-3-3B-Instruct-2512", josie: null, baseScore: null },
  { size: "4B", base: "Qwen3.5-4B", josie: 92.0, baseScore: 51.5 },
  { size: "9B", base: "Qwen3.5-9B", josie: 94.5, baseScore: 54.5, note: "JOSIE-3 9B measured with 8-bit quantized weights." },
];

const TICKS = [0, 25, 50, 75, 100];

const format = (value: number | null, note?: string) =>
  value === null ? "Pending" : `${value.toFixed(1)}%${note ? "*" : ""}`;

function delta(josie: number | null, base: number | null) {
  if (josie === null || base === null) return null;
  const points = josie - base;
  return `${points >= 0 ? "+" : "−"}${Math.abs(points).toFixed(1)} pts vs base`;
}

function Bar({ series, value, label, note }: { series: "josie" | "base"; value: number | null; label: boolean; note?: string }) {
  if (value === null) return <div className={`benchBar ${series} pending`}><span>Pending</span></div>;
  return (
    <div className={`benchBar ${series}`}>
      <i style={{ width: `${value}%` }} />
      {label && <span style={{ left: `calc(${value}% + 8px)` }}>{format(value, note)}</span>}
    </div>
  );
}

export default function BenchmarkChart() {
  return (
    <figure className="benchChart">
      <div className="benchLegend" aria-hidden="true">
        <span><i className="josie" />JOSIE-3</span>
        <span><i className="base" />Base model</span>
      </div>
      {RESULTS.map((row) => {
        const change = delta(row.josie, row.baseScore);
        return (
          <div
            className="benchRow"
            key={row.size}
            tabIndex={0}
            aria-label={`${row.size}: JOSIE-3 ${format(row.josie)}${row.note ? ` (${row.note})` : ""}, ${row.base} ${format(row.baseScore)}`}
          >
            <div className="benchName"><strong>{row.size}</strong><span>vs {row.base}</span></div>
            <div className="benchTrack">
              <Bar series="josie" value={row.josie} label note={row.note} />
              <Bar series="base" value={row.baseScore} label={false} />
              <div className="benchTip" aria-hidden="true">
                <div><b>{format(row.josie, row.note)}</b><span className="josie">JOSIE-3 {row.size}</span></div>
                <div><b>{format(row.baseScore)}</b><span className="base">{row.base}</span></div>
                {change && <p>{change}</p>}
                {row.note && <p>* {row.note}</p>}
              </div>
            </div>
          </div>
        );
      })}
      <div className="benchAxis" aria-hidden="true">
        <div />
        <div className="benchTicks">
          {TICKS.map((tick) => <span key={tick} style={{ left: `${tick}%` }}>{tick}</span>)}
        </div>
      </div>
      <figcaption>
        ARC-Challenge accuracy (%), reasoning off.
        {RESULTS.filter((row) => row.note).map((row) => <span key={row.size}> * {row.note}</span>)}
      </figcaption>
      <details className="benchTable">
        <summary>View as table</summary>
        <table>
          <thead><tr><th>Size</th><th>JOSIE-3</th><th>Base model</th><th>Base</th></tr></thead>
          <tbody>
            {RESULTS.map((row) => (
              <tr key={row.size}>
                <td>{row.size}</td><td>{format(row.josie, row.note)}</td><td>{row.base}</td><td>{format(row.baseScore)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
