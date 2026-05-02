import React, { useState, useMemo } from "react";
import { useGetSchoolStudentCoinsQuery } from "@/features/coin-category/coinApi";
import { useAuth } from "@/contexts/AuthContext";
import { eduCoin } from "@/assets";
import { RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";


export default function SchoolStudentCoinHistory() {
    const { userId, branchId } = useAuth();
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<"PLUS" | "MINUS">("PLUS");


    const [page, setPage] = useState(1);
    const limit = 10;

    // API call with dynamic page and fixed type "RECEIVED" to get raw mixed data
    const { data, isLoading, isError, refetch, isFetching } = useGetSchoolStudentCoinsQuery(
        {
            id: userId!,
            type: activeTab,
            branchId: Number(branchId),
            page,
            limit,
        },
        { skip: !userId || !branchId }
    );

    const coinsData = React.useMemo(() => {
        if (!data?.data) return [];
        return data.data;
    }, [data?.data]);

    const pagination = data?.pagination || { total: 0, page: 1, limit: 10 };
    const totalPages = Math.ceil((pagination.total || 0) / limit) || 1;

    return (
        <div className="bg-white rounded-lg p-2 sm:p-4 shadow-sm border border-gray-100 flex flex-col w-full max-w-full min-w-0 overflow-hidden">
            {/* Tabs */}
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-1 max-w-full">
                    <button
                        onClick={() => {
                            setActiveTab("PLUS");
                            setPage(1);
                        }}
                        className={`pb-2 px-1 text-sm font-semibold transition-colors relative ${activeTab === "PLUS"
                            ? "text-[#2E90FA] border-b-2 border-[#2E90FA]"
                            : "text-[#667085] hover:text-[#344054]"
                            }`}
                    >
                        {t("Olingan coinlar")}
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab("MINUS");
                            setPage(1);
                        }}
                        className={`pb-2 px-1 text-sm font-semibold transition-colors relative ${activeTab === "MINUS"
                            ? "text-[#2E90FA] border-b-2 border-[#2E90FA]"
                            : "text-[#667085] hover:text-[#344054]"
                            }`}
                    >
                        {t("Ayrilgan coinlar")}
                    </button>
                </div>
                <button
                    onClick={() => refetch()}
                    className="p-2 hover:bg-gray-100 rounded-md transition-colors text-gray-400"
                    title={t("Yangilash")}
                >
                    <RefreshCw size={18} className={isLoading || isFetching ? "animate-spin" : ""} />
                </button>
            </div>

            <div className="w-full min-w-0">
                <div className="border border-gray-200 rounded-lg overflow-hidden flex flex-col w-full">
                    {/* Desktop Table View */}
                    <div className="hidden sm:block overflow-x-auto w-full">
                        <table className="w-full border-collapse">
                            <thead className="bg-[#F9FAFB] border-b">
                                <tr className="text-xs text-[#667085] uppercase tracking-wider">
                                    <th className="px-4 py-3 font-semibold text-left whitespace-nowrap">{t("Sana")}</th>
                                    <th className="px-4 py-3 font-semibold text-left whitespace-nowrap">{t("Kimdan")}</th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 font-semibold text-left whitespace-nowrap">{t("Sabab")}</th>
                                    <th className="px-4 py-3 font-semibold text-center whitespace-nowrap">{t("Hajmi")}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-gray-400 text-sm">
                                            {t("Yuklanmoqda...")}
                                        </td>
                                    </tr>
                                ) : isError ? (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center px-4">
                                            <div className="text-red-500 text-sm font-medium">{t("Ma'lumotlarni yuklashda xatolik yuz berdi")}</div>
                                            <p className="text-gray-400 text-[10px] mt-1 italic">{t("Backend yoki ruxsat bilan bog'liq xatolik bo'lishi mumkin.")}</p>
                                        </td>
                                    </tr>
                                ) : coinsData.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-gray-400 text-sm">
                                            {t("Ma'lumot topilmadi")}
                                        </td>
                                    </tr>
                                ) : (
                                    coinsData.map((item: any, index: number) => (
                                        <tr key={item.id || index} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-3 text-sm text-[#475467] whitespace-nowrap">
                                                {item.createdAt
                                                    ? (() => {
                                                        const date = new Date(item.createdAt);
                                                        return `${date.toLocaleDateString('en-GB').split('/').join('.')}`;
                                                    })()
                                                    : "---"}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-[#344054] font-medium whitespace-nowrap">
                                                {item.giverTeacher?.fullname || item.giverUser?.name || "---"}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-[#475467] whitespace-nowrap">
                                                {item.coinCategory?.reason_uz || item.comment || "---"}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <img src={eduCoin} alt="coin" className="w-4 h-4" />
                                                    <span
                                                        className={`text-sm font-bold ${(item.count || 0) >= 0 ? "text-[#039855]" : "text-[#D92D20]"
                                                            }`}
                                                    >
                                                        {Math.abs(item.count || 0)}
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="sm:hidden flex flex-col divide-y divide-gray-100">
                        {isLoading ? (
                            <div className="py-8 text-center text-gray-400 text-sm">{t("Yuklanmoqda...")}</div>
                        ) : isError ? (
                            <div className="py-8 text-center px-4">
                                <div className="text-red-500 text-sm font-medium">{t("Xatolik yuz berdi")}</div>
                            </div>
                        ) : coinsData.length === 0 ? (
                            <div className="py-8 text-center text-gray-400 text-sm">{t("Ma'lumot topilmadi")}</div>
                        ) : (
                            coinsData.map((item: any, index: number) => (
                                <div key={item.id || index} className="p-4 flex items-center justify-between gap-3">
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-[13px] font-semibold text-[#101828] line-clamp-2">
                                            {item.coinCategory?.reason_uz || item.comment || "---"}
                                        </span>
                                        <div className="flex items-center gap-1.5 text-[11px] text-[#667085] mt-1">
                                            <span>
                                                {item.createdAt
                                                    ? (() => {
                                                        const date = new Date(item.createdAt);
                                                        return `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1).toString().padStart(2, '0')}.${date.getFullYear()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
                                                    })()
                                                    : "---"}
                                            </span>
                                            <span>•</span>
                                            <span className="truncate">
                                                {item.giverTeacher?.fullname || item.giverUser?.name || "---"}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 flex-shrink-0 bg-gray-50 px-2 py-1 rounded-md">
                                        <img src={eduCoin} alt="coin" className="w-3.5 h-3.5" />
                                        <span
                                            className={`text-[13px] font-bold ${(item.count || 0) >= 0 ? "text-[#039855]" : "text-[#D92D20]"
                                                }`}
                                        >
                                            {(item.count || 0) >= 0 ? "+" : "-"}{Math.abs(item.count || 0)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Pagination Controls */}
                <div className="flex-none flex flex-wrap items-center justify-between gap-4 mt-3 pt-3 border-t border-gray-100 w-full">
                    <div className="text-xs text-gray-500 text-center w-full sm:w-auto">
                        {t("Ko'rsatilmoqda")}: {pagination.total || 0} {t("ta dan")} {coinsData.length} {t("ta")}
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto justify-center">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            {t("Oldingi")}
                        </button>
                        <span className="px-3 py-1 text-sm font-medium text-gray-700">
                            {page} / {totalPages}
                        </span>
                        <button
                            disabled={page >= totalPages}
                            onClick={() => setPage(p => p + 1)}
                            className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            {t("Keyingi")}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
