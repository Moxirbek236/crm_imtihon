import React, { useState, useTransition } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useGetPaymentHistoryQuery } from "@/features/payment/paymentApi";
import { useGetGroupsByStudentIdQuery } from "@/features/payment/paymentApi";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import EmptyData from "../ui/EmptyData";
import {
  Eye,
  Edit2,
  Hash,
  User2,
  MapPin,
  Search,
  Plus,
  Calendar,
  Clock,
  DollarSign,
  Filter,
  Receipt,
  Banknote,
  History,
  RefreshCw,
  X,
} from "lucide-react";
import { BASE_URL_FILE } from "@/lib/constants";

interface PaymentHistoryByStudentProps {
  studentId: number;
}
const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  CREATED: {
    label: "To'landi",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  UPDATED: {
    label: "Yangilandi",
    color: "bg-blue-50 text-blue-700 border-blue-200",
  },
  DELETED: {
    label: "O'chirildi",
    color: "bg-red-50 text-red-700 border-red-200",
  },
  ADJUSTED: {
    label: "O'zgartirildi",
    color: "bg-amber-50 text-amber-700 border-amber-200",
  },
};

function formatUZS(value: number | undefined | null): string {
  if (value == null) return "—";
  return value.toLocaleString("uz-UZ") + " UZS";
}

