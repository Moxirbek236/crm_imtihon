import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Trash2, Pencil, RefreshCcw, ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { eduCoin } from "@/assets";
import { Link, NavLink, useSearchParams } from "react-router-dom";
import { useGetSchoolTeachersAllQuery } from "@/features/teacher/teacherApi";
import { BASE_URL_FILE } from "@/lib/constants";
import TeacherDelete from "@/components/_teachers/TeacherDelete";
import EmptyData from "@/components/ui/EmptyData";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatDate } from "@/lib/helpers/ui";
import { useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import TeacherUpdateSchl from "./TeacherUpdateSchl";
import MinusCoin from "@/components/coin_modals/MinusCoin";
import PlusCoin from "@/components/coin_modals/PlusCoin";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Teacher = {
  id: number;
  fullname: string;
  phone: string;
  photo: string | null;
  email?: string;
  birthday: string;
  createdAt: string;
  subject: { id: number; name: string }[];
  subjects?: { id: number; name: string }[];
  class: string;
  groups?: any[];
  coinSum: number;
};

function TeacherTableSkeleton() {
  return (
    <div className="w-full mt-[10px]">
      <div className="border rounded-lg overflow-hidden bg-white">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs text-gray-600">
              <th className="p-4 font-medium">№</th>
              <th className="p-4 font-medium">Nomi</th>
              <th className="p-4 font-medium">Sinf</th>
              <th className="p-4 font-medium">Fanlar</th>
              <th className="p-4 font-medium">Telefon</th>
              <th className="p-4 font-medium">Tug'ilgan sana</th>
              <th className="p-4 font-medium">Coin</th>
              <th className="p-4 font-medium text-right">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i} className="animate-pulse">
                <td className="p-4"><div className="h-4 w-4 bg-gray-200 rounded" /></td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gray-200 rounded-full" />
                    <div className="h-4 w-28 bg-gray-200 rounded" />
                  </div>
                </td>
                <td className="p-4"><div className="h-4 w-12 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-20 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-24 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-20 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-12 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-8 bg-gray-200 rounded ml-auto" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function TeacherTableSchl({
  filters,
}: {
  filters?: { search?: string };
}) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");

  const { data, isLoading, refetch, error } = useGetSchoolTeachersAllQuery(
    { branchId, page, limit, search: filters?.search },
    { skip: !branchId },
  );

  const [openTeacherUpdate, setOpenTeacherUpdate] = useState(false);
  const [openDeleteTeacher, setOpenDeleteTeacher] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [deleteTeacherData, setDeleteTeacherData] = useState<{
    id: number | null;
    fullname: string | null;
  }>({ id: null, fullname: null });

  const teachers = (data?.data as unknown as Teacher[]) || [];

  let totalPages = page;
  if (teachers.length >= limit) {
    totalPages = page + 1;
  } else {
    totalPages = page;
  }
  totalPages = Math.max(totalPages, page);

  const handleDeleteClick = (teacher: Teacher) => {
    setDeleteTeacherData({ id: Number(teacher.id), fullname: teacher.fullname });
    setOpenDeleteTeacher(true);
  };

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

  if (isLoading) return <TeacherTableSkeleton />;

  if (error || teachers.length === 0) {
    return <EmptyData onRetry={refetch} />;
  }

  return (
    <>
      <div className="w-full mt-2 sm:mt-[10px]">
        <div className="border rounded-lg overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[480px]">
              <thead className="bg-gray-50 border-b">
                <tr className="text-[10px] sm:text-xs text-gray-600">
                  <th className="px-2 sm:px-4 py-3 font-medium w-8">№</th>
                  <th className="px-2 sm:px-4 py-3 font-medium">Nomi</th>
                  <th className="px-2 sm:px-4 py-3 font-medium hidden md:table-cell">Sinf</th>
                  <th className="px-2 sm:px-4 py-3 font-medium hidden lg:table-cell">Fanlar</th>
                  <th className="px-2 sm:px-4 py-3 font-medium">Telefon</th>
                  <th className="px-2 sm:px-4 py-3 font-medium hidden xl:table-cell">Tug'ilgan sana</th>
                  <th className="px-2 sm:px-4 py-3 font-medium hidden lg:table-cell">Yaratilgan sana</th>
                  <th className="px-2 sm:px-4 py-3 font-medium">Coin</th>
                  <th className="px-2 sm:px-3 py-3 font-medium text-right">
                    <RefreshCcw
                      size={14}
                      className="cursor-pointer text-gray-500 hover:text-black transition-all ml-auto"
                      onClick={() => refetch()}
                    />
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {teachers.map((t, index) => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    {/* № */}
                    <td className="px-2 sm:px-4 py-2 sm:py-3 w-8">
                      <span className="text-xs text-gray-500">
                        {(page - 1) * limit + index + 1}
                      </span>
                    </td>

                    {/* Nomi + email subtitle */}
                    <td className="px-2 sm:px-4 py-2 sm:py-3">
                      <NavLink to={`/teachers/${t.id}`}>
                        <div className="flex items-center gap-2">
                          <Avatar className="w-7 h-7 sm:w-9 sm:h-9 flex-shrink-0">
                            <AvatarImage
                              src={t.photo ? `${BASE_URL_FILE}${t.photo}` : ""}
                              alt={t.fullname}
                              className="object-cover"
                            />
                            <AvatarFallback className="text-[10px] sm:text-xs">
                              {t.fullname?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="text-xs sm:text-sm text-gray-900 font-medium leading-tight truncate max-w-[100px] sm:max-w-[150px]">
                              {t.fullname}
                            </span>
                            {t.email && (
                              <span className="text-[10px] text-gray-400 hidden sm:block truncate max-w-[150px]">
                                {t.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </NavLink>
                    </td>

                    {/* Sinf */}
                    <td className="px-2 sm:px-4 py-2 sm:py-3 hidden md:table-cell">
                      <div className="flex gap-1">
                        {t.groups && t.groups.length > 0 ? (
                          t.groups.slice(0, 2).map((g: any, idx: number) => (
                            <Badge key={idx} variant="outline" className="text-[10px] font-normal text-gray-700 px-1.5 py-0">
                              {g.name || g.className || "Sinf"}
                            </Badge>
                          ))
                        ) : t.class ? (
                          <span className="text-xs text-gray-700">{t.class}</span>
                        ) : (
                          <span className="text-[10px] text-gray-400">—</span>
                        )}
                      </div>
                    </td>

                    {/* Fanlar */}
                    <td className="px-2 sm:px-4 py-2 sm:py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1 flex-nowrap">
                        {(() => {
                          const subs = (t.subject && t.subject.length > 0)
                            ? t.subject
                            : (t.subjects && t.subjects.length > 0)
                              ? t.subjects
                              : [];
                          if (subs.length === 0) return <span className="text-xs text-gray-400">—</span>;
                          const visible = subs.slice(0, 2);
                          const rest = subs.slice(2);
                          return (
                            <>
                              {visible.map((s: any) => (
                                <Badge key={s.id} variant="outline" className="text-[10px] font-normal text-gray-700 bg-white border-gray-200 px-1.5 py-0 whitespace-nowrap">
                                  {s.name}
                                </Badge>
                              ))}
                              {rest.length > 0 && (
                                <span title={rest.map((s: any) => s.name).join(", ")} className="text-[10px] text-gray-500 bg-gray-100 rounded-full px-1.5 py-0.5 cursor-default">
                                  +{rest.length}
                                </span>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </td>

                    {/* Telefon */}
                    <td className="px-2 sm:px-4 py-2 sm:py-3">
                      <span className="text-xs sm:text-sm text-gray-700 whitespace-nowrap">+{t.phone}</span>
                    </td>

                    {/* Tug'ilgan sana */}
                    <td className="px-2 sm:px-4 py-2 sm:py-3 hidden xl:table-cell">
                      <span className="text-xs text-gray-600 whitespace-nowrap">{formatDate(t.birthday)}</span>
                    </td>

                    {/* Yaratilgan sana */}
                    <td className="px-2 sm:px-4 py-2 sm:py-3 hidden lg:table-cell">
                      <span className="text-xs text-gray-600 whitespace-nowrap">{formatDate(t.createdAt)}</span>
                    </td>

                    {/* Coin */}
                    <td className="px-2 sm:px-4 py-2 sm:py-3">
                      <div className="flex items-center gap-1.5 sm:gap-3">
                        <div className="flex items-center gap-1 min-w-[40px] sm:min-w-[60px]">
                          <img className="w-4 sm:w-[20px]" src={eduCoin} alt="" />
                          <span className="text-xs sm:text-sm font-semibold text-gray-900">{t.coinSum}</span>
                        </div>
                        <div className="flex items-center gap-0.5 sm:gap-1 bg-gray-50 p-1 sm:p-[4px] rounded-lg">
                          <MinusCoin id={t.id} type="teacher" onSuccess={refetch} />
                          <PlusCoin id={t.id} type="teacher" onSuccess={refetch} />
                        </div>
                      </div>
                    </td>

                    {/* Actions — 3 nuqta dropdown */}
                    <td className="px-2 sm:px-3 py-2 sm:py-3">
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500">
                              <MoreHorizontal size={16} />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem asChild>
                              <Link to={`/teachers/${t.id}`} className="flex items-center gap-2 cursor-pointer">
                                <Eye size={14} className="text-gray-500" />
                                <span className="text-xs">Ko'rish</span>
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => { setSelectedTeacher(t); setOpenTeacherUpdate(true); }}
                              className="flex items-center gap-2 cursor-pointer"
                            >
                              <Pencil size={14} className="text-gray-500" />
                              <span className="text-xs">Tahrirlash</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteClick(t)}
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
          <div className="flex items-center justify-between px-3 sm:px-6 py-3 border-t border-gray-200 bg-white gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg px-2 sm:px-4 h-8 text-xs border-gray-200"
              disabled={page === 1}
              onClick={() => handlePageChange(page - 1)}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline ml-1">Oldingi</span>
            </Button>

            <div className="flex items-center gap-0.5 overflow-x-auto">
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <Button
                    key={pageNum}
                    size="sm"
                    variant={page === pageNum ? "secondary" : "ghost"}
                    className={`h-8 w-8 rounded-md text-xs ${page === pageNum ? "bg-gray-100 text-gray-900 hover:bg-gray-200" : "text-gray-700 hover:bg-gray-100"}`}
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
              className="rounded-lg px-2 sm:px-4 h-8 text-xs border-gray-200"
              disabled={page === totalPages}
              onClick={() => handlePageChange(page + 1)}
            >
              <span className="hidden sm:inline mr-1">Keyingi</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>

            <select
              value={limit}
              onChange={(e) => handleLimitChange(Number(e.target.value))}
              className="ml-1 border rounded px-1.5 py-1 text-xs w-14"
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <TeacherUpdateSchl
        teacherId={selectedTeacher?.id}
        open={openTeacherUpdate}
        setOpen={setOpenTeacherUpdate}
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
