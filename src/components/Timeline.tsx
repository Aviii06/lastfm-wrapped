import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { PlayCount } from "../types";

export default function Timeline({ data }: { data: PlayCount[] }) {
  const firstSeen = new Map<string, string>();
  for (const e of data) {
    if (!firstSeen.has(e.a) || e.d < firstSeen.get(e.a)!) {
      firstSeen.set(e.a, e.d);
    }
  }

  const monthlyNew = new Map<string, number>();
  for (const [artist, date] of firstSeen) {
    const m = date.slice(0, 7);
    monthlyNew.set(m, (monthlyNew.get(m) || 0) + 1);
  }

  const monthlyPlays = new Map<string, number>();
  for (const e of data) {
    const m = e.d.slice(0, 7);
    monthlyPlays.set(m, (monthlyPlays.get(m) || 0) + e.n);
  }

  const allMonths = new Set([...monthlyNew.keys(), ...monthlyPlays.keys()]);
  const sortedMonths = [...allMonths].sort();

  let cumulative = 0;
  const chartData = sortedMonths.map(m => {
    cumulative += monthlyNew.get(m) || 0;
    return {
      month: m,
      plays: monthlyPlays.get(m) || 0,
      newArtists: monthlyNew.get(m) || 0,
      cumulative,
    };
  });

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
      <Section title="Monthly Plays">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData}>
            <XAxis dataKey="month" tick={{ fill: "#a1a1aa", fontSize: 11 }} tickFormatter={v => v.slice(2)} axisLine={{ stroke: "#1e1e32" }} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} />
            <Tooltip contentStyle={{ background: "#181835", border: "1px solid #333", borderRadius: 8 }} labelStyle={{ color: "#aaa" }} />
            <Line type="monotone" dataKey="plays" stroke="#f43f5e" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Section>

      <Section title="Artist Discovery">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData}>
            <XAxis dataKey="month" tick={{ fill: "#a1a1aa", fontSize: 11 }} tickFormatter={v => v.slice(2)} axisLine={{ stroke: "#1e1e32" }} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} />
            <Tooltip contentStyle={{ background: "#181835", border: "1px solid #333", borderRadius: 8 }} labelStyle={{ color: "#aaa" }} />
            <Line type="monotone" dataKey="cumulative" stroke="#0ea5e9" strokeWidth={2.5} dot={false} name="Total Artists" />
            <Line type="monotone" dataKey="newArtists" stroke="#8b5cf6" strokeWidth={1.5} dot={false} name="New This Month" />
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
