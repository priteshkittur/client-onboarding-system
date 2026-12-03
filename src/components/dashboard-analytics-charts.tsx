"use client";

import {
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type RevenuePoint = {
  month: string;
  revenue: number;
};

export type StatusPoint = {
  status: string;
  count: number;
};

const statusColors: Record<string, string> = {
  lead: "#d9a441",
  onboarding: "#6689c7",
  active: "#4d9673",
  offboarded: "#a6ada9",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function RevenueByMonthChart({ data }: { data: RevenuePoint[] }) {
  return (
    <div className="h-[280px] w-full">
      {data.length === 0 || data.every((item) => item.revenue === 0) ? (
        <div className="flex h-full items-center justify-center text-sm text-slate-500">
          No monthly revenue metrics have been recorded yet.
        </div>
      ) : (
        <ResponsiveContainer height="100%" width="100%">
          <LineChart data={data} margin={{ top: 12, right: 12, left: 8, bottom: 4 }}>
            <CartesianGrid stroke="#edf0ee" strokeDasharray="3 4" vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="month"
              tick={{ fill: "#98a29d", fontSize: 11 }}
              tickLine={false}
            />
            <YAxis
              axisLine={false}
              tick={{ fill: "#98a29d", fontSize: 11 }}
              tickFormatter={formatCurrency}
              tickLine={false}
              width={76}
            />
            <Tooltip
              contentStyle={{
                border: "1px solid #e7ebe8",
                borderRadius: 10,
                boxShadow: "0 6px 20px rgba(29,45,37,.08)",
                fontSize: 12,
              }}
              formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
            />
            <Line
              activeDot={{ r: 5 }}
              dataKey="revenue"
              dot={{ r: 3 }}
              name="Revenue"
              stroke="#438568"
              strokeWidth={2.5}
              type="monotone"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export function ClientsByStatusChart({ data }: { data: StatusPoint[] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="relative h-[280px] w-full">
      {total === 0 ? (
        <div className="flex h-full items-center justify-center text-sm text-slate-500">
          No clients to display.
        </div>
      ) : (
        <>
          <ResponsiveContainer height="100%" width="100%">
            <PieChart>
              <Pie
                cx="50%"
                cy="48%"
                data={data.filter((item) => item.count > 0)}
                dataKey="count"
                innerRadius={69}
                nameKey="status"
                outerRadius={100}
                paddingAngle={3}
                stroke="none"
              >
                {data
                  .filter((item) => item.count > 0)
                  .map((item) => (
                    <Cell fill={statusColors[item.status]} key={item.status} />
                  ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  border: "1px solid #e7ebe8",
                  borderRadius: 10,
                  boxShadow: "0 6px 20px rgba(29,45,37,.08)",
                  fontSize: 12,
                }}
              />
              <Legend
                formatter={(value) => (
                  <span className="text-xs capitalize text-slate-600">{value}</span>
                )}
                verticalAlign="bottom"
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-x-0 top-[39%] text-center">
            <p className="text-2xl font-semibold text-slate-900">{total}</p>
            <p className="text-[11px] text-slate-500">clients</p>
          </div>
        </>
      )}
    </div>
  );
}
