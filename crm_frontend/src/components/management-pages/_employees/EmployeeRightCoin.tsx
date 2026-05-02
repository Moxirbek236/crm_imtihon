import { useState } from "react";
import { eduCoin } from "@/assets";
import { useGetEmployeeCoinSummaryQuery } from "@/features/employees/employeesApi";
import { Loader2 } from "lucide-react";

export default function EmployeeRightCoin({
  employeeId,
}: {
  employeeId: number;
}) {
  const [activeTab, setActiveTab] = useState<"gained" | "spent">("gained");

  const { data: coinData, isLoading } = useGetEmployeeCoinSummaryQuery(
    employeeId,
    { skip: !employeeId }
  );

  const summary = coinData?.data?.coinSummary;
  const totalReceived = summary?.totalReceivedCoins ?? 0;
  const totalSpent = summary?.totalSpentCoins ?? 0;
  const currentBalance = summary?.currentBalance ?? 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 h-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <img src={eduCoin} className="w-12 h-12" alt="Coin" />
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Coinlar hajmi</h2>
          <p className="text-sm text-gray-500">Xodimning coin balansi</p>
        </div>
      </div>

      {/* Coin Summary */}
      <div className="bg-gray-50 rounded-md p-4 mb-6">
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Joriy balans */}
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <h1 className="font-semibold text-gray-800">Joriy balans</h1>
              <p className="flex items-center gap-2 font-bold text-green-600">
                {currentBalance.toLocaleString()}
                <img className="w-5 h-5" src={eduCoin} alt="" />
              </p>
            </div>
            {/* Umumiy olgan */}
            <div className="flex items-center justify-between">
              <h1>Umumiy olgan coinlar</h1>
              <p className="flex items-center gap-2 text-green-600 font-medium">
                {totalReceived.toLocaleString()}
                <img className="w-5 h-5" src={eduCoin} alt="" />
              </p>
            </div>
            {/* Umumiy sarflagan */}
            <div className="flex items-center justify-between">
              <h1>Umumiy sarflangan coinlar</h1>
              <p className="flex items-center gap-2 text-red-600 font-medium">
                {-totalSpent.toLocaleString()}
                <img className="w-5 h-5" src={eduCoin} alt="" />
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-4 w-fit">
        <button
          onClick={() => setActiveTab("gained")}
          className={`px-5 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === "gained"
            ? "bg-white text-gray-900 shadow-sm"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Tushgan coin
        </button>
        <button
          onClick={() => setActiveTab("spent")}
          className={`px-5 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === "spent"
            ? "bg-white text-gray-900 shadow-sm"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Xaridlar tarixi
        </button>
      </div>

      {/* Placeholder table */}
      <div className="overflow-hidden rounded-lg border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {activeTab === "gained" ? (
                  <>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tushgan sanasi
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nima sabab berildi
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Beruvchi
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Hajmi
                    </th>
                  </>
                ) : (
                  <>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sarflangan sanasi
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Xarid sababi
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Hajmi
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td
                  colSpan={activeTab === "gained" ? 4 : 3}
                  className="py-8 text-center text-gray-500"
                >
                  {activeTab === "gained"
                    ? "Hozircha tushgan coinlar yo'q"
                    : "Hozircha xaridlar tarixi yo'q"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
