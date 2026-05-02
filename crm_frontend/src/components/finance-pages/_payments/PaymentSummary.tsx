import { Card, CardContent } from "@/components/ui/card";
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import {
  // useGetPaymentsQuery,
  useGetTotalPaymentsQuery,
} from "@/features/payment/paymentApi";
import { useAuth } from "@/contexts/AuthContext";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "react-i18next";

const revenueData = [
  { month: "Jan", revenue: 65, profit: 45 },
  { month: "Feb", revenue: 72, profit: 52 },
  { month: "Mar", revenue: 58, profit: 38 },
  { month: "Apr", revenue: 55, profit: 35 },
  { month: "May", revenue: 68, profit: 48 },
  { month: "Jun", revenue: 62, profit: 42 },
  { month: "Jul", revenue: 85, profit: 65 },
  { month: "Aug", revenue: 92, profit: 72 },
  { month: "Sep", revenue: 88, profit: 68 },
  { month: "Oct", revenue: 75, profit: 55 },
  { month: "Nov", revenue: 52, profit: 32 },
  { month: "Dec", revenue: 60, profit: 40 },
];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 text-white rounded-lg px-3 py-2 shadow-lg">
        <p className="text-xs font-medium">{payload[0].payload.month}</p>
        <p className="text-sm font-semibold">
          {payload[0].value.toLocaleString()} so'm
        </p>
      </div>
    );
  }
  return null;
};

const CustomDot = (props: any) => {
  const { cx, cy } = props;
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={4}
        fill="#5eead4"
        stroke="white"
        strokeWidth={2}
        className="drop-shadow-sm"
      />
    </g>
  );
};

export default function PaymentSummary({ payments, paymentsLoading, filters }) {
  const formatCurrency = (amount: number | undefined) => {
    if (!amount && amount !== 0) return "0";
    const absoluteAmount = Math.abs(amount);
    return absoluteAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };
  const { branchId } = useAuth();
  const { t } = useTranslation();
  const { data } = useGetTotalPaymentsQuery({ branchId }, { skip: !branchId });
  return (
    <div className="p-4 bg-white rounded-2xl ">
      <div className="">
        <Card className="w-full border border-gray-200 shadow-sm bg-white">
          <CardContent className="p-6 flex gap-3">
            <div className="min-w-[350px] flex flex-col justify-between ">
              <figure className="rounded-lg bg-gray-50 shadow-lg px-2">
                <div className="m-2 ">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {t("PaymentSummaryUmumiydaromad")}
                  </h3>
                </div>
                <div className="mb-4">
                  <p className="text-3xl font-bold text-teal-600">
                    {formatCurrency(+data?.totalProfit)} so'm
                  </p>
                </div>
              </figure>
              <figure className="rounded-lg bg-gray-50 shadow-lg px-2">
                <div className="mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {t("PaymentSummaryFilterboyicha")}
                  </h3>
                  <p className="font-bold text-xs pl-2.5">
                    {paymentsLoading ? (
                      <Spinner />
                    ) : (
                      `${filters.dateFrom} ${
                        filters.dateFrom === "" ? "" : "-"
                      } ${filters.dateTo}`
                    )}
                  </p>
                </div>
                <div className="mb-4">
                  <p className="text-3xl font-bold text-teal-600">
                    {paymentsLoading
                      ? "loading..."
                      : `${formatCurrency(payments?.netProfit)} so'm`}
                  </p>
                </div>
              </figure>
            </div>
            <div className="w-full h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenueData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="colorRevenue"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#5eead4" stopOpacity={0.3} />
                      <stop
                        offset="95%"
                        stopColor="#5eead4"
                        stopOpacity={0.05}
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#9CA3AF" }}
                    dy={5}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#9CA3AF" }}
                    tickFormatter={(value) => `${value} mln`}
                    domain={[0, 100]}
                    ticks={[0, 20, 40, 60, 80, 100]}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#5eead4"
                    strokeWidth={2}
                    fill="url(#colorRevenue)"
                    dot={<CustomDot />}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
