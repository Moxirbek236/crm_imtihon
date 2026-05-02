"use client";

import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";

const chartData = [
  { month: "Jan", value: -20 },
  { month: "Feb", value: -15 },
  { month: "Mar", value: -10 },
  { month: "Apr", value: -5 },
  { month: "May", value: -8 },
  { month: "Jun", value: -12 },
  { month: "Jul", value: -18 },
  { month: "Aug", value: -22 },
  { month: "Sep", value: -28 },
  { month: "Oct", value: -40 },
  { month: "Nov", value: -75 },
  { month: "Dec", value: -95 },
];

export function ExpensesChart() {
  return (
    <Card className="flex-1 bg-white border border-border">
      <CardContent className="p-4  rounded-lg">
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d8b4fe" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#d8b4fe" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="0"
              stroke="#f0f0f0"
              vertical={false}
            />
            <XAxis dataKey="month" stroke="#666" style={{ fontSize: "12px" }} />
            <YAxis
              stroke="#666"
              style={{ fontSize: "12px" }}
              label={{ value: "min", angle: -90, position: "insideLeft" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #ccc",
                borderRadius: "4px",
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#a855f7"
              strokeWidth={2}
              fill="url(#colorExpense)"
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#a855f7"
              strokeWidth={2}
              dot={{ fill: "#a855f7", r: 4 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
