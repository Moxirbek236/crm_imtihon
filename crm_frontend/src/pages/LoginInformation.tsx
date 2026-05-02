"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MoreVertical, TrendingUp } from "lucide-react";
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
} from "recharts";
import { eduCoin } from "@/assets";

const chartData = [
  { month: "Jan", series1: 1200, series2: 800, series3: 600 },
  { month: "Feb", series1: 1300, series2: 850, series3: 650 },
  { month: "Mar", series1: 1400, series2: 900, series3: 700 },
  { month: "Apr", series1: 1350, series2: 920, series3: 750 },
  { month: "May", series1: 1500, series2: 950, series3: 800 },
  { month: "Jun", series1: 1600, series2: 1000, series3: 850 },
  { month: "Jul", series1: 1700, series2: 1050, series3: 900 },
  { month: "Aug", series1: 1750, series2: 1100, series3: 950 },
  { month: "Sep", series1: 1847, series2: 1150, series3: 1000 },
];

export function DavomatCard() {
  return (
    <div className="w-full max-w-6xl mx-auto p-4 bg-gradient-to-br  rounded-3xl">
      {/* Decorative accent elements */}

      <div className="m-auto w-130 ">
        {/* Left Section - Gauge Card */}
        <div className="relative z-100 ">
          <div className="absolute top-[-80px] -left-10">
            <Card className="border-0 shadow-lg  bg-white backdrop-blur gap-0 p-0 m-0 pt-3">
              <div className="flex px-5  flex-row items-start justify-between ">
                <h2 className="text-2xl font-semibold text-slate-800">
                  Davomat
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-slate-400 hover:text-slate-600">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </div>
              <div className="flex px-5 items-center justify-center pb-4">
                {/* Semi-circular gauge */}
                <div className="w-38 h-23 flex flex-col items-start justify-center space-y-2">
                  <ul className="flex items-center gap-4 font-medium text-sm">
                    <li>Kunlik</li>
                    <li>Haftalik</li>
                    <li>Oylik</li>
                  </ul>

                  <p className="text-sm text-muted-foreground leading-tight">
                    Davomatlarni ko'rish imkoniyati
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Right Section - Charts and Metrics */}
        <div className=" relative">
          <div className="absolute z-1000 -top-5 -right-6 w-32 h-32 bg-gradient-to-br from-pink-300 to-purple-300 rounded-3xl   blur-xs" />
          {/* Line Charts */}
          <div className="absolute z-1000 -bottom-6 -left-6 w-40 h-40 bg-gradient-to-br from-purple-300 to-pink-300 rounded-3xl   blur-xs" />
          <Card className="!border-0 shadow-lg bg-white/80 backdrop-blur">
            <CardContent className="mx-10">
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="0" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="month"
                    stroke="#9ca3af"
                    style={{ fontSize: "14px" }}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="series1"
                    stroke="#7c3aed"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="series2"
                    stroke="#a78bfa"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="series3"
                    stroke="#ddd6fe"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Metrics */}
          <Card className="border-0 absolute -bottom-10 -right-10 w-fit shadow-lg bg-white/80 backdrop-blur">
            <CardContent className=" flex items-end justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-900 flex items-center gap-1">
                  <span>2000</span>{" "}
                  <img className="w-7 h-7" src={eduCoin} alt="" />
                </div>
                <div className="flex items-center gap-2  mt-3 text-green-600">
                  {/* <TrendingUp className="w-4 h-4" /> */}
                  <span className="text-sm font-medium">
                    Sizning coinlaringiz
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
