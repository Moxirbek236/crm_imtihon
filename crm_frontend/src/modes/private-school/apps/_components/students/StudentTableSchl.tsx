import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Eye, Pencil, Trash2, RefreshCw, MoreHorizontal } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { studentApi } from "@/features/student/studentApi";
import type { RootState, AppDispatch } from "@/app/store";
import { BASE_URL_FILE } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/helpers/ui";
import EmptyData from "@/components/ui/EmptyData";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import StudentDeleteSchool from "@/components/_students/StudentDeleteSchool";
import { useGetSchoolStudentsQuery } from "@/features/student/studentApi";
import StudentUpdateSchl from "./UpdateStudentSchl";
import { useState } from "react";
import MinusCoin from "@/components/coin_modals/MinusCoin";
import { eduCoin } from "@/assets";
import PlusCoin from "@/components/coin_modals/PlusCoin";
import { Skeleton } from "@/components/ui/skeleton";


// Skeleton komponenti
function StudentTableSkeleton() {
  return (
    <div className="border rounded-lg overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs text-gray-600">
              <th className="p-4">
                <Skeleton className="h-4 w-6" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-12" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-20" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-24" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-24" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-12" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-16" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[...Array(5)].map((_, i) => (
              <tr key={i}>
                <td className="p-4">
                  <Skeleton className="h-4 w-6" />
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-12" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-20" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-5 rounded-full" />
                    <Skeleton className="h-4 w-8" />
                  </div>
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-28" />
                </td>
                <td className="p-4">
                  <div className="flex gap-2 justify-end">
                    <Skeleton className="h-7 w-7 rounded" />
                    <Skeleton className="h-7 w-7 rounded" />
                    <Skeleton className="h-7 w-7 rounded" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function StudentTableSchl({
  filters,
  sort,
}: {
  filters?: {
    search?: string;
    phone?: string;
    birthdate?: string;
    groupId?: number;
  };
  sort?: {
    fullnameSort: string;
    classNumberSort: string;
    coinSort: string;
  };
}) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");
  const path = window.location.pathname.split("/")[0];

  const fullnameSort = sort?.fullnameSort || "default";
  const classNumberSort = sort?.classNumberSort || "default";
  const coinSort = sort?.coinSort || "default";


  const { data, error, refetch, isLoading, isFetching } =
    useGetSchoolStudentsQuery(
      {
        branchId,
        page,
        limit,
        search: filters?.search,
        phone: filters?.phone,
        birthdate: filters?.birthdate,
        groupId: filters?.groupId,
        fullnameSort,
        classNumberSort,
        coinSort,
      },
      {
        skip: !branchId || path === "management",
      },
    );

  const dispatch = useDispatch<AppDispatch>();

  const handleCoinUpdate = (studentId: number, amount: number) => {
    dispatch(
      studentApi.util.updateQueryData(
        "getSchoolStudents",
        {
          branchId,
          page,
          limit,
          search: filters?.search,
          phone: filters?.phone,
          birthdate: filters?.birthdate,
          groupId: filters?.groupId,
          fullnameSort,
          classNumberSort,
          coinSort,
        },
        (draft) => {
          const student = draft?.data?.find((s: any) => s.id === studentId);
          if (student) {
            student.coinSum = (student.coinSum || 0) + amount;
          }
        }
      )
    );
  };

  const [openStudentUpdate, setOpenStudentUpdate] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [openStudentDelete, setOpenStudentDelete] = useState<boolean>(false);

  // Pagination logic
  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      prev.set("page", newPage.toString());
      prev.set("limit", limit.toString());
      return prev;
    });
  };
  const handleLimitChange = (newLimit: number) => {
    setSearchParams((prev) => {
      prev.set("page", "1");
      prev.set("limit", newLimit.toString());
      return prev;
    });
  };

  // Error state with retry
  if (error) return <EmptyData onRetry={refetch} />;

  // Loading state with skeleton
  if (isLoading) {
    return (
      <div className="w-full my-[10px]">
        <StudentTableSkeleton />
      </div>
    );
  }

  // Empty state
  if (!data?.data || data.data.length === 0) {
    return <EmptyData onRetry={refetch} />;
  }

  const students: any[] = data.data;
  const totalCount = data.meta?.total || students.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));

  return (
    <>
      <div className="w-full my-[10px]">
        <div className="border rounded-lg overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b">
                <tr className="text-xs text-gray-600">
                  <th className="p-4 font-medium">№</th>
                  <th className="p-4 font-medium">Nomi</th>
                  <th className="p-4 font-medium">Sinf</th>
                  <th className="p-4 font-medium">Telefon</th>
                  <th className="p-4 font-medium">Email</th>
                  <th className="p-4 font-medium">Tug'ilgan sana</th>
                  <th className="p-4 font-medium">Yaratilgan sana</th>
                  <th className="p-4 font-medium">Coin</th>
                  <th className="p-4 font-medium text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => refetch()}
                      disabled={isFetching}
                      className="h-7 w-7"
                      title="Yangilash"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
                      />
                    </Button>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {students.map((student, index) => (
                  <tr
                    key={student.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    {/* № - TARTIB RAQAMI */}
                    <td className="p-4">
                      <span className="text-sm text-gray-900 font-medium">
                        {(page - 1) * limit + index + 1}
                      </span>
                    </td>

                    {/* NAME */}
                    <td className="p-4">
                      <Link to={`/students/${student.id}`}>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarImage
                              src={
                                student.photo
                                  ? `${BASE_URL_FILE}/${student.photo}`
                                  : ""
                              }
                              alt={student.fullname}
                            />
                            <AvatarFallback>
                              {student.fullname?.charAt(0)?.toUpperCase() ||
                                "?"}
                            </AvatarFallback>
                          </Avatar>

                          <span className="text-sm font-medium text-gray-900">
                            {student.fullname}
                          </span>
                        </div>
                      </Link>
                    </td>

                    {/* CLASS */}
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-700">{student.class}</span>
                      </div>
                    </td>

                    {/* PHONE */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">
                        {student.phone}
                      </span>
                    </td>

                    {/* EMAIL */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">
                        {student.email || "—"}
                      </span>
                    </td>

                    {/* BIRTHDAY */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">
                        {formatDate(student.birthday)}
                      </span>
                    </td>

                    {/* CREATED AT */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">
                        {formatDateTime(student.createdAt)}
                      </span>
                    </td>

                    {/* COIN */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                          <img className="w-[20px]" src={eduCoin} alt="" />
                          <span className="text-sm font-semibold text-gray-900">
                            {student?.coinSum}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 bg-[#F9FAFB] p-[4px] rounded-[10px]">
                          <MinusCoin
                            id={student?.id}
                            type="student"
                            onSuccess={(amount) =>
                              handleCoinUpdate(student.id, -(amount || 0))
                            }
                          />
                          <PlusCoin
                            id={student?.id}
                            type="student"
                            onSuccess={(amount) =>
                              handleCoinUpdate(student.id, amount || 0)
                            }
                          />
                        </div>
                      </div>
                    </td>

                    {/* ACTIONS */}
                    <td className="p-4">
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-500">
                              <MoreHorizontal size={18} />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem asChild>
                              <Link
                                to={`/students/${student.id}`}
                                className="flex items-center gap-2 cursor-pointer"
                              >
                                <Eye size={14} className="text-gray-500" />
                                <span className="text-xs">Ko'rish</span>
                              </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedStudent(student);
                                setOpenStudentUpdate(true);
                              }}
                              className="flex items-center gap-2 cursor-pointer"
                            >
                              <Pencil size={14} className="text-gray-500" />
                              <span className="text-xs">Tahrirlash</span>
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              onClick={() => {
                                setOpenStudentDelete(true);
                                setSelectedStudent(student);
                              }}
                              className="flex items-center gap-2 cursor-pointer text-red-600 focus:text-red-600"
                            >
                              <Trash2 size={14} />
                              <span className="text-xs">O'chirish</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50"
              disabled={page === 1}
              onClick={() => handlePageChange(page - 1)}
            >
              Oldingi
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <Button
                    key={pageNum}
                    size="sm"
                    variant={page === pageNum ? "secondary" : "ghost"}
                    className={`h-9 w-9 rounded-md text-sm ${page === pageNum
                      ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                      : "text-gray-700 hover:bg-gray-100"
                      }`}
                    onClick={() => handlePageChange(pageNum)}
                    disabled={page === pageNum}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50"
              disabled={page === totalPages}
              onClick={() => handlePageChange(page + 1)}
            >
              Keyingi
            </Button>

            {/* Page size selector */}
            <select
              value={limit}
              onChange={(e) => handleLimitChange(Number(e.target.value))}
              className="ml-4 border rounded px-2 py-1 text-sm"
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <StudentUpdateSchl
        studentId={selectedStudent?.id}
        open={openStudentUpdate}
        setOpen={setOpenStudentUpdate}
      />
      <StudentDeleteSchool
        open={openStudentDelete}
        setOpen={setOpenStudentDelete}
        studentId={selectedStudent?.id}
        studentName={selectedStudent?.fullname}
        onSuccess={refetch}
      />
    </>
  );
}
