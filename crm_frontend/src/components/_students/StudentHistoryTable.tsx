import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import {
  useGetCenterStudentHistoryQuery,
  type StudentHistoryProps,
} from "@/features/student/studentApi";
import EmptyData from "../ui/EmptyData";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function StudentHistoryTable() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation();

  // 1. Pagination statelari - Source of truth is URL
  const currentPage = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");

  // 2. Tizimdagi hozirgi filial ID si
  const branchId = useSelector((state: RootState) => state.branch.branchId);

  // 3. API orqali so'rov yuborish
  const { data, isLoading, error } = useGetCenterStudentHistoryQuery({
    branchId: Number(branchId),
    page: currentPage,
    limit: limit,
  });

  // Qaytib kelgan obyektning faqat "data" qismini ajratib olamiz
  const studentsHistory: StudentHistoryProps[] = data?.data || [];

  // Paginatsiya uchun metadatalar
  const totalPages = data?.meta?.totalPages || 1;
  const totalItems = data?.meta?.total || 0;

  // Loading yoki xatolik bo'lsa
  if (isLoading) {
    return <div className="p-6 text-center text-gray-500">{t("Loading")}</div>;
  }

  if (error) {
    return <EmptyData />;
  }

  if (studentsHistory.length === 0) {
    return <EmptyData />;
  }
  console.log(studentsHistory);

  return (
    <div className="w-full mt-[10px]">
      <div className="border rounded-lg overflow-hidden bg-white">
        {/* Desktop ko'rinishi */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs text-gray-600">
                <th className="p-4 font-medium w-[1%]">#</th>
                <th className="p-4 font-medium w-[20%]">
                  {t("StudentHistoryTableOquvchi")}
                </th>
                <th className="p-4 font-medium w-[20%]">
                  {t("StudentHistoryTableKimTomonidan")}
                </th>
                <th className="p-4 font-medium w-[30%]">
                  {t("StudentHistoryTableSabab")}
                </th>
                <th className="p-4 font-medium w-[5%]">
                  {t("StudentHistoryTableHolat")}
                </th>
                <th className="p-4 font-medium text-right">
                  {t("StudentHistoryTableSana")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {studentsHistory.map((hist, index) => (
                <tr
                  key={hist.id || index}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="p-4 text-xs font-medium text-gray-400">
                    {(currentPage - 1) * limit + index + 1}
                  </td>
                  <td className="p-4 text-sm font-medium text-gray-900">
                    {hist.fullname}
                  </td>
                  <td className="p-4 text-sm text-gray-600">
                    {hist.by || "—"}
                  </td>
                  <td className="p-4 text-sm text-gray-600">
                    {hist.reason || "—"}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-sm text-[10px] font-medium uppercase ${
                        hist.status === "ACTIVE"
                          ? "bg-green-100 text-green-700"
                          : hist.status === "FREEZ"
                            ? "bg-blue-100 text-blue-700"
                            : hist.status === "DELETE" ||
                                hist.status === "EXITE"
                              ? "bg-red-100 text-red-700"
                              : hist.status === "CHANGE"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {hist.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500 text-right">
                    {hist.date
                      ? new Date(hist.date).toLocaleString("uz-UZ", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobil ko'rinishi (Karta) */}
        <div className="md:hidden flex flex-col gap-3 p-4 bg-gray-50 border-t border-gray-200">
          {studentsHistory.map((hist, index) => (
            <div
              key={`mobile-${hist.id || index}`}
              className="bg-white border rounded-xl p-4 flex flex-col gap-4 shadow-sm"
            >
              {/* Header: Sana asosi, O'quvchi ism, Holati */}
              <div className="flex justify-between items-start gap-2">
                <div className="flex flex-col gap-0.5">
                  <div className="font-semibold text-gray-900 text-sm flex items-center gap-1.5 flex-wrap">
                    <span>
                      {hist.date
                        ? new Date(hist.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "2-digit",
                            year: "numeric",
                          })
                        : "—"}
                    </span>
                    <span className="text-gray-400 font-normal text-xs">
                      {hist.date
                        ? new Date(hist.date).toLocaleTimeString("uz-UZ", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </span>
                  </div>
                  <div className="text-[13px] text-gray-600 font-medium">
                    {hist.fullname}
                  </div>
                </div>
                <span
                  className={`shrink-0 px-2 py-1 border rounded-md text-[10px] font-semibold uppercase flex items-center gap-1.5 ${
                    hist.status === "ACTIVE"
                      ? "border-green-200 text-green-700 bg-green-50"
                      : hist.status === "FREEZ"
                        ? "border-blue-200 text-blue-700 bg-blue-50"
                        : hist.status === "DELETE" || hist.status === "EXITE"
                          ? "border-red-200 text-red-700 bg-red-50"
                          : hist.status === "CHANGE"
                            ? "border-amber-200 text-amber-700 bg-amber-50"
                            : "border-gray-200 text-gray-700 bg-gray-50"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                  {hist.status}
                </span>
              </div>

              {/* Asosiy Ma'lumot: Sabab */}
              <div className="flex flex-col gap-1.5 border-t border-b py-3 border-gray-100">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  QILINGAN AMAL
                </span>
                <span className="text-sm text-gray-800 leading-snug">
                  {hist.reason || "Vaziyat noaniq"}
                </span>
              </div>

              {/* Foydalanuvchi qismi (Kim tomonidan) */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0 uppercase">
                  {hist.by ? hist.by.charAt(0) : "U"}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-gray-900 leading-tight">
                    {hist.by || "Noma'lum"}
                  </span>
                  <span className="text-[10px] text-gray-500 uppercase font-semibold tracking-wide">
                    Kim tomonidan
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Server-side Paginatsiya */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-200 bg-white gap-4">
          <div className="flex items-center gap-4 order-2 sm:order-1">
            <div className="text-sm text-gray-500">
              Jami:{" "}
              <span className="font-medium text-gray-900">{totalItems} ta</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Ko'rsatish:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setSearchParams((prev) => {
                    prev.set("limit", e.target.value);
                    prev.set("page", "1"); // Limit o'zgarganda 1-sahifaga qaytamiz
                    return prev;
                  });
                }}
                className="text-sm border rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {[10, 20, 50, 100].map((val) => (
                  <option key={val} value={val}>
                    {val}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4 order-1 sm:order-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchParams((prev) => {
                  prev.set("page", Math.max(1, currentPage - 1).toString());
                  return prev;
                });
              }}
              disabled={currentPage <= 1}
              className="rounded-lg px-4 h-9 text-sm text-gray-700"
            >
              <ChevronLeft size={16} className="mr-1" /> Oldingi
            </Button>

            <span className="text-sm font-medium text-gray-700 min-w-[60px] text-center">
              {currentPage} / {totalPages}
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchParams((prev) => {
                  prev.set(
                    "page",
                    Math.min(totalPages, currentPage + 1).toString(),
                  );
                  return prev;
                });
              }}
              disabled={currentPage >= totalPages}
              className="rounded-lg px-4 h-9 text-sm text-gray-700"
            >
              Keyingi <ChevronRight size={16} className="ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
