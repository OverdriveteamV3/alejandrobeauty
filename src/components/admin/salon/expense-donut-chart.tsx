"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatMoney } from "@/lib/utils";

const COLORS = ["#A020F0", "#7028E4", "#2563FF", "#C4B5FD", "#93C5FD"];

export function ExpenseDonutChart({
  data,
}: {
  data: { name: string; value: number; amountCents: number }[];
}) {
  return (
    <div className="salon-admin-donut h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="58%"
            outerRadius="82%"
            paddingAngle={2}
            strokeWidth={0}
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, _name, item) => {
              const row = item.payload as { amountCents: number };
              return [`${value}% · ${formatMoney(row.amountCents)}`, "Share"];
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul className="salon-admin-donut__legend">
        {data.map((row, index) => (
          <li key={row.name}>
            <span className="salon-admin-donut__swatch" style={{ background: COLORS[index % COLORS.length] }} />
            <span>
              {row.name} <strong>{row.value}%</strong> ({formatMoney(row.amountCents)})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}