import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useGetStudentCoinsQuery } from "@/features/student/studentApi";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";
import { RotateCw, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";


export default function StudentCoinHistory() {
    const { t } = useTranslation();
    const { userId, branchId } = useAuth();

    const [activeTab, setActiveTab] = useState<"RECEIVED" | "SPENT">("RECEIVED");

    const { data, isLoading, refetch } = useGetStudentCoinsQuery(
        { id: userId, type: activeTab, branchId: Number(branchId) },
        { skip: !userId || !branchId }
    );

    const coins = data?.data || [];

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <Tabs
                    defaultValue="RECEIVED"
                    value={activeTab}
                    onValueChange={(val) => setActiveTab(val as any)}
                    className="w-full"
                >
                    <div className="flex justify-between items-center mb-4">
                        <TabsList className="bg-transparent border-b border-gray-100 w-full justify-start rounded-none h-auto p-0 gap-6">
                            <TabsTrigger
                                value="RECEIVED"
                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 data-[state=active]:shadow-none px-0 pb-2 text-gray-500 font-medium"
                            >
                                {t("Olingan coin")}
                            </TabsTrigger>
                            <TabsTrigger
                                value="SPENT"
                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 data-[state=active]:shadow-none px-0 pb-2 text-gray-500 font-medium"
                            >
                                {t("Ayrilgan coin")}
                            </TabsTrigger>
                        </TabsList>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => refetch()}
                            className="h-8 w-8 text-gray-400 hover:text-blue-600"
                        >
                            <RefreshCcw size={16} />
                        </Button>
                    </div>

                    <div className="w-full">
                        {/* Desktop Table View */}
                        <div className="hidden sm:block overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-left text-xs font-medium text-gray-500 bg-gray-50 rounded-lg">
                                        <th className="py-3 px-4 rounded-l-lg whitespace-nowrap">{t("Sana")}</th>
                                        <th className="py-3 px-4 whitespace-nowrap">{t("Sabab")}</th>
                                        <th className="py-3 px-4 text-right rounded-r-lg whitespace-nowrap">{t("Hajmi")}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={3} className="text-center py-8 text-gray-400">
                                                {t("Yuklanmoqda...")}
                                            </td>
                                        </tr>
                                    ) : coins.length > 0 ? (
                                        coins.map((coin: any, index: number) => (
                                            <tr key={index} className="hover:bg-gray-50/50">
                                                <td className="py-4 px-4 text-sm text-gray-600 whitespace-nowrap">
                                                    {coin.createdAt ? format(new Date(coin.createdAt), "dd.MM.yyyy") : "-"}
                                                </td>
                                                <td className="py-4 px-4 text-sm text-gray-900 font-medium whitespace-nowrap">
                                                    {coin.coinCategory?.name || t("Sabab ko'rsatilmagan")}
                                                </td>
                                                <td className="py-4 px-4 text-sm text-right font-semibold whitespace-nowrap">
                                                    <span className={activeTab === "RECEIVED" ? "text-green-600" : "text-red-600"}>
                                                        {activeTab === "RECEIVED" ? "+" : "-"}{coin.count}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={3} className="text-center py-12 text-gray-400 text-sm">
                                                {t("Hali")} {activeTab === "RECEIVED" ? t("olingan") : t("ayrilgan")} {t("coinlar yo'q")}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="sm:hidden flex flex-col divide-y divide-gray-100">
                            {isLoading ? (
                                <div className="py-8 text-center text-gray-400 text-sm">{t("Yuklanmoqda...")}</div>
                            ) : coins.length > 0 ? (
                                coins.map((coin: any, index: number) => (
                                    <div key={index} className="py-4 flex items-center justify-between gap-3">
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-[13px] font-semibold text-[#101828] line-clamp-2">
                                                {coin.coinCategory?.name || t("Sabab ko'rsatilmagan")}
                                            </span>
                                            <div className="flex items-center gap-1.5 text-[11px] text-[#667085] mt-1">
                                                <span>
                                                    {coin.createdAt ? format(new Date(coin.createdAt), "dd.MM.yyyy HH:mm") : "-"}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 flex-shrink-0 bg-gray-50 px-2 py-1 rounded-md">
                                            <span
                                                className={`text-[13px] font-bold ${activeTab === "RECEIVED" ? "text-green-600" : "text-red-600"
                                                    }`}
                                            >
                                                {activeTab === "RECEIVED" ? "+" : "-"}{coin.count}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-8 text-center text-gray-400 text-sm">
                                    {t("Hali")} {activeTab === "RECEIVED" ? t("olingan") : t("ayrilgan")} {t("coinlar yo'q")}
                                </div>
                            )}
                        </div>
                    </div>
                </Tabs>
            </div>
        </div>
    );
}
