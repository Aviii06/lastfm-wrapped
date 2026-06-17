import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import type { FilteredData } from "../types";

export default function Trends({ data }: { data: FilteredData }) {
  const monthly = new Map<string, number>();
  for (const e of data.filteredPlayCounts) {
    const m = e.d.slice(0, 7);
    monthly.set(m, (monthly.get(m) || 0) + e.n);
  }
  const monthlyData = [...monthly.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, plays]) => ({ month, plays }));

  const artistMonthly = new Map<string, Map<string, number>>();
  for (const e of data.filteredPlayCounts) {
    const m = e.d.slice(0, 7);
    if (!artistMonthly.has(m)) artistMonthly.set(m, new Map());
    artistMonthly.get(m)!.set(e.a, (artistMonthly.get(m)!.get(e.a) || 0) + e.n);
  }

  const topArtistNames = [...data.topArtists].slice(0, 5).map(a => a.name);
  const artistColors = ["#f43f5e", "#0ea5e9", "#8b5cf6", "#10b981", "#f59e0b"];

  const topArtistData = [...artistMonthly.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, artists]) => {
      const row: any = { month };
      for (const name of topArtistNames) row[name] = artists.get(name) || 0;
      return row;
    });

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
      <Section title="Monthly Plays">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={monthlyData}>
            <XAxis dataKey="month" tick={{ fill: "#a1a1aa", fontSize: 11 }} tickFormatter={v => v.slice(2)} axisLine={{ stroke: "#1e1e32" }} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} />
            <Tooltip contentStyle={{ background: "#181835", border: "1px solid #333", borderRadius: 8 }} labelStyle={{ color: "#aaa" }} />
            <Line type="monotone" dataKey="plays" stroke="#f43f5e" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Section>

      <Section title="Top 5 Artists Over Time">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={topArtistData}>
            <XAxis dataKey="month" tick={{ fill: "#a1a1aa", fontSize: 11 }} tickFormatter={v => v.slice(2)} axisLine={{ stroke: "#1e1e32" }} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} />
            <Tooltip contentStyle={{ background: "#181835", border: "1px solid #333", borderRadius: 8 }} labelStyle={{ color: "#aaa" }} />
            {topArtistNames.map((name, i) => (
              <Line key={name} type="monotone" dataKey={name} stroke={artistColors[i]} strokeWidth={2} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "#0e0e1e", borderRadius: 14, padding: 24, border: "1px solid #1a1a32" }}>
      <h3 style={{ margin: "0 0 16px 0", fontSize: 16, fontWeight: 600, color: "#eaeaea" }}>{title}</h3>
      {children}
    </div>
  );
}