function formatDateTime(dt: string | undefined): string {
  if (!dt) return "—";
  return new Date(dt).toLocaleString("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ActionBadge({ action }: { action: string }) {
  const cfg = ACTION_LABELS[action] || {
    label: action,
    color: "bg-gray-100 text-gray-600 border-gray-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-[4px] text-[10px] font-bold uppercase border ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

function LoadingRow() {
  return (
    <tr>
      {[...Array(5)].map((_, i) => (
        <td key={i} className="p-4">
          <div className="animate-pulse h-4 bg-gray-100 rounded w-full" />
        </td>
      ))}
    </tr>
  );
}

export default function PaymentHistoryByStudent({
  studentId,
}: PaymentHistoryByStudentProps) {
  const { t } = useTranslation();
  const branchId = useSelector((state: RootState) => state.branch.branchId);

  // Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [actionFilter, setActionFilter] = useState("--");
  const [groupFilter, setGroupFilter] = useState<number | undefined>(undefined);

  // Fetch groups for the student (for groupId filter)
  const { data: groupsData } = useGetGroupsByStudentIdQuery(studentId, {
    skip: !studentId,
  });
  const studentGroups: any[] = Array.isArray(groupsData?.data)
    ? groupsData.data
    : groupsData?.data?.groups && Array.isArray(groupsData.data.groups)
      ? groupsData.data.groups
      : [];

  // Fetch history
  const { data, isLoading, isFetching, refetch } = useGetPaymentHistoryQuery(
    {
      branchId: Number(branchId),
      studentId,
      action: actionFilter === "--" ? undefined : actionFilter,
      groupId: groupFilter,
      page: currentPage,
      limit,
    },
    { skip: !studentId || !branchId },
  );

  const historyItems: any[] = data?.data?.data ?? data?.data ?? [];
  const totalItems: number = data?.data?.total ?? data?.total ?? 0;
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);

  const handleReset = () => {
    setActionFilter("--");
    setGroupFilter(undefined);
    setCurrentPage(1);
  };

  const goToPage = (p: number) => {
    if (p >= 1 && p <= totalPages) setCurrentPage(p);
  };

  // Build page number list
  const pageNumbers: (number | "...")[] = (() => {
    if (totalPages <= 7)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 4) return [1, 2, 3, 4, 5, "...", totalPages];
    if (currentPage >= totalPages - 3)
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  })();

  return (
    <div className="w-full mt-2 space-y-3">
      {/* ── Filter Bar ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 md:p-4">
        <div className="flex flex-wrap items-end gap-3">
          {/* Action filter */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              {t("Amal")}
            </label>
            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 px-3 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-main/40 focus:border-main"
            >
              <option value="--">{t("PaymentHistoryByStudentBarchasi")}</option>
              <option value="CREATED">
                {t("PaymentHistoryByStudentYaratilgan")}
              </option>
              <option value="UPDATED">
                {t("PaymentHistoryByStudentYangilangan")}
              </option>
              <option value="DELETED">
                {t("PaymentHistoryByStudentOchirilgan")}
              </option>
              <option value="ADJUSTED">
                {t("PaymentHistoryByStudentSozlangan")}
              </option>
            </select>
          </div>

          {/* Group filter */}
          {studentGroups.length > 0 && (
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                {t("Guruh")}
              </label>
              <select
                value={groupFilter ?? ""}
                onChange={(e) => {
                  setGroupFilter(
                    e.target.value ? Number(e.target.value) : undefined,
                  );
                  setCurrentPage(1);
                }}
                className="h-9 px-3 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-main/40 focus:border-main"
              >
                <option value="">{t("PaymentHistoryByStudentBarchasi")}</option>
                {studentGroups.map((g: any) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Limit filter */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              {t("Ko'rsatilmoqda")}
            </label>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="h-9 px-3 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-main/40 focus:border-main"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Reset & Refresh */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="h-9 px-3 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              {t("Tozalash / Yangilash")}
            </button>
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
            >
              <RefreshCw
                size={14}
                className={isFetching ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {/* Active filter indicators */}
        {(actionFilter !== "--" || groupFilter) && (
          <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-gray-100">
            {actionFilter !== "--" && (
              <span className="inline-flex items-center gap-1 text-[11px] bg-main/10 text-main px-2 py-1 rounded-full font-medium">
                {t("StudentHistoryByStudentAmal")}
                {ACTION_LABELS[actionFilter]?.label || actionFilter}
                <button
                  onClick={() => {
                    setActionFilter("--");
                    setCurrentPage(1);
                  }}
                  className="ml-0.5 hover:text-main-dark"
                >
                  ✕
                </button>
              </span>
            )}
            {groupFilter && (
              <span className="inline-flex items-center gap-1 text-[11px] bg-main/10 text-main px-2 py-1 rounded-full font-medium">
                {t("StudentHistoryByStudentGuruh")}{" "}
                {studentGroups.find((g) => g.id === groupFilter)?.name ||
                  groupFilter}
                <button
                  onClick={() => {
                    setGroupFilter(undefined);
                    setCurrentPage(1);
                  }}
                  className="ml-0.5 hover:text-main-dark"
                >
                  ✕
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Table Container ── */}
      <div className="bg-white rounded-xl border shadow-sm relative overflow-hidden">
        {/* Fetching overlay */}
        {isFetching && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
            <RefreshCw size={24} className="animate-spin text-main" />
          </div>
        )}

        {/* ── Desktop Table ── */}
        <div className="hidden md:block overflow-x-auto min-h-[280px]">
          {isLoading ? (
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#f9fafb] border-b">
                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                  {["#", "Kim tomonidan", "Guruh", "Summa", "Amal", "Sana"].map(
                    (h) => (
                      <th key={h} className="p-4 font-semibold">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3].map((i) => (
                  <LoadingRow key={i} />
                ))}
              </tbody>
            </table>
          ) : historyItems.length === 0 ? (
            <div className="flex items-center justify-center min-h-[280px]">
              <EmptyData />
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead className="bg-[#f9fafb] border-b">
                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                  <th className="p-4 font-semibold w-12">
                    <Hash size={12} />
                  </th>
                  <th className="p-4 font-semibold">
                    <div className="flex items-center gap-1.5">
                      {" "}
                      {t("StudentHistoryByStudentKimTomonidan")}
                    </div>
                  </th>
                  <th className="p-4 font-semibold">
                    <div className="flex items-center gap-1.5">
                      {" "}
                      {t("StudentHistoryByStudentGuruh")}
                    </div>
                  </th>
                  <th className="p-4 font-semibold">
                    <div className="flex items-center gap-1.5">
                      {" "}
                      {t("StudentHistoryByStudentSumma")}
                    </div>
                  </th>
                  <th className="p-4 font-semibold text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {historyItems.map((hist: any, idx: number) => {
                  const rowNum = (currentPage - 1) * limit + idx + 1;
                  const adminName =
                    hist.createdBy?.fullname ||
                    hist.admin?.name ||
                    hist.admin?.fullname ||
                    hist.user?.fullname;
                  const adminPhoto =
                    hist.admin?.photo ||
                    hist.createdBy?.photo ||
                    hist.user?.photo;
                  const groupName =
                    hist.studentGroup?.group?.name ||
                    hist.group?.name ||
                    (Array.isArray(studentGroups)
                      ? studentGroups.find((g) => g.id === hist.groupId)?.name
                      : undefined);
                  const amount = hist.amount ?? hist.payment?.amount;
                  const comment =
                    hist.description ||
                    hist.comment ||
                    hist.reason ||
                    hist.payment?.description;

                  return (
                    <tr
                      key={hist.id ?? idx}
                      className="hover:bg-gray-50/70 transition-colors"
                    >
                      <td className="p-4 text-xs text-gray-400 font-medium">
                        {rowNum}
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          {adminPhoto ? (
                            <img
                              src={`${BASE_URL_FILE}/${adminPhoto}`}
                              alt={adminName}
                              className="w-8 h-8 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 shrink-0 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center text-xs font-bold uppercase">
                              {adminName ? adminName.charAt(0) : "?"}
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-gray-800 leading-tight">
                              {adminName || t("Noma'lum")}
                            </span>
                            <span className="text-[11px] text-gray-400 mt-0.5">
                              {formatDateTime(hist.createdAt || hist.date)}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        {groupName && (
                          <div className="text-xs text-[#7F56D9] font-medium mb-0.5">
                            {groupName}
                          </div>
                        )}
                        <p className="text-sm text-gray-500 line-clamp-2">
                          {comment || "—"}
                        </p>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        {amount != null ? (
                          <span
                            className={`text-sm font-bold ${Number(amount) >= 0 ? "text-emerald-600" : "text-red-500"}`}
                          >
                            {Number(amount) >= 0 ? "+" : ""}
                            {formatUZS(amount)}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-sm">—</span>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        <ActionBadge action={hist.action || ""} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* ── Mobile Cards ── */}
        <div className="md:hidden p-4 bg-gray-50 min-h-[280px]">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl border p-4 space-y-2 animate-pulse"
                >
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/4" />
                </div>
              ))}
            </div>
          ) : historyItems.length === 0 ? (
            <div className="flex items-center justify-center min-h-[280px]">
              <EmptyData />
            </div>
          ) : (
            <div className="space-y-3">
              {historyItems.map((hist: any, idx: number) => {
                const adminName =
                  hist.createdBy?.fullname ||
                  hist.admin?.name ||
                  hist.admin?.fullname ||
                  hist.user?.fullname;
                const adminPhoto =
                  hist.admin?.photo ||
                  hist.createdBy?.photo ||
                  hist.user?.photo;
                const groupName =
                  hist.studentGroup?.group?.name ||
                  hist.group?.name ||
                  (Array.isArray(studentGroups)
                    ? studentGroups.find((g) => g.id === hist.groupId)?.name
                    : undefined);
                const amount = hist.amount ?? hist.payment?.amount;
                const comment =
                  hist.description ||
                  hist.comment ||
                  hist.reason ||
                  hist.payment?.description;

                return (
                  <div
                    key={hist.id ?? idx}
                    className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3"
                  >
                    {/* Header row: admin + action badge */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-2">
                        {adminPhoto ? (
                          <img
                            src={`${BASE_URL_FILE}/${adminPhoto}`}
                            alt={adminName}
                            className="w-8 h-8 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center text-xs font-bold uppercase shrink-0">
                            {adminName ? adminName.charAt(0) : "?"}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-semibold text-gray-800">
                            {adminName || t("Noma'lum")}
                          </div>
                          {groupName && (
                            <div className="text-[10px] text-[#7F56D9] font-medium">
                              {groupName}
                            </div>
                          )}
                        </div>
                      </div>
                      <ActionBadge action={hist.action || ""} />
                    </div>

                    {/* Amount */}
                    {amount != null && (
                      <div className="flex items-center gap-1.5 border-t border-gray-50 pt-2">
                        <Banknote size={13} className="text-gray-400" />
                        <span
                          className={`text-sm font-bold ${Number(amount) >= 0 ? "text-emerald-600" : "text-red-500"}`}
                        >
                          {Number(amount) >= 0 ? "+" : ""}
                          {formatUZS(amount)}
                        </span>
                      </div>
                    )}

                    {/* Comment */}
                    {comment && (
                      <p className="text-xs text-gray-500 leading-snug">
                        {comment}
                      </p>
                    )}

                    {/* Date */}
                    <div className="flex items-center gap-1 text-[11px] text-gray-400 font-medium border-t border-gray-50 pt-2">
                      <Calendar size={11} />
                      {formatDateTime(hist.createdAt || hist.date)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Pagination ── */}
        {totalItems > 0 && (
          <div className="border-t bg-white px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Info text */}
            <p className="text-sm text-gray-600 shrink-0">
              <span className="font-bold text-main">{totalItems}</span> ta
              {t("StudentHistoryByStudentNatijadan")}{" "}
              <span className="font-bold text-main">
                {(currentPage - 1) * limit + 1}
              </span>
              –
              <span className="font-bold text-main">
                {Math.min(currentPage * limit, totalItems)}
              </span>{" "}
              {t("StudentHistoryByStudentKorsatilmoqda")}
            </p>

            {/* Page buttons */}
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1 || isFetching}
                className="h-8 px-3 text-xs rounded-md disabled:opacity-40"
              >
                ← {t("Oldingi")}
              </Button>

              {pageNumbers.map((p, i) =>
                p === "..." ? (
                  <span
                    key={`dots-${i}`}
                    className="px-2 text-gray-400 text-sm"
                  >
                    …
                  </span>
                ) : (
                  <Button
                    key={`pg-${p}`}
                    variant={currentPage === p ? "default" : "outline"}
                    size="sm"
                    onClick={() => goToPage(p as number)}
                    disabled={isFetching}
                    className={`h-8 w-8 p-0 text-xs rounded-md ${
                      currentPage === p
                        ? "bg-main text-white hover:bg-main/90"
                        : ""
                    }`}
                  >
                    {p}
                  </Button>
                ),
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages || isFetching}
                className="h-8 px-3 text-xs rounded-md disabled:opacity-40"
              >
                {t("Keyingi")} →
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
