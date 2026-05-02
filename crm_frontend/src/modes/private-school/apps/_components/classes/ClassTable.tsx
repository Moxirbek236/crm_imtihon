import { useAuth } from "@/contexts/AuthContext";
import { useGetClassesByBranchQuery } from "@/features/classes/classApi";
import EmptyData from "@/components/ui/EmptyData";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Link } from "react-router-dom";
import { useState } from "react";

import ClassDeleteModal from "./ClassDeleteModal";
import ClassUpdate from "./ClassUpdate";
import { useSearchParams } from "react-router-dom";

// Skeleton loader - prevents table from jumping
function TableSkeleton() {
  return (
    <div className="w-full my-4">
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs text-gray-600">
              <th className="p-4 font-medium w-10">№</th>
              <th className="p-4 font-medium">Sinif</th>
              <th className="p-4 font-medium">Xonasi</th>
              <th className="p-4 font-medium">Sinif rahbari</th>
              <th className="p-4 font-medium">Talabalar</th>
              <th className="p-4 font-medium">To'lov</th>
              <th className="p-4 font-medium w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i} className="animate-pulse">
                <td className="p-4">
                  <div className="h-4 w-6 bg-gray-200 rounded" />
                </td>
                <td className="p-4">
                  <div className="h-4 w-16 bg-gray-200 rounded" />
                </td>
                <td className="p-4">
                  <div className="h-4 w-20 bg-gray-200 rounded" />
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gray-200 rounded-full" />
                    <div className="h-4 w-24 bg-gray-200 rounded" />
                  </div>
                </td>
                <td className="p-4">
                  <div className="h-4 w-8 bg-gray-200 rounded" />
                </td>
                <td className="p-4">
                  <div className="h-4 w-24 bg-gray-200 rounded" />
                </td>
                <td className="p-4">
                  <div className="h-4 w-6 bg-gray-200 rounded" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ClassTable() {
  const { branchId: userBranchId, user } = useAuth();
  const activeBranchId = userBranchId;
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = Number(searchParams.get("page")) || 1;
  const limit = 10;

  const queryParams = {
    branchId: activeBranchId,
    teacherId: searchParams.get("teacherId") || undefined,
    roomId: searchParams.get("roomId") || undefined,
    sortBy: searchParams.get("sortBy") || undefined,
    order: searchParams.get("order") || undefined,
    page: currentPage,
    limit,
    // default status or other params can go here if needed.
  };

  const { data, isLoading, refetch } = useGetClassesByBranchQuery(queryParams, {
    skip: !activeBranchId,
  });
  const classes = data?.data || [];

  const pagination = data?.meta || data?.pagination;
  const totalPages =
    pagination?.totalPages ||
    Math.ceil((pagination?.total || classes.length) / limit) ||
    1;

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setSearchParams((prev) => {
        prev.set("page", newPage.toString());
        return prev;
      });
    }
  };

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const showPages = 5; // Number of page buttons to show

    if (totalPages <= showPages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (currentPage > 3) pages.push("...");

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) pages.push(i);

      if (currentPage < totalPages - 2) pages.push("...");

      pages.push(totalPages);
    }
    return pages;
  };

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<any | null>(null);

  // Skeleton loader - same layout structure, prevents flicker
  if (isLoading) return <TableSkeleton />;
  return (
    <div className="w-full my-4">
      <div className="border rounded-lg bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-full">
            <thead className="bg-gray-50 border-b">
              <tr className="text-[10px] sm:text-xs text-gray-600">
                <th className="p-2 sm:p-4 font-medium w-10 sm:w-16">№</th>
                <th className="p-2 sm:p-4 font-medium">Sinif</th>
                <th className="p-2 sm:p-4 font-medium">Xonasi</th>
                <th className="p-2 sm:p-4 font-medium">Sinif rahbari</th>
                <th className="p-2 sm:p-4 font-medium">Talabalar</th>
                <th className="p-2 sm:p-4 font-medium">To‘lov</th>
                <th className="p-2 sm:p-4 font-medium w-8 sm:w-10"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {classes.map((item: any, idx: number) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm font-medium text-gray-500">
                    {(currentPage - 1) * limit + idx + 1}
                  </td>
                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm font-medium text-gray-900">
                    <div className="flex flex-col">
                      <Link
                        to={`/classes/${item.classId.toString()}?classNumber=${
                          item.className
                        }`}
                        className="hover:underline"
                      >
                        {item.className}
                      </Link>
                      <div className="text-[9px] sm:text-xs text-gray-500 mt-0.5 max-w-[100px] sm:max-w-xs truncate">
                        {item.description && item.description.trim()
                          ? item.description
                          : "Tavsif yo'q"}
                      </div>
                    </div>
                  </td>

                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm text-gray-700 whitespace-nowrap">
                    {typeof item.room === "object" && item.room !== null
                      ? item.room.name
                      : item.room}
                  </td>

                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm text-gray-700">
                    {item.classTeacher ? (
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <Avatar className="w-6 h-6 sm:w-8 sm:h-8">
                          <AvatarImage
                            src={item.classTeacher.photo}
                            alt={item.classTeacher.fullname}
                          />
                          <AvatarFallback className="text-[8px] sm:text-xs">
                            {item.classTeacher.fullname
                              .split(" ")
                              .map((w: string) => w[0])
                              .join("")
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>

                        <span className="truncate max-w-[60px] sm:max-w-none">
                          {item.classTeacher.fullname}
                        </span>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>

                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm text-gray-700">
                    {item.studentCount}
                  </td>

                  <td className="p-2 sm:p-4 text-[10px] sm:text-sm text-gray-700 whitespace-nowrap">
                    {item.price.toLocaleString("uz-UZ")}
                    <span className="hidden xs:inline"> so‘m</span>
                  </td>

                  {/* ------- ACTIONS -------- */}
                  <td className="p-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                          <MoreHorizontal size={18} />
                        </button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem asChild>
                          <Link
                            to={`/classes/${item.classId.toString()}`}
                            className="flex items-center gap-2"
                          >
                            <Eye size={16} /> Ko‘rish
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedClass(item);
                            setEditOpen(true);
                          }}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Pencil size={16} /> Tahrirlash
                        </DropdownMenuItem>

                        <div className="w-full h-px bg-gray-200 my-1" />

                        <DropdownMenuItem
                          onSelect={() => {
                            setSelectedClass(item);
                            setDeleteOpen(true);
                          }}
                          className="flex items-center gap-2 text-red-600 cursor-pointer"
                        >
                          <Trash2 size={16} /> O‘chirish{" "}
                          <span className="text-[#667085]">(arxivlash)</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {classes.length === 0 && <EmptyData onRetry={refetch} />}
        </div>

        {/* Pagination Controls */}
        {pagination && totalPages > 1 && classes.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-4 bg-white border-t border-gray-100 gap-4">
            {/* Info */}
            <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
              Ko'rsatilmoqda{" "}
              <span className="font-medium">
                {(currentPage - 1) * limit + 1}
              </span>{" "}
              dan{" "}
              <span className="font-medium">
                {Math.min(currentPage * limit, pagination.total || 0)}
              </span>{" "}
              gacha. Jami:{" "}
              <span className="font-medium">{pagination.total || 0}</span> ta
              natija
            </div>

            {/* Page Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-md border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex items-center gap-1">
                {getPageNumbers().map((page, index) => {
                  if (page === "...") {
                    return (
                      <span
                        key={`ellipsis-${index}`}
                        className="px-3 py-1 text-gray-500"
                      >
                        ...
                      </span>
                    );
                  }
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page as number)}
                      className={`min-w-[36px] px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        currentPage === page
                          ? "bg-purple-600 text-white"
                          : "text-gray-700 hover:bg-gray-100 border border-gray-300"
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-md border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ------- MODALS -------- */}
      {user?.role !== "TEACHER" && (
        <>
          <ClassUpdate
            open={editOpen}
            onClose={() => setEditOpen(false)}
            classId={selectedClass?.classId}
          />

          <ClassDeleteModal
            open={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            classId={selectedClass?.classId}
            className={selectedClass?.className}
            type="active"
          />
        </>
      )}
    </div>
  );
}
