import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Eye,
  Download,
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
import MinusCoin from "../coin_modals/MinusCoin";
import { eduCoin } from "@/assets";
import TeacherUpdate from "./TeacherUpdate";
import { Link, NavLink, useSearchParams } from "react-router-dom";
import { useGetAllTeachersQuery } from "@/features/teacher/teacherApi";
import { BASE_URL_FILE } from "@/lib/constants";
import TeacherDelete from "./TeacherDelete";
import EmptyData from "../ui/EmptyData";
import PlusCoin from "../coin_modals/PlusCoin";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "react-i18next";

interface TeachersResponse {
  data: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface TeacherFilters {
  search?: string;
}

export default function TeachersTable({
  filters = {},
}: {
  filters?: TeacherFilters;
}) {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("limit") || "10");

  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const [openUpdateTeacher, setOpenUpdateTeacher] = useState<boolean>(false);

  const [deleteTeacherData, setDeleteTeacherData] = useState<{
    id: number | null;
    fullname: string | null;
  }>({ id: null, fullname: null });
  const [openDeleteTeacher, setOpenDeleteTeacher] = useState(false);

  const { data, error, refetch, isLoading, isFetching } =
    useGetAllTeachersQuery(
      {
        branchId,
        page: currentPage,
        limit: pageSize,
        search: filters?.search,
      },
      { skip: !branchId },
    );

  useEffect(() => {
    if (!branchId) return;
    refetch();
  }, [branchId, refetch]);

  const handleDeleteClick = (teacher: any) => {
    setDeleteTeacherData({
      id: Number(teacher.id),
      fullname: teacher.fullname,
    });
    setOpenDeleteTeacher(true);
  };

  const handleUpdateClick = (teacher: any) => {
    setSelectedTeacher(teacher);
    setOpenUpdateTeacher(true);
  };

  const handlePageChange = (page: number) => {
    setSearchParams((prev) => {
      prev.set("page", page.toString());
      return prev;
    });
  };

  const handlePageSizeChange = (size: number) => {
    setSearchParams((prev) => {
      prev.set("page", "1");
      prev.set("limit", size.toString());
      return prev;
    });
  };

