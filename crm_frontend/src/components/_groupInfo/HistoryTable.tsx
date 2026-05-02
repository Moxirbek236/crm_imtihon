import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useGetGroupHistoryQuery } from "@/features/group/groupApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

type Row = {
  date: string;
  time: string;
  action: React.ReactNode;
  badge: { label: string; variant: "neutral" | "success" | "danger" };
  user: { name: string; phone: string; avatar?: string | null };
};

export default function HistoryTable({
  currentDate,
}: {
  currentDate?: string;
}) {
  const { groupId } = useParams();
  const { branchId } = useAuth();
  const month = currentDate || new Date().toISOString().slice(0, 7); // "2025-10"

  const [page, setPage] = useState(1);
  const limit = 10;

  const {
    data: historyData,
    isLoading,
    error,
  } = useGetGroupHistoryQuery({
    id: Number(groupId),
    branchId: branchId,
    month: month,
    page: page,
    limit: limit,
  });
  // API dan kelgan ma'lumotlarni Row formatiga o'zgartirish
  const historyList = Array.isArray(historyData)
    ? historyData
    : (Array.isArray(historyData?.data) ? historyData.data : []);

  const total = historyData?.total ?? 0;
  const totalPages =
    historyData?.totalPages ??
    (total > 0
      ? Math.ceil(total / limit)
      : historyList.length === limit
        ? page + 1
        : page);

  const rows: Row[] =
    historyList.map((item: any) => {
      const date = new Date(item.createdAt);
      const formattedDate = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      const formattedTime = date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });

      // Type ga qarab badge variant va label
      let badgeVariant: "neutral" | "success" | "danger" = "neutral";
      let badgeLabel = "O'zgartirish";

      switch (item.type) {
        case "EXITE":
          badgeVariant = "danger";
          badgeLabel = "Chiqarib tashlash";
          break;
        case "CHANGE":
          badgeVariant = "neutral";
          badgeLabel = "O'zgartirish";
          break;
        case "FREEZE":
          badgeVariant = "neutral";
          badgeLabel = "Muzlatish";
          break;
        case "ACTIVE":
          badgeVariant = "success";
          badgeLabel = "Faollashtirish";
          break;
        case "TRIAL":
          badgeVariant = "neutral";
          badgeLabel = "Sinov";
          break;
        case "LEFT":
          badgeVariant = "danger";
          badgeLabel = "Tark etdi";
          break;
        default:
          badgeVariant = "neutral";
          badgeLabel = item.type;
      }

      return {
        date: formattedDate,
        time: formattedTime,
        action: item.description,
        badge: { label: badgeLabel, variant: badgeVariant },
        user: {
          name: item.user.name,
          phone: item.user.phone,
          avatar: item.user.photo
            ? `${BASE_URL_FILE}/${item.user.photo}`
            : null,
        },
      };
    }) || [];

  const badgeColor = (v: Row["badge"]["variant"]) =>
    v === "success"
      ? "text-green-700"
      : v === "danger"
        ? "text-red-600"
        : "text-[#344054]";

  const dotColor = (v: Row["badge"]["variant"]) =>
    v === "success"
      ? "bg-green-600"
      : v === "danger"
        ? "bg-red-500"
        : "bg-[#667085]";

  const initials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-[#667085]">Yuklanmoqda...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-red-600">Xatolik yuz berdi</div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 border border-[#F9FAFB] rounded-lg">
        <div className="text-[#667085]">Tarix ma'lumotlari topilmadi</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto rounded-lg border border-[#F9FAFB]">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-[#F9FAFB] border-[#EAECF0]">
              <th className="px-6 py-4 text-left text-sm font-medium text-[#667085]">
                <div className="w-[200px]">Kim tomonidan qilindi</div>
              </th>
              <th className="px-6 py-4 text-left text-[12px] font-medium leading-[18px] text-[#475467]">
                Amal va sana
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-[#667085]">
                <div className="w-[120px]">O'zgartirish turi</div>
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-[#EAECF0] hover:bg-gray-50">
                {/* 1. Kim tomonidan qilindi */}
                <td className="px-6 py-3 text-sm text-[#101828]">
                  <div className="flex items-center gap-3">
                    {r.user.avatar ? (
                      <img
                        src={r.user.avatar}
                        alt={r.user.name}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#F2F4F7] flex items-center justify-center text-sm font-semibold text-[#334155]">
                        {initials(r.user.name)}
                      </div>
                    )}
                    <div>
                      <div className="font-medium text-[13px]">{r.user.name}</div>
                      <div className="text-[11px] text-[#98A2B3]">
                        {r.user.phone}
                      </div>
                    </div>
                  </div>
                </td>

                {/* 2. Amal va sana */}
                <td className="px-6 py-3 text-sm text-[#101828]">
                  <div className="flex flex-col gap-0.5 max-w-[420px]">
                    <div className="text-[13px] font-medium leading-[20px] text-[#101828] overflow-hidden text-ellipsis line-clamp-2">
                      {r.action}
                    </div>
                    <div className="flex items-center gap-1.5 text-[12px] font-normal leading-[18px] text-[#667085]">
                      <span>{r.date}</span>
                      <span className="w-[3px] h-[3px] rounded-full bg-[#D0D5DD]"></span>
                      <span>{r.time}</span>
                    </div>
                  </div>
                </td>

                {/* 3. O'zgartirish turi */}
                <td className="px-6 py-3 text-sm text-[#101828]">
                  <div
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] border border-[#D0D5DD] bg-white shadow-sm text-[11px] font-medium leading-[18px] ${badgeColor(
                      r.badge.variant
                    )}`}>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${dotColor(
                        r.badge.variant
                      )}`}
                    />
                    <span>{r.badge.label}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden space-y-3">
        {rows.map((r, i) => (
          <div
            key={i}
            className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
          >
            {/* Date & Time Header */}
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
              <div>
                <div className="text-sm font-semibold text-gray-900">
                  {r.date}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">{r.time}</div>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] border border-[#D0D5DD] bg-white shadow-sm text-[11px] font-medium leading-[18px] ${badgeColor(
                  r.badge.variant
                )}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${dotColor(
                    r.badge.variant
                  )}`}
                />
                <span>{r.badge.label}</span>
              </div>
            </div>

            {/* Description */}
            <div className="mb-3">
              <div className="text-xs font-medium text-gray-500 uppercase mb-1">
                Qilingan amal
              </div>
              <div className="text-sm text-gray-700">
                {r.action}
              </div>
            </div>

            {/* User Info */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {r.user.avatar ? (
                  <img
                    src={r.user.avatar}
                    alt={r.user.name}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#F2F4F7] flex items-center justify-center text-sm font-semibold text-[#334155]">
                    {initials(r.user.name)}
                  </div>
                )}
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {r.user.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {r.user.phone}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#EAECF0] bg-white">
          <span className="text-sm text-[#475467]">
            {page}-sahifa / {totalPages}-dan
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center justify-center h-8 w-8 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">
              <ChevronLeft size={16} className="text-gray-600" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((item, idx) =>
                item === "..." ? (
                  <span key={`dot-${idx}`} className="px-1 text-gray-400 text-sm">…</span>
                ) : (
                  <button
                    key={item}
                    onClick={() => setPage(item as number)}
                    className={`h-8 min-w-[32px] px-2 rounded-md text-sm font-medium border transition-all ${page === item
                      ? "text-white bg-purple-600 border-purple-600 shadow-sm"
                      : "text-gray-700 hover:bg-gray-100 border-transparent hover:border-gray-200"
                      }`}>
                    {item}
                  </button>
                )
              )}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center justify-center h-8 w-8 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">
              <ChevronRight size={16} className="text-gray-600" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
