// components/_students/StudentTable.tsx
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  MoreHorizontal,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { eduCoin } from "@/assets";

import { Link, NavLink, useSearchParams } from "react-router-dom";

import StudentArchiveModal from "./StudentArchiveModal";
import StudentUpdate from "./StudentUpdate";
import MinusCoin from "../coin_modals/MinusCoin";
import PlusCoin from "../coin_modals/PlusCoin";
import {
  useGetAllStudentsQuery,
  type StudentProps,
} from "@/features/student/studentApi";
import { BASE_URL_FILE } from "@/lib/constants";
import EmptyData from "../ui/EmptyData";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { useState, useEffect, useRef } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

interface StudentFilters {
  phone?: string;
  birthdate?: string;
  groupId?: number;
  search?: string;
}

function StudentTableSkeleton() {
  return (
    <div className="border rounded-lg overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1020px]">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs text-gray-600">
              <th className="p-4">
                <Skeleton className="h-4 w-4" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-32" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-20" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-24" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-32" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-20" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-24" />
              </th>
              <th className="p-4">
                <Skeleton className="h-4 w-12" />
              </th>
              <th className="p-4 text-right">
                <Skeleton className="h-4 w-8 float-right" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[...Array(5)].map((_, i) => (
              <tr key={i}>
                <td className="p-4">
                  <Skeleton className="h-4 w-4" />
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </td>
                <td className="p-4">
                  <Skeleton className="h-6 w-20 rounded" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-28" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-32" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-20" />
                </td>
                <td className="p-4">
                  <div className="grid gap-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-5 rounded-full" />
                    <Skeleton className="h-4 w-8" />
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex justify-end">
                    <Skeleton className="h-8 w-8 rounded" />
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

export default function StudentTable({
  filters = {},
  sort,
}: {
  filters?: StudentFilters;
  sort?: { fullnameSort?: string; coinSort?: string; classNumberSort?: string };
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [openUpdateStudent, setOpenUpdateStudent] = useState<boolean>(false);
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const page = searchParams.get("page");
    return page ? parseInt(page) : 1;
  });

  const [pageSize, setPageSize] = useState<number>(() => {
    const limit = searchParams.get("limit");
    return limit ? parseInt(limit) : 10;
  });

  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const [selectedStudent, setSelectedStudent] = useState<StudentProps | null>(
    null,
  );
  const [deleteStudentData, setDeleteStudentData] = useState<{
    id: number | null;
    fullname: string | null;
  }>({ id: null, fullname: null });

  const [openDeleteStudent, setOpenDeleteStudent] = useState(false);

  const { data, error, refetch, isLoading, isFetching } =
    useGetAllStudentsQuery(
      {
        branchId,
        page: currentPage,
        limit: pageSize,
        phone: filters?.phone,
        birthdate: filters?.birthdate,
        groupId: filters?.groupId,
        search: filters?.search,
        status: "ACTIVE",
        fullnameSort: sort?.fullnameSort,
        coinSort: sort?.coinSort,
      },
      {
        skip: !branchId,
      },
    );

  useEffect(() => {
    setSearchParams({
      page: currentPage.toString(),
      limit: pageSize.toString(),
    });
  }, [currentPage, pageSize, setSearchParams]);

  // ✅ TO'G'RI FIX: oldingi qiymat bilan solishtiramiz
  // StrictMode da ham, production da ham ishonchli ishlaydi
  const prevFiltersRef = useRef(JSON.stringify(filters));
  const prevSortRef = useRef(JSON.stringify(sort));

  useEffect(() => {
    const newFilters = JSON.stringify(filters);
    const newSort = JSON.stringify(sort);

    if (
      newFilters !== prevFiltersRef.current ||
      newSort !== prevSortRef.current
    ) {
      prevFiltersRef.current = newFilters;
      prevSortRef.current = newSort;
      setCurrentPage(1);
    }
  }, [JSON.stringify(filters), JSON.stringify(sort)]);

  const handleDeleteClick = (student: StudentProps) => {
    setDeleteStudentData({
      id: Number(student.id),
      fullname: student.fullname,
    });
    setOpenDeleteStudent(true);
  };

  const handleUpdateClick = (student: StudentProps) => {
    setSelectedStudent(student);
    setOpenUpdateStudent(true);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const generatePageNumbers = (currentPage: number, totalPages: number) => {
    const pages: (number | string)[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (error) {
    return <EmptyData onRetry={refetch} />;
  }

  const students: StudentProps[] = (data?.data || []).filter(
    (s: any) => s.studentStatus !== "DELETE",
  );
  const totalPages = data?.pagination?.totalPages || 1;
  const pageNumbers = generatePageNumbers(currentPage, totalPages);

  return (
    <>
      <div className="w-full mt-[10px]">
        {isLoading ? (
          <StudentTableSkeleton />
        ) : (
          <div className="border rounded-lg bg-white overflow-hidden w-full max-w-full">
            <div className="overflow-x-auto w-full max-w-full">
              <table className="w-full text-left border-collapse min-w-[1020px]">
                <thead className="bg-gray-50 border-b">
                  <tr className="text-[10px] sm:text-xs text-gray-600">
                    <th className="pl-3 sm:pl-4 pr-1 py-3 font-medium whitespace-nowrap text-gray-900">
                      #
                    </th>
                    <th className="pl-1 pr-2 sm:pr-4 py-3 font-medium whitespace-nowrap text-gray-900">
                      {t("StudentTableNomi")}
                    </th>
                    <th className="px-2 sm:px-4 py-3 font-medium whitespace-nowrap text-gray-900">
                      {t("StudentTableGuruh")}
                    </th>
                    <th className="px-2 sm:px-4 py-3 font-medium whitespace-nowrap text-gray-900">
                      {t("StudentTableTelefon")}
                    </th>
                    <th className="px-2 sm:px-4 py-3 font-medium whitespace-nowrap text-gray-900">
                      {t("StudentTableAddedBy")}
                    </th>
                    <th className="px-2 sm:px-4 py-3 font-medium">
                      {t("StudentTableCoins")}
                    </th>
                    <th className="px-2 sm:px-4 py-3 font-medium text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="h-6 w-6 sm:h-7 sm:w-7"
                        title="Yangilash"
                      >
                        <RefreshCw
                          className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${isFetching ? "animate-spin" : ""}`}
                        />
                      </Button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {students.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-12 text-center text-sm text-muted-foreground"
                      >
                        {t("StudentTableNoStudentsFound")}
                      </td>
                    </tr>
                  ) : (
                    students?.map((student, index) => (
                      <tr
                        key={student?.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="pl-3 sm:pl-4 pr-1 py-2 sm:py-4 font-medium text-gray-600 text-xs sm:text-sm">
                          {(currentPage - 1) * pageSize + index + 1}
                        </td>
                        <td className="pl-1 pr-2 sm:px-4 py-2 sm:py-4 w-[250px] min-w-[200px]">
                          <NavLink to={`/students/${student?.id}`}>
                            <div className="flex items-center gap-2 sm:gap-3">
                              <Avatar className="w-7 h-7 sm:w-10 sm:h-10">
                                <AvatarImage
                                  src={
                                    student.photo
                                      ? `${BASE_URL_FILE}/${student?.photo}`
                                      : ""
                                  }
                                  alt={student.fullname}
                                  className="object-cover"
                                />
                                <AvatarFallback className="text-[10px] sm:text-sm">
                                  {student?.fullname?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="text-xs sm:text-sm text-gray-900 font-medium truncate max-w-[80px] sm:max-w-none">
                                  {student.fullname}
                                </span>
                                {student?.email && (
                                  <span className="text-[10px] text-gray-400 hidden sm:block truncate max-w-[150px]">
                                    {student.email}
                                  </span>
                                )}
                              </div>
                            </div>
                          </NavLink>
                        </td>
                        <td className="px-2 sm:px-4 py-2 sm:py-4">
                          <div className="flex gap-1 flex-wrap">
                            {student?.groups?.length > 0 ? (
                              student?.groups?.map((group, idx) => (
                                <Link to={`/groups/${group.id}`} key={idx}>
                                  <Badge
                                    key={idx}
                                    variant="outline"
                                    className={`cursor-pointer hover:text-blue-500 transition-colors text-[10px] sm:text-xs font-normal ${
                                      group?.status === "FREEZ"
                                        ? "bg-yellow-100 text-yellow-700 border-yellow-300"
                                        : "bg-white text-gray-700 border-gray-200"
                                    } px-1.5 py-0`}
                                  >
                                    {group.name || "-"}
                                  </Badge>
                                </Link>
                              ))
                            ) : (
                              <span className="text-[10px] sm:text-xs text-gray-400">
                                —
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-2 sm:px-4 py-2 sm:py-4 whitespace-nowrap">
                          <span className="text-xs sm:text-sm text-gray-700">
                            +{student?.phone}
                          </span>
                        </td>
                        <td className="px-2 sm:px-4 py-2 sm:py-4 w-[20%] max-w-0">
                          <div
                            className="text-sm text-gray-900 font-medium truncate"
                            title={student?.user?.name || ""}
                          >
                            {student?.user?.name || "-"}
                          </div>
                          <div className="text-[10px] sm:text-xs text-gray-500 mt-0.5 truncate">
                            {formatDate(student?.createdAt)}{" "}
                            {formatTime(student?.createdAt)}
                          </div>
                        </td>
                        <td className="px-2 sm:px-4 py-2 sm:py-4">
                          <div className="flex items-center gap-1.5 sm:gap-3">
                            <div className="flex items-center gap-1 min-w-[36px] sm:min-w-[52px]">
                              <img
                                className="w-4 sm:w-[20px]"
                                src={eduCoin}
                                alt=""
                              />
                              <span className="text-xs sm:text-sm font-semibold text-gray-900">
                                {student?.coinSum}
                              </span>
                            </div>
                            <div className="flex items-center gap-0.5 sm:gap-1 bg-[#F9FAFB] p-1 sm:p-[4px] rounded-lg">
                              <MinusCoin
                                id={student?.id}
                                type="student"
                                onSuccess={refetch}
                              />
                              <PlusCoin
                                id={student?.id}
                                type="student"
                                onSuccess={refetch}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-2 sm:px-4 py-2 sm:py-4 whitespace-nowrap">
                          <div className="flex justify-end pr-2">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">
                                    Menyuni ochish
                                  </span>
                                  <MoreHorizontal className="h-4 w-4 text-gray-500" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-36">
                                <DropdownMenuItem asChild>
                                  <Link
                                    to={`/students/${student?.id}`}
                                    className="cursor-pointer flex items-center w-full"
                                  >
                                    <Eye className="mr-2 h-4 w-4" />
                                    Ko'rish
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleUpdateClick(student)}
                                  className="cursor-pointer"
                                >
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Tahrirlash
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteClick(student)}
                                  className="cursor-pointer text-red-600 focus:text-red-600"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  O'chirish
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 border-t border-gray-200 bg-white gap-2">
              <div className="flex items-center gap-2">
                <Select
                  value={pageSize.toString()}
                  onValueChange={(value) =>
                    handlePageSizeChange(parseInt(value))
                  }
                >
                  <SelectTrigger className="h-8 sm:h-9 w-16 sm:w-20 border-gray-200 text-xs sm:text-sm">
                    <SelectValue placeholder="10" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center w-full justify-between pl-2 gap-1 sm:gap-2">
                <Button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  variant="outline"
                  size="sm"
                  className="rounded-lg px-2 sm:px-3 py-1.5 h-8 sm:h-9 text-xs sm:text-sm border-gray-200"
                >
                  <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Button>

                <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto">
                  {pageNumbers.map((pageNum, index) => (
                    <Button
                      key={`${pageNum}-${index}`}
                      onClick={() => {
                        if (typeof pageNum === "number") {
                          handlePageChange(pageNum);
                        }
                      }}
                      size="sm"
                      variant={currentPage === pageNum ? "secondary" : "ghost"}
                      className={`h-8 sm:h-9 px-2 sm:px-3 rounded-md text-xs sm:text-sm min-w-[28px] sm:min-w-[36px] ${
                        currentPage === pageNum
                          ? "bg-purple-100 text-purple-700 hover:bg-purple-200"
                          : pageNum === "..."
                            ? "text-gray-400 hover:bg-transparent cursor-default"
                            : "text-gray-700 hover:bg-gray-100"
                      }`}
                      disabled={pageNum === "..."}
                    >
                      {pageNum}
                    </Button>
                  ))}
                </div>

                <Button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  variant="outline"
                  size="sm"
                  className="rounded-lg px-2 sm:px-3 py-1.5 h-8 sm:h-9 text-xs sm:text-sm border-gray-200"
                >
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      <StudentUpdate
        studentId={selectedStudent?.id}
        student={selectedStudent}
        open={openUpdateStudent}
        setOpen={setOpenUpdateStudent}
        onSuccess={refetch}
      />
      <StudentArchiveModal
        studentId={deleteStudentData?.id}
        studentName={deleteStudentData?.fullname}
        open={openDeleteStudent}
        setOpen={setOpenDeleteStudent}
        onSuccess={refetch}
      />
    </>
  );
}
