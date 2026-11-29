// ARC-Challenge accuracy (%) with reasoning off. null = not measured yet.
// josieNote / baseNote: how a result differs from our default run; marked with * / † and listed under the chart.
const RESULTS: {
  size: string;
  base: string;
  josie: number | null;
  baseScore: number | null;
  josieNote?: string;
  baseNote?: string;
}[] = [
  { size: "0.8B", base: "Qwen3.5-0.8B", josie: 66.4, baseScore: 63.6 },
  { size: "2B", base: "Qwen3.5-2B", josie: 81.9, baseScore: 41.7 },
  {
    size: "3B",
    base: "Ministral-3-3B-Base-2512",
    josie: null,
    baseScore: 85.5,
    baseNote: "Ministral 3 base scores as reported by Mistral (Ministral 3 paper), not run in our setup.",
  },
  { size: "4B", base: "Qwen3.5-4B", josie: 92.0, baseScore: 51.5 },
  {
    size: "8B",
    base: "Ministral-3-8B-Base-2512",
    josie: null,
    baseScore: 88.0,
    baseNote: "Ministral 3 base scores as reported by Mistral (Ministral 3 paper), not run in our setup.",
  },
  { size: "9B", base: "Qwen3.5-9B", josie: 94.5, baseScore: 54.5, josieNote: "JOSIE-3 9B measured with 8-bit quantized weights." },
];

const TICKS = [0, 25, 50, 75, 100];

const format = (value: number | null, mark = "") => (value === null ? "Pending" : `${value.toFixed(1)}%${mark}`);
const josieMark = (row: (typeof RESULTS)[number]) => (row.josieNote ? "*" : "");
const baseMark = (row: (typeof RESULTS)[number]) => (row.baseNote ? "†" : "");
const NOTES = [
  ...new Set(
    RESULTS.flatMap((row) => [
      ...(row.josieNote ? [`* ${row.josieNote}`] : []),
      ...(row.baseNote ? [`† ${row.baseNote}`] : []),
    ]),
  ),
];

function delta(josie: number | null, base: number | null) {
  if (josie === null || base === null) return null;
  const points = josie - base;
  return `${points >= 0 ? "+" : "−"}${Math.abs(points).toFixed(1)} pts vs base`;
}

function Bar({ series, value, label, mark }: { series: "josie" | "base"; value: number | null; label: boolean; mark?: string }) {
  if (value === null) return <div className={`benchBar ${series} pending`}><span>Pending</span></div>;
  return (
    <div className={`benchBar ${series}`}>
      <i style={{ width: `${value}%` }} />
      {label && <span style={{ left: `calc(${value}% + 8px)` }}>{format(value, mark)}</span>}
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
            aria-label={`${row.size}: JOSIE-3 ${format(row.josie)}${row.josieNote ? ` (${row.josieNote})` : ""}, ${row.base} ${format(row.baseScore)}${row.baseNote ? ` (${row.baseNote})` : ""}`}
          >
            <div className="benchName"><strong>{row.size}</strong><span>vs {row.base}</span></div>
            <div className="benchTrack">
              <Bar series="josie" value={row.josie} label mark={josieMark(row)} />
              <Bar series="base" value={row.baseScore} label={Boolean(row.baseNote)} mark={baseMark(row)} />
              <div className="benchTip" aria-hidden="true">
                <div><b>{format(row.josie, josieMark(row))}</b><span className="josie">JOSIE-3 {row.size}</span></div>
                <div><b>{format(row.baseScore, baseMark(row))}</b><span className="base">{row.base}</span></div>
                {change && <p>{change}</p>}
                {row.josieNote && <p>* {row.josieNote}</p>}
                {row.baseNote && <p>† {row.baseNote}</p>}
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
        {NOTES.map((note) => <span key={note}> {note}</span>)}
      </figcaption>
      <details className="benchTable">
        <summary>View as table</summary>
        <table>
          <thead><tr><th>Size</th><th>JOSIE-3</th><th>Base model</th><th>Base</th></tr></thead>
          <tbody>
            {RESULTS.map((row) => (
              <tr key={row.size}>
                <td>{row.size}</td><td>{format(row.josie, josieMark(row))}</td><td>{row.base}</td><td>{format(row.baseScore, baseMark(row))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
