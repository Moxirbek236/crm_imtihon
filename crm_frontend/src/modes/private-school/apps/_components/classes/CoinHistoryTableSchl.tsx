import { useGetClassHistoryQuery } from "@/features/classes/classApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Loader from "@/components/customUI/Loader";
import EmptyData from "@/components/ui/EmptyData";
import { ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { MoreVertical } from "lucide-react";

interface HistoryRecord {
  id: number;
  type: "ADD" | "CHANGE" | "DELETE" | "FREEZ";
  createdAt: string;
  branchId: number;
  description: string;
  schoolStudentId: number | null;
  startDate: string | null;
  endDate: string | null;
  user: {
    id: number;
    name: string;
    photo: string | null;
    phone: string;
  };
}

export default function CoinHistoryTableSchl({
  classId,
}: {
  classId: string | number;
}) {
  const [page, setPage] = useState(1);
  const limit = 10;

  const {
    data: classHistory,
    isLoading,
    isError,
  } = useGetClassHistoryQuery({ id: Number(classId), page, limit });

  const filteredRecords: HistoryRecord[] = classHistory?.data ?? [];

  // Har xil API response formatlarini qo'llab-quvvatlaymiz
  const total: number =
    classHistory?.pagination?.total ??
    classHistory?.total ??
    classHistory?.totalCount ??
    0;

  const totalPages: number =
    classHistory?.pagination?.totalPages ??
    classHistory?.totalPages ??
    (total > 0 ? Math.ceil(total / limit) : filteredRecords.length === limit ? page + 1 : page);

  // Agar limit ga teng yozuv kelsa — keyingi sahifa bor deb hisoblaymiz
  const hasMore = filteredRecords.length === limit;

  // Get status badge
  const getStatusBadge = (type: string) => {
    switch (type.toUpperCase()) {
      case "ADD":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
            <span className="w-1.5 h-1.5 rounded-full bg-green-600 mr-1.5"></span>
            Faollashtirish
          </span>
        );
      case "CHANGE":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-600 mr-1.5"></span>
            O&apos;zgartirish
          </span>
        );
      case "DELETE":
      case "EXITE":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 mr-1.5"></span>
            Chiqarib tashlash
          </span>
        );
      case "FREEZ":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-600 mr-1.5"></span>
            FREEZ
          </span>
        );
      case "ACTIVE":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
            <span className="w-1.5 h-1.5 rounded-full bg-green-600 mr-1.5"></span>
            Faollashtirish
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-600 mr-1.5"></span>
            {type}
          </span>
        );
    }
  };

  // Format date and time
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return {
      date: `${day}.${month}.${year}`,
      time: `${hours}:${minutes}`,
    };
  };

  if (isLoading) {
    return (
      <div className="py-8">
        <Loader />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-8">
        <EmptyData />
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Desktop Table */}
      <div className="hidden lg:block bg-white rounded-lg border border-gray-200 overflow-hidden">
        {/* Table Header */}
        <div className="bg-gray-50 border-b border-gray-200">
          <div className="flex items-center px-6 py-3">
            {/* Kim tomonidan qilindi */}
            <div className="w-[220px]">
              <span className="text-xs font-medium text-gray-500 uppercase">
                Kim tomonidan qilindi
              </span>
            </div>

            {/* Amal va sana */}
            <div className="flex-[2]">
              <span className="text-xs font-medium text-gray-500 uppercase">
                Amal va sana
              </span>
            </div>

            {/* O'zgartirish turi */}
            <div className="w-[180px]">
              <span className="text-xs font-medium text-gray-500 uppercase">
                O&apos;zgartirish turi
              </span>
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-gray-100">
          {filteredRecords && filteredRecords.length > 0 ? (
            filteredRecords.map((record: HistoryRecord) => {
              const { date, time } = formatDateTime(record.createdAt);

              return (
                <div
                  key={record.id}
                  className="flex items-center px-6 py-4 hover:bg-gray-50 transition-colors"
                >
                  {/* User Info (Kim tomonidan qilindi) */}
                  <div className="w-[220px] flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={
                          record.user.photo
                            ? `${BASE_URL_FILE}/${record.user.photo}`
                            : undefined
                        }
                        alt="User"
                      />
                      <AvatarFallback className="bg-gradient-to-br from-gray-700 to-gray-900 text-white text-sm">
                        {record.user.name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {record.user.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {record.user.phone}
                      </div>
                    </div>
                  </div>

                  {/* Amal va sana */}
                  <div className="flex-[2]">
                    <div className="flex flex-col gap-0.5 max-w-[420px]">
                      <div className="text-[13px] font-medium leading-[20px] text-[#101828] overflow-hidden text-ellipsis line-clamp-2">
                        {record.description}
                      </div>
                      <div className="flex items-center gap-1.5 text-[12px] font-normal leading-[18px] text-[#667085]">
                        <span>{date}</span>
                        <span className="w-[3px] h-[3px] rounded-full bg-[#D0D5DD]"></span>
                        <span>{time}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="w-[180px]">{getStatusBadge(record.type)}</div>
                </div>
              );
            })
          ) : (
            <div className="px-6 py-12 text-center">
              <p className="text-sm text-gray-500">
                Bu oyda hech qanday tarix yo&apos;q
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden space-y-3">
        {filteredRecords && filteredRecords.length > 0 ? (
          filteredRecords.map((record: HistoryRecord) => {
            const { date, time } = formatDateTime(record.createdAt);

            return (
              <div
                key={record.id}
                className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
              >
                {/* Date & Time Header */}
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      {date}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{time}</div>
                  </div>
                  {getStatusBadge(record.type)}
                </div>

                {/* Description */}
                <div className="mb-3">
                  <div className="text-xs font-medium text-gray-500 uppercase mb-1">
                    Qilingan amal
                  </div>
                  <div className="text-sm text-gray-700">
                    {record.description}
                  </div>
                </div>

                {/* User Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage
                        src={
                          record.user.photo
                            ? `${BASE_URL_FILE}/${record.user.photo}`
                            : undefined
                        }
                        alt="User"
                      />
                      <AvatarFallback className="bg-gradient-to-br from-gray-700 to-gray-900 text-white text-xs">
                        {record.user.id?.toString().charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        Islombek Baxromov
                      </div>
                      <div className="text-xs text-gray-500">
                        {record.user.phone}
                      </div>
                    </div>
                  </div>

                  {/* Three-dot Menu */}
                  <button className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <p className="text-sm text-gray-500">
              Bu oyda hech qanday tarix yo&apos;q
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2 py-3 border-t border-gray-200 bg-white mt-2 rounded-lg">
          <span className="text-xs text-gray-500">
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
                    className={`h-8 min-w-[32px] px-2 rounded-md text-xs font-medium border transition-all ${page === item
                      ? "text-white bg-purple-500 border-purple-300 shadow-sm"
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
