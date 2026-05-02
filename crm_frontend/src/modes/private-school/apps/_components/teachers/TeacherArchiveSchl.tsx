
import { Badge } from "@/components/ui/badge";
import { Eye, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BASE_URL_FILE } from "@/lib/constants";
import EmptyData from "@/components/ui/EmptyData";
import { formatDate } from "@/lib/helpers/ui";
import { eduCoin } from "@/assets";
import { useAuth } from "@/contexts/AuthContext";

import {
  useGetArchivedTeachersSchoolQuery,
  useUnArchiveTeacherMutation,
} from "@/features/teacher/teacherApi";

import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { IoReturnUpBack } from "react-icons/io5";
import TeacherDelete from "@/components/_teachers/TeacherDelete";

// Skeleton loader - arxiv table uchun
function ArchiveTableSkeleton() {
  return (
    <div className="w-full mt-[10px]">
      <div className="border rounded-lg overflow-hidden bg-white">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs text-gray-600">
              <th className="p-4 font-medium">№</th>
              <th className="p-4 font-medium">Nomi</th>
              <th className="p-4 font-medium">Fanlar</th>
              <th className="p-4 font-medium">Telefon</th>
              <th className="p-4 font-medium">Tug'ilgan sanasi</th>
              <th className="p-4 font-medium">Coin</th>
              <th className="p-4 font-medium">Yaratilgan sana</th>
              <th className="p-4 font-medium text-right">Amallar</th>
              <th className="p-4 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {[1, 2, 3, 4].map((i) => (
              <tr key={i} className="animate-pulse">
                <td className="p-4"><div className="h-4 w-4 bg-gray-200 rounded" /></td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full" />
                    <div className="h-4 w-28 bg-gray-200 rounded" />
                  </div>
                </td>
                <td className="p-4"><div className="h-4 w-20 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-24 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-20 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-12 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-20 bg-gray-200 rounded" /></td>
                <td className="p-4"><div className="h-4 w-16 bg-gray-200 rounded ml-auto" /></td>
                <td className="p-4"><div className="h-4 w-6 bg-gray-200 rounded" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function TeacherArchiveSchl() {
  const { branchId } = useAuth();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const limit = 10;

  const { data, isLoading, refetch } = useGetArchivedTeachersSchoolQuery(
    { branchId: branchId as number, page, limit },
    { skip: !branchId }
  );

  const teachers = data?.data || [];

  // Use meta for total pagination if available, otherwise just use mock layout length
  const totalPages = data?.meta?.totalPages || 1;

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setSearchParams({ page: newPage.toString() });
    }
  };

  const [openDeleteTeacher, setOpenDeleteTeacher] = useState(false);
  const [deleteTeacherData, setDeleteTeacherData] = useState<{
    id: number | null;
    fullname: string | null;
  }>({ id: null, fullname: null });

  const [unArchiveTeacher] = useUnArchiveTeacherMutation();
  const [restoringId, setRestoringId] = useState<number | null>(null);

  const handleDeleteClick = (teacher: any) => {
    setDeleteTeacherData({
      id: Number(teacher.id),
      fullname: teacher.fullname,
    });
    setOpenDeleteTeacher(true);
  };

  const handleRestore = async (id: number) => {
    setRestoringId(id);
    try {
      await unArchiveTeacher(id).unwrap();
      refetch();
    } finally {
      setRestoringId(null);
    }
  };

  // Skeleton loader - layout jump yo'q
  if (isLoading) return <ArchiveTableSkeleton />;

  if (teachers.length === 0) return <EmptyData onRetry={refetch} />;

  return (
    <>
      <div className="w-full mt-[10px]">
        <div className="border rounded-lg overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b">
                <tr className="text-xs text-gray-600">
                  <th className="p-4 font-medium">
                    №
                  </th>
                  <th className="p-4 font-medium">Nomi</th>
                  <th className="p-4 font-medium">Fanlar</th>
                  <th className="p-4 font-medium">Telefon</th>
                  <th className="p-4 font-medium">Tug'ilgan sanasi</th>
                  <th className="p-4 font-medium">Coin</th>
                  <th className="p-4 font-medium">Yaratilgan sana</th>
                  <th className="p-4 font-medium text-right">Amallar</th>
                  <th className="p-4 w-10"></th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {teachers.map((t: any, index: number) => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-sm font-medium text-gray-900">
                      {(page - 1) * limit + index + 1}
                    </td>

                    {/* Fullname */}
                    <td className="p-4 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage
                            src={t.photo ? `${BASE_URL_FILE}${t.photo}` : ""}
                            alt={t.fullname}
                            className="object-cover"
                          />
                          <AvatarFallback>
                            {t.fullname?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-gray-900 font-medium">
                          {t.fullname}
                        </span>
                      </div>
                    </td>

                    {/* Subjects */}
                    <td className="p-4">
                      <div className="flex gap-1.5 flex-wrap">
                        {t.subject?.length > 0 ? (
                          t.subject.map((s: any) => (
                            <Badge
                              key={s.id}
                              variant="outline"
                              className="text-xs font-normal text-gray-700 bg-white border-gray-200 px-2 py-0.5"
                            >
                              {s.name}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400">
                            Fanlar yo‘q
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">+{t.phone}</span>
                    </td>

                    {/* Birthday */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">
                        {formatDate(t.birthday)}
                      </span>
                    </td>

                    {/* Coin */}
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 min-w-[60px]">
                        <img className="w-[20px]" src={eduCoin} alt="" />
                        <span className="text-sm font-semibold text-gray-900">
                          {t.coinSum || 0}
                        </span>
                      </div>
                    </td>

                    {/* CreatedAt */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">
                        {formatDate(t.createdAt)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-4">
                      <div className="flex justify-end gap-2 text-gray-500">
                        {/* <Link
                          to={"/teachers/" + t.id}
                          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          <Eye size={18} />
                        </Link> */}

                        {/* <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                          <Download size={18} />
                        </button> */}

                        <button
                          onClick={() => handleDeleteClick(t)}
                          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          <Trash2 size={18} className="text-red-600" />
                        </button>
                      </div>
                    </td>

                    {/* RESTORE BUTTON */}
                    <td className="p-4 text-gray-500">
                      <div className="flex justify-end gap-2 text-gray-500">
                        <button
                          disabled={restoringId === t.id}
                          onClick={() => handleRestore(t.id)}
                          className={`p-1.5 hover:bg-gray-100 rounded-md transition-colors ${restoringId === t.id
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                            }`}
                        >
                          {restoringId === t.id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-t border-gray-400"></div>
                          ) : (
                            <IoReturnUpBack size={18} />
                          )}
                        </button>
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
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
              className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => (
                <Button
                  key={i}
                  size="sm"
                  onClick={() => handlePageChange(i + 1)}
                  variant={page === i + 1 ? "secondary" : "ghost"}
                  className={`h-9 w-9 rounded-md text-sm ${page === i + 1
                    ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                    : "text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  {i + 1}
                </Button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages}
              className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
      <TeacherDelete
        teacherId={deleteTeacherData.id}
        teacherName={deleteTeacherData.fullname}
        open={openDeleteTeacher}
        setOpen={setOpenDeleteTeacher}
        type="archive"
      />
    </>
  );
}
