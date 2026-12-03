"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const data = [
  { month: "May", clients: 12 },
  { month: "Jun", clients: 16 },
  { month: "Jul", clients: 14 },
  { month: "Aug", clients: 22 },
  { month: "Sep", clients: 26 },
  { month: "Oct", clients: 31 },
  { month: "Nov", clients: 38 },
];

export function DashboardChart() {
  return (
    <div className="h-[235px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 6, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="clientGrowth" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4d9673" stopOpacity={0.19} />
              <stop offset="100%" stopColor="#4d9673" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#edf0ee" strokeDasharray="3 4" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#98a29d", fontSize: 11 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#98a29d", fontSize: 11 }}
            ticks={[0, 10, 20, 30, 40]}
          />
          <Tooltip
            contentStyle={{
              border: "1px solid #e7ebe8",
              borderRadius: 10,
              boxShadow: "0 6px 20px rgba(29,45,37,.08)",
              fontSize: 12,
            }}
            labelStyle={{ color: "#68746e", marginBottom: 4 }}
          />
          <Area
            type="monotone"
            dataKey="clients"
            name="Clients"
            stroke="#438568"
            strokeWidth={2.5}
            fill="url(#clientGrowth)"
            activeDot={{ r: 4, fill: "#438568", stroke: "#fff", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
