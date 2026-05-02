import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Eye, Pencil, UserPlus, Trash2, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import GroupsDelete from "./GroupsDelete";
import { Link, useSearchParams } from "react-router-dom";

import { BASE_URL_FILE } from "@/lib/constants";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import EmptyData from "../ui/EmptyData";
import GroupUpdate from "./GroupUpdate";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatDate } from "@/lib/helpers/ui";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import {
  useGetAllGroupsQuery,
  useUpdateGroupStatusMutation,
} from "@/features/group/groupApi";

// 🔹 Auth context'dagi ma'lumotlar
export default function GroupsTable() {
  const { role, branchId: userBranchId } = useAuth();
  const selectedBranchId = useSelector(
    (state: RootState) => state.branch.branchId,
  );
  const activeBranchId = role === "TEACHER" ? userBranchId : selectedBranchId;

  // Pagination - Get values from URL parameters
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");

  // Read filter params from URL
  const searchStr = searchParams.get("search") || undefined;
  const statusParam = searchParams.get("status") as any || "ACTIVE";
  const daysStr = searchParams.get("days");
  const days = daysStr ? daysStr.split(",").map(Number).filter(n => !isNaN(n)) : undefined;
  const startDate = searchParams.get("startDate") || undefined;
  const endDate = searchParams.get("endDate") || undefined;
  const teacherId = searchParams.get("teacherId") ? Number(searchParams.get("teacherId")) : undefined;
  const teacherName = searchParams.get("teacherName") || undefined;
  const courseId = searchParams.get("courseId") ? Number(searchParams.get("courseId")) : undefined;
  const courseName = searchParams.get("courseName") || undefined;
  const todayStr = searchParams.get("today");
  const today = todayStr === "true" ? true : todayStr === "false" ? false : undefined;
  const lessonType = searchParams.get("lessonType") as any || undefined;
  const sortBy = searchParams.get("sortBy") as any || undefined;
  const order = searchParams.get("order") as any || undefined;

  // 🔹 Use pagination parameters in the query
  const {
    data: activeGroupData,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetAllGroupsQuery(
    {
      branchId: activeBranchId,
      status: statusParam,
      page,
      limit,
      search: searchStr,
      days,
      startDate,
      endDate,
      teacherId,
      teacherName,
      courseId,
      courseName,
      today,
      lessonType,
      sortBy,
      order,
    },
    {
      skip: !activeBranchId,
      refetchOnMountOrArgChange: true,
    },
  );

  const [updateGroupStatus, { isLoading: isUpdating }] =
    useUpdateGroupStatusMutation();

  const [EditOpen, setEditOpen] = useState(false);
  const [group, setGroup] = useState<any | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<{
    id: number;
    name: string;
  } | null>(null);

  // 🔹 Qaysi guruh yangilanayotganini saqlash uchun id
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // 🔹 Update URL parameters when pagination changes
  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      prev.set("page", newPage.toString());
      return prev;
    });
  };

  const handleLimitChange = (newLimit: number) => {
    setSearchParams((prev) => {
      prev.set("page", "1"); // Reset to first page when changing limit
      prev.set("limit", newLimit.toString());
      return prev;
    });
  };

  // 🔹 Guruh statusini yangilash (FREEZ ↔ ACTIVE)
  const handleUpdateStatus = async (groupId: number, currentStatus: string) => {
    const newStatus = currentStatus === "FREEZ" ? "ACTIVE" : "FREEZ";
    setUpdatingId(groupId);
    try {
      await updateGroupStatus({ id: groupId, status: newStatus }).unwrap();
      toast.success("Guruh statusi yangilandi!");
    } catch (error) {
      toast.error("Statusni yangilashda xatolik yuz berdi");
    } finally {
      setUpdatingId(null);
    }
  };

  const getDaysOfWeek = (days: number[]): string => {
    const dayNames = ["Yak", "Du", "Se", "Chor", "Pay", "Ju", "Shan"];
    return days.map((day) => dayNames[day] || `Kun ${day}`).join(", ");
  };

  const formatTime = (timeString: string): string => {
    try {
      const time = timeString.split("T")[1].substring(0, 5);
      return time;
    } catch {
      return "Vaqt ko'rsatilmagan";
    }
  };

  const handleEdit = (group: any) => {
    setEditOpen(true);
    setGroup(group);
  };

  if (isLoading && !activeGroupData) {
    return (
      <div className="w-full mt-4">
        <div className="border rounded-lg overflow-hidden bg-white shadow-sm p-8 text-center">
          <div className="text-gray-600">Guruhlar yuklanmoqda...</div>
        </div>
      </div>
    );
  }

  if (error) return <EmptyData onRetry={refetch} />;

  const groups = activeGroupData?.data || [];
  const pagination = activeGroupData?.pagination || { total: 0 };

  // Calculate total pages based on total items and items per page
  const totalPages = activeGroupData?.pagination?.totalPages || Math.ceil(pagination.total / limit);

  return (
    <div className="w-full mt-4">
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr className="text-[10px] sm:text-xs text-gray-600">
                <th className="px-1 sm:px-2 py-3 font-medium">Status</th>
                <th className="px-1.5 sm:px-3 py-3 font-medium">Guruh</th>
                <th className="px-1.5 sm:px-3 py-3 font-medium">Kurs</th>
                <th className="px-2 sm:px-3 py-3 font-medium hidden lg:table-cell">Davomiyligi</th>
                <th className="px-2 sm:px-3 py-3 font-medium">Dars vaqti</th>
                <th className="px-2 sm:px-3 py-3 font-medium hidden 2xl:table-cell whitespace-nowrap">Kim qo'shgan</th>
                <th className="px-1 sm:px-2 py-3 font-medium hidden 2xl:table-cell">Xona</th>
                <th className="px-2 sm:px-3 py-3 font-medium">O'qituvchi</th>
                <th className="px-1 sm:px-2 py-3 font-medium text-center">Talabalar</th>
                <th className="px-2 sm:px-4 py-3 font-medium">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="h-6 w-6 sm:h-7 sm:w-7"
                    title="Yangilash">
                    <RefreshCw
                      className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${isFetching ? "animate-spin" : ""
                        }`}
                    />
                  </Button>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {groups.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-gray-500">
                    Hech qanday guruh topilmadi
                  </td>
                </tr>
              ) : (
                groups.map((group) => {
                  const isFreezed = group?.status === "FREEZ";

                  return (
                    <tr
                      key={group?.id}
                      className="hover:bg-gray-50 transition-colors group">
                      <td className="px-1 sm:px-2 py-1.5 sm:py-2">
                        <div className="flex items-center gap-1.5">
                          <Switch
                            checked={!isFreezed}
                            onCheckedChange={() => handleUpdateStatus(group?.id, group?.status)}
                            disabled={updatingId === group?.id}
                            className="scale-75 sm:scale-100"
                          />
                          <Badge
                            variant={isFreezed ? "secondary" : "default"}
                            className={`text-[10px] sm:text-xs hidden sm:inline-flex px-2 py-0.5 rounded-full ${isFreezed
                              ? "bg-gray-100 text-gray-400"
                              : "bg-green-100 text-green-700"
                              }`}>
                            {isFreezed ? "FREEZ" : "ACTIVE"}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-1.5 sm:px-3 py-1.5 sm:py-2 max-w-[150px] sm:max-w-[200px]">
                        <Link
                          to={`/groups/${group?.id}`}
                          className="text-xs sm:text-sm font-medium text-gray-900 hover:text-blue-600 transition-colors block truncate">
                          {group?.name}
                        </Link>
                      </td>
                      <td className="px-1.5 sm:px-3 py-1.5 sm:py-2">
                        <Badge
                          variant="outline"
                          className="text-[10px] sm:text-xs font-normal text-purple-600 border-purple-200 bg-purple-50 rounded-full px-2 whitespace-nowrap">
                          {group?.course?.name || "Noma'lum"}
                        </Badge>
                      </td>
                      <td className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 hidden lg:table-cell whitespace-nowrap">
                        <p>{group?.course?.durationMinut || 0} min</p>
                        <p className="text-[10px] text-gray-500">
                          {formatDate(group?.startDate)} - {formatDate(group?.endDate)}
                        </p>
                      </td>
                      <td className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 whitespace-nowrap">
                        <p>{formatTime(group?.startTime)}</p>
                        <p className="text-[10px] text-gray-500">
                          {getDaysOfWeek(group?.days)}
                        </p>
                      </td>
                      <td className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 hidden 2xl:table-cell">
                        <p className="whitespace-nowrap">{group?.user?.name || "-"}</p>
                        <div className="text-[10px] text-gray-500 whitespace-nowrap">
                          {formatDate(group?.createdAt)}
                        </div>
                      </td>
                      <td className="px-1 sm:px-2 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 hidden 2xl:table-cell truncate">
                        {group?.room?.name || "Noma'lum"}
                      </td>
                      <td className="px-2 sm:px-3 py-1.5 sm:py-2">
                        <div className="flex flex-wrap items-center gap-1">
                          {group?.teachers?.length ? (
                            group?.teachers.slice(0, 2).map((teacher: any) => (
                              <div
                                key={teacher.id}
                                className="flex items-center gap-1 border border-gray-100 bg-gray-50/50 px-1.5 py-0.5 rounded-md shadow-sm">
                                <Avatar className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                                  <AvatarImage
                                    src={teacher.photo ? `${BASE_URL_FILE}/${teacher.photo}` : ""}
                                  />
                                  <AvatarFallback className="text-[8px] bg-purple-100 text-purple-600 font-bold">
                                    {teacher.fullname?.charAt(0).toUpperCase() || "?"}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-[10px] sm:text-[11px] font-medium text-gray-700">
                                  {teacher.fullname?.split(" ")[0] || "Noma'lum"}
                                </span>
                              </div>
                            ))
                          ) : (
                            <span className="text-[10px] sm:text-xs text-gray-500">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-1 sm:px-2 py-1.5 sm:py-2 text-xs sm:text-[13px] text-gray-700 text-center font-medium">
                        {group?.student_count || 0}
                      </td>
                      <td className="px-2 sm:px-4 py-1.5 sm:py-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                              <MoreHorizontal size={18} />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem asChild>
                              <Link
                                to={`/groups/${group?.id}`}
                                className="flex items-center gap-2">
                                <Eye size={16} /> Ko'rish
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleEdit(group)}
                              className="flex items-center gap-2 cursor-pointer">
                              <Pencil size={16} /> Tahrirlash
                            </DropdownMenuItem>
                            <div className="w-full h-px bg-gray-200 my-1" />
                            <DropdownMenuItem
                              onSelect={() => {
                                setSelectedGroup({
                                  id: group?.id,
                                  name: group?.name,
                                });
                                setDeleteOpen(true);
                              }}
                              className="flex items-center gap-2 text-red-600 cursor-pointer">
                              <Trash2 size={16} /> O'chirish{" "}
                              <span className="text-[#667085]">
                                (arxivlash)
                              </span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination - Only show if there are items */}
        {totalPages > 0 && (
          <div className="flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 border-t border-gray-200 bg-white gap-2">
            <div className="flex items-center gap-2">
              <select
                value={limit}
                onChange={(e) => handleLimitChange(Number(e.target.value))}
                className="border rounded px-1.5 sm:px-2 py-1 text-xs sm:text-sm">
                {[5, 10, 20, 50].map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center w-full justify-between pl-2 gap-1 sm:gap-4">
              <button
                className="flex items-center justify-center rounded-lg h-8 w-8 sm:h-9 sm:w-9 border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
                title="Oldingi">
                <ChevronLeft size={18} className="text-gray-600" />
              </button>

              <div className="flex items-center justify-center gap-1 sm:gap-2 overflow-x-auto">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    className={`h-8 min-w-[32px] sm:h-9 sm:min-w-[36px] px-2 rounded-md text-xs sm:text-sm font-medium border transition-all ${page === i + 1
                      ? "text-white bg-purple-500 border-purple-300 shadow-sm"
                      : "text-gray-700 hover:bg-gray-100 border-transparent hover:border-gray-200"
                      }`}
                    onClick={() => handlePageChange(i + 1)}
                    disabled={page === i + 1}>
                    {i + 1}
                  </button>
                ))}
              </div>

              <button
                className="flex items-center justify-center rounded-lg h-8 w-8 sm:h-9 sm:w-9 border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                disabled={page >= totalPages}
                onClick={() => handlePageChange(page + 1)}
                title="Keyingi">
                <ChevronRight size={18} className="text-gray-600" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 🔹 Modal componentlar */}
      <GroupUpdate
        groupId={group?.id}
        open={EditOpen}
        onClose={() => setEditOpen(false)}
      />
      <GroupsDelete
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        groupId={selectedGroup?.id}
        groupName={selectedGroup?.name}
        onSuccess={refetch}
      />
    </div>
  );
}
