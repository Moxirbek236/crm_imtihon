import React, { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { useGetYearlyFinancesQuery } from "@/features/payment/paymentApi";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton"; // Assuming you have a Skeleton component
import { useTranslation } from "react-i18next";

// --- Constants ---
export const uzMonthToShortEn: Record<string, string> = {
  Yanvar: "Yan",
  Fevral: "Feb",
  Mart: "Mar",
  Aprel: "Apr",
  May: "May",
  Iyun: "Jun",
  Iyul: "Jul",
  Avgust: "Aug",
  Sentyabr: "Sep",
  Oktyabr: "Oct",
  Noyabr: "Nov",
  Dekabr: "Dec",
};

export const monthOrder = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "Iyun",
  "Iyul",
  "Avgust",
  "Sentyabr",
  "Oktyabr",
  "Noyabr",
  "Dekabr",
];

// --- Custom Tooltip Component ---
const CustomTooltip = ({ active, payload, label, selectedYear }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const format = (num: number) => new Intl.NumberFormat("en-US").format(num);

    return (
      <div className="bg-white border border-gray-100 shadow-xl rounded-xl p-4 min-w-[240px]">
        {/* Date Header */}
        <p className="text-gray-900 font-bold mb-3 border-b border-gray-50 pb-2">
          {uzMonthToShortEn[data.month] || data.month} {selectedYear}
        </p>

        <div className="space-y-3">
          {/* Paid Sum */}
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">To'langan summa</span>
            <span className="text-sm font-bold text-green-500">
              {format(data.profit)} so'm
            </span>
          </div>

          {/* Debt Section */}
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">Qolgan qarz:</span>
            <span className="text-sm font-bold text-red-500">
              {format(data.debt)} so'm
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// --- Skeleton Loader Component ---
const ChartSkeleton = () => (
  <div className="space-y-6">
    <Card className="w-full border-none shadow-sm bg-white">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-8">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-10 w-32" />
        </div>

        <div className="h-[300px] w-full">
          {/* Chart container skeleton */}
          <div className="h-full w-full flex flex-col">
            {/* Y-axis skeleton */}
            <div className="flex-1 flex">
              <div className="w-10 mr-4 space-y-6">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-4 w-full" />
                ))}
              </div>

              {/* Chart area skeleton */}
              <div className="flex-1 relative">
                {/* Grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-px w-full" />
                  ))}
                </div>

                {/* Chart line skeleton */}
                <div className="absolute inset-0">
                  <svg width="100%" height="100%" className="overflow-visible">
                    <path
                      d="M0,80 C30,60 60,100 90,40 C120,100 150,20 180,70 C210,120 240,30 270,80"
                      fill="none"
                      stroke="rgb(226 232 240)"
                      strokeWidth="3"
                      strokeDasharray="5,5"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* X-axis skeleton */}
            <div className="h-8 mt-4 flex justify-between px-2">
              {monthOrder.slice(0, 6).map((_, i) => (
                <Skeleton key={i} className="h-4 w-8" />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom stats skeleton */}
      </CardContent>
    </Card>
  </div>
);

// --- Main Chart Component ---
export default function Chart() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const { branchId } = useAuth();

  // Accordion open state (default closed)
  const [open, setOpen] = useState(false);

  const {
    data: apiData,
    isLoading,
    error,
  } = useGetYearlyFinancesQuery(
    {
      branchId,
      year: selectedYear,
    },
    {
      skip: !branchId || !open, // Wait for branchId and for accordion to be opened
    },
  );

  const chartData = useMemo(() => {
    if (!apiData) return [];
    return [...apiData]
      .sort(
        (a, b) => monthOrder.indexOf(a?.month) - monthOrder.indexOf(b?.month),
      )
      .map((item) => ({
        ...item,
        shortMonth: uzMonthToShortEn[item.month] || item.month.substring(0, 3),
      }));
  }, [apiData]);

  const yearOptions = [currentYear - 2, currentYear - 1, currentYear];
  const formatNumber = (num: number) =>
    new Intl.NumberFormat("en-US").format(num);

  // If accordion is closed, render only the header (collapsed)
  if (!open) {
    return (
      <Card className="w-full border-none shadow-sm bg-white ">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="yearly-finances">
            <AccordionTrigger onClick={() => setOpen((s) => !s)}>
              <CardHeader className="w-full">
                <h3 className="text-xl font-bold text-gray-900">
                  {t("Yillik Foyda")}
                </h3>
              </CardHeader>
            </AccordionTrigger>
          </AccordionItem>
        </Accordion>
      </Card>
    );
  }

  // Show skeleton while loading
  if (!branchId || isLoading) {
    return <ChartSkeleton />;
  }

  if (error) {
    return (
      <Card className="w-full border-none shadow-sm bg-white">
        <Accordion
          type="single"
          collapsible
          className="w-full"
          defaultValue={"yearly-finances"}
        >
          <AccordionItem value="yearly-finances">
            <AccordionTrigger onClick={() => setOpen((s) => !s)}>
              <CardHeader>
                <h3 className="text-xl font-bold text-gray-900">
                  {t("Yillik Foyda")}
                </h3>
              </CardHeader>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="p-6">
                <div className="h-80 flex flex-col items-center justify-center text-red-400">
                  <Skeleton className="h-12 w-12 rounded-full mb-4" />
                  <Skeleton className="h-6 w-48 mb-2" />
                  <Skeleton className="h-4 w-64" />
                </div>
              </CardContent>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Card>
    );
  }

  return (
    <Card className="w-full py-5 border-none shadow-sm bg-white">
      <Accordion
        type="single"
        collapsible
        className="w-full"
        defaultValue={"yearly-finances"}
      >
        <AccordionItem value="yearly-finances">
          <AccordionTrigger onClick={() => setOpen((s) => !s)}>
            <CardHeader className="w-full">
              <h3 className="text-xl font-bold text-gray-900">
                {t("Yillik Foyda")}
              </h3>
              <Select
                value={selectedYear.toString()}
                onValueChange={(v) => setSelectedYear(parseInt(v))}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {yearOptions.map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardHeader>
          </AccordionTrigger>

          <AccordionContent>
            <CardContent className="p-6">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="shortMonth"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                    />

                    {/* TOOLTIP CONFIGURATION */}
                    <Tooltip
                      content={<CustomTooltip selectedYear={selectedYear} />}
                      cursor={{ stroke: "#f1f5f9", strokeWidth: 2 }}
                    />

                    <Line
                      type="monotone"
                      dataKey="profit"
                      stroke="#22c55e"
                      strokeWidth={4}
                      dot={{
                        r: 5,
                        fill: "#fff",
                        strokeWidth: 3,
                        stroke: "#22c55e",
                      }}
                      activeDot={{ r: 7, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