  const generatePageNumbers = (currentPage: number, totalPages: number) => {
    const pages = [];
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

  const teachers = (data?.data || []).filter(
    (t: any) => t.status !== "DELETE" && t.status !== "INACTIVE",
  );
  const totalItems = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const pageNumbers = generatePageNumbers(currentPage, totalPages);

  return (
    <>
      <div className="w-full mt-2 sm:mt-[10px]">
        <div className="border rounded-lg overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b">
                <tr className="text-[10px] sm:text-xs text-gray-600">
                  <th className="pl-3 sm:pl-4 pr-1 py-3 font-medium whitespace-nowrap">
                    #
                  </th>
                  <th className="pl-1 pr-2 sm:pr-4 py-3 font-medium whitespace-nowrap text-gray-900">
                    {t("TeacherTableName")}
                  </th>
                  <th className="px-2 sm:px-4 py-3 font-medium whitespace-nowrap text-gray-900">
                    {t("TeacherTableGroup")}
                  </th>
                  <th className="px-2 sm:px-4 py-3 font-medium whitespace-nowrap text-gray-900">
                    {t("TeacherTablePhone")}
                  </th>
                  <th className="px-2 sm:px-4 py-3 font-medium whitespace-nowrap text-gray-900">
                    {t("TeacherTableAddedBy")}
                  </th>
                  <th className="px-2 sm:px-4 py-3 font-medium whitespace-nowrap text-gray-900 font-bold">
                    {t("TeacherTableCoins")}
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
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-12 text-center text-sm text-muted-foreground"
                    >
                      Yuklanmoqda...
                    </td>
                  </tr>
                ) : teachers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-12 text-center text-sm text-muted-foreground"
                    >
                      Hech qanday o'qituvchi topilmadi
                    </td>
                  </tr>
                ) : (
                  teachers.map((t, index) => (
                    <tr
                      key={t.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="pl-3 sm:pl-4 pr-1 py-2 sm:py-4 font-medium text-gray-600 text-xs sm:text-sm">
                        {(currentPage - 1) * pageSize + index + 1}
                      </td>

                      <td className="pl-1 pr-2 sm:px-4 py-2 sm:py-3 w-[25%] min-w-[150px]">
                        <NavLink to={`/teachers/${t.id}`}>
                          <div className="flex items-center gap-2 sm:gap-3">
                            <Avatar className="w-7 h-7 sm:w-10 sm:h-10 shrink-0">
                              <AvatarImage
                                src={
                                  t.photo ? `${BASE_URL_FILE}${t.photo}` : ""
                                }
                                alt={t.fullname}
                                className="object-cover"
                              />
                              <AvatarFallback className="text-[10px] sm:text-sm">
                                {t.fullname?.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1 grid">
                              <div
                                className="text-xs sm:text-sm text-gray-900 font-medium truncate"
                                title={t.fullname}
                              >
                                {t.fullname}
                              </div>
                              {t.email && (
                                <div className="text-[10px] text-gray-400 hidden sm:block truncate">
                                  {t.email}
                                </div>
                              )}
                            </div>
                          </div>
                        </NavLink>
                      </td>

                      <td className="px-2 sm:px-4 py-2 sm:py-3 min-w-[120px]">
                        <div className="flex gap-1 flex-wrap">
                          {t.groups?.length > 0 ? (
                            t.groups.map((g: any, idx: number) => (
                              <Link to={`/groups/${g.id}`} key={idx}>
                                <Badge
                                  variant="outline"
                                  className="cursor-pointer hover:text-blue-500 transition-colors text-[10px] sm:text-xs font-normal text-gray-700 bg-white border-gray-200 px-1.5 py-0"
                                >
                                  {g.name || "Group"}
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

                      <td className="px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap w-[15%]">
                        <span className="text-xs sm:text-sm text-gray-700">
                          +{t.phone}
                        </span>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 w-[15%] max-w-0">
                        <div
                          className="text-sm text-gray-700 truncate min-w-0"
                          title={t?.user?.name}
                        >
                          {t?.user?.name || "-"}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5 truncate min-w-0">
                          {formatDate(t.createdAt)} {formatTime(t.createdAt)}
                        </div>
                      </td>

                      <td className="px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 sm:gap-3">
                          <div className="flex items-center gap-1 min-w-[40px] sm:min-w-[60px]">
                            <img
                              className="w-4 sm:w-[20px]"
                              src={eduCoin}
                              alt=""
                            />
                            <span className="text-xs sm:text-sm font-semibold text-gray-900">
                              {t.coinSum}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5 sm:gap-1 bg-[#F9FAFB] p-1 sm:p-[4px] rounded-lg">
                            <MinusCoin
                              id={t.id}
                              type="teacher"
                              onSuccess={refetch}
                            />
                            <PlusCoin
                              id={t.id}
                              type="teacher"
                              onSuccess={refetch}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                        <div className="flex justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Menyuni ochish</span>
                                <MoreHorizontal className="h-4 w-4 text-gray-500" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-36">
                              <DropdownMenuItem asChild>
                                <Link
                                  to={"/teachers/" + t.id}
                                  className="cursor-pointer flex items-center w-full"
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  Ko'rish
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleUpdateClick(t)}
                                className="cursor-pointer"
                              >
                                <Pencil className="mr-2 h-4 w-4" />
                                Tahrirlash
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteClick(t)}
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
                onValueChange={(value) => handlePageSizeChange(parseInt(value))}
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
      </div>

      <TeacherUpdate
        key={selectedTeacher?.id || "new"}
        teacher={selectedTeacher}
        open={openUpdateTeacher}
        setOpen={setOpenUpdateTeacher}
        onSuccess={refetch}
      />

      <TeacherDelete
        teacherId={deleteTeacherData.id}
        teacherName={deleteTeacherData.fullname}
        open={openDeleteTeacher}
        setOpen={setOpenDeleteTeacher}
        type="active"
      />
    </>
  );
}
