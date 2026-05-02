import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "react-i18next";

const attendanceData = [
  { month: "Jan", percentage: 65 },
  { month: "Feb", percentage: 70 },
  { month: "Mar", percentage: 55 },
  { month: "Apr", percentage: 52 },
  { month: "May", percentage: 62 },
  { month: "Jun", percentage: 43 },
  { month: "Jul", percentage: 78 },
  { month: "Aug", percentage: 88 },
  { month: "Sep", percentage: 80 },
  { month: "Oct", percentage: 68 },
  { month: "Nov", percentage: 35 },
  { month: "Dec", percentage: 47 },
];

export default function AttendanceChart() {
  const { t } = useTranslation();
  const [selectedGuruh, setSelectedGuruh] = useState("all");
  const [selectedKurs, setSelectedKurs] = useState("all");
  const [selectedTalaba, setSelectedTalaba] = useState("all");

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900 text-white rounded-lg px-3 py-2 shadow-lg">
          <p className="text-xs font-medium">{payload[0].payload.month}</p>
          <p className="text-sm font-semibold">{payload[0].value}%</p>
        </div>
      );
    }
    return null;
  };

  const CustomDot = (props: any) => {
    const { cx, cy } = props;
    return (
      <circle
        cx={cx}
        cy={cy}
        r={3}
        fill="#5eead4"
        stroke="white"
        strokeWidth={2}
        className="drop-shadow-sm"
      />
    );
  };

  return (
    <Card className="w-full border border-gray-100">
      <CardContent className="p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 md:mb-6 gap-3">
          <h3 className="text-lg md:text-xl font-semibold text-gray-900">
            {t("CenterTeacher_Dashboard_Davomat")}
          </h3>

          {/* Selectlar */}
          <div className="flex flex-wrap md:flex-nowrap gap-2 md:gap-3 w-full md:w-auto">
            <Select value={selectedGuruh} onValueChange={setSelectedGuruh}>
              <SelectTrigger className="w-full md:w-[150px] bg-gray-50 border-gray-200 text-gray-700">
                <SelectValue placeholder={t("CenterTeacher_Dashboard_Guruh tanlang")} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>{t("CenterTeacher_Dashboard_Guruhlar")}</SelectLabel>
                  <SelectItem value="all">{t("CenterTeacher_Dashboard_Barcha guruhlar")}</SelectItem>
                  <SelectItem value="g1">{t("CenterTeacher_Dashboard_Guruh")} 1</SelectItem>
                  <SelectItem value="g2">{t("CenterTeacher_Dashboard_Guruh")} 2</SelectItem>
                  <SelectItem value="g3">{t("CenterTeacher_Dashboard_Guruh")} 3</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select value={selectedKurs} onValueChange={setSelectedKurs}>
              <SelectTrigger className="w-full md:w-[150px] bg-gray-50 border-gray-200 text-gray-700">
                <SelectValue placeholder={t("CenterTeacher_Dashboard_Kurs tanlang")} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>{t("CenterTeacher_Dashboard_Kurslar")}</SelectLabel>
                  <SelectItem value="all">{t("CenterTeacher_Dashboard_Barcha kurslar")}</SelectItem>
                  <SelectItem value="frontend">Frontend</SelectItem>
                  <SelectItem value="backend">Backend</SelectItem>
                  <SelectItem value="mobile">Mobile</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select value={selectedTalaba} onValueChange={setSelectedTalaba}>
              <SelectTrigger className="w-full md:w-[150px] bg-gray-50 border-gray-200 text-gray-700">
                <SelectValue placeholder={t("CenterTeacher_Dashboard_Talaba tanlang")} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>{t("CenterTeacher_Dashboard_Talabalar")}</SelectLabel>
                  <SelectItem value="all">{t("CenterTeacher_Dashboard_Barcha talabalar")}</SelectItem>
                  <SelectItem value="t1">{t("CenterTeacher_Dashboard_Talaba")} 1</SelectItem>
                  <SelectItem value="t2">{t("CenterTeacher_Dashboard_Talaba")} 2</SelectItem>
                  <SelectItem value="t3">{t("CenterTeacher_Dashboard_Talaba")} 3</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Chart */}
        <div className="w-full md:overflow-x-scroll">
          <div className="w-full md:min-w-[800px] h-[250px] md:h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={attendanceData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorPercentage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5eead4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#5eead4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  tickFormatter={(value) => `${value}%`}
                  domain={[0, 100]}
                  ticks={[0, 20, 40, 60, 80, 100]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  stroke="#5eead4"
                  strokeWidth={2}
                  fill="url(#colorPercentage)"
                  dot={<CustomDot />}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
