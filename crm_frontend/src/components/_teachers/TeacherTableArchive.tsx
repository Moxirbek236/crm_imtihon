import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Download, Trash2 } from "lucide-react";
import TeacherUpdate from "./TeacherUpdate";
import { Link, NavLink } from "react-router-dom";
import {
  useGetArchivedTeachersQuery,
  useUpdateTeacherStatusMutation,
} from "@/features/teacher/teacherApi";
import { BASE_URL_FILE } from "@/lib/constants";
import TeacherDelete from "./TeacherDelete";
import EmptyData from "../ui/EmptyData";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useEffect, useState } from "react";
import { formatDate } from "@/lib/helpers/ui";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { IoReturnUpBack } from "react-icons/io5";
import { eduCoin } from "@/assets";

import { useSearchParams } from "react-router-dom";

export default function TeachersTableArchive() {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const limit = 10;

  const { data, error, refetch } = useGetArchivedTeachersQuery({
    branchId,
    limit,
    page,
  });

  const [openDeleteTeacher, setOpenDeleteTeacher] = useState(false);

  // Teacher delete state
  const [deleteTeacherData, setDeleteTeacherData] = useState<{
    id: number | null;
    fullname: string | null;
  }>({ id: null, fullname: null });

  const [updateTeacherStatus, { isLoading }] = useUpdateTeacherStatusMutation();

  const handleRestore = async (id: number) => {
    await updateTeacherStatus({ id, status: "ACTIVE" });
    refetch();
  };

  const handleDeleteClick = (teacher: any) => {
    setDeleteTeacherData({
      id: Number(teacher.id),
      fullname: teacher.fullname,
    });
    setOpenDeleteTeacher(true);
  };

  useEffect(() => {
    refetch();
  }, [branchId, page, refetch]);

  if (error)
    return <p className="text-gray-500 p-3">Failed to load teachers</p>;

  const teachers = (data?.data || []).filter(
    (t: any) => t.status !== "DELETE"
  );

  const totalPages = (data as any)?.meta?.totalPages || Math.ceil(((data as any)?.meta?.total || teachers.length) / limit) || 1;

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setSearchParams({ page: newPage.toString() });
    }
  };

  if (teachers.length === 0) {
    return <EmptyData />;
  }

  return (
    <>
      <div className="w-full mt-[10px]">
        <div className="border rounded-lg overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b">
                <tr className="text-xs text-gray-600">
                  <th className="p-4 font-medium text-center w-10">
                    #
                  </th>
                  <th className="p-4 font-medium">Nomi</th>
                  <th className="p-4 font-medium">Coin</th>
                  <th className="p-4 font-medium">Guruh</th>
                  <th className="p-4 font-medium">Telefon raqamlari</th>
                  <th className="p-4 font-medium">Yaratilgan sana</th>
                  <th className="p-4 font-medium text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {teachers.map((t, index) => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-sm font-medium text-center text-gray-500">
                      {(page - 1) * limit + index + 1}
                    </td>

                    <NavLink to={`/teachers/${t.id}`}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage
                              src={t.photo ? `${BASE_URL_FILE}/${t.photo}` : ""}
                              alt={t.name}
                            />
                            <AvatarFallback>
                              {t.name ? t.name.charAt(0).toUpperCase() : ""}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-gray-900 font-medium">
                            {t.name}
                          </span>
                        </div>
                      </td>
                    </NavLink>

                    <td className="p-4">
                      <div className="flex items-center gap-1.5 min-w-[60px]">
                        <img className="w-[20px]" src={eduCoin} alt="" />
                        <span className="text-sm font-semibold text-gray-900">
                          {t.coins}
                        </span>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-1.5 flex-wrap">
                        {t.groups?.length > 0 ? (
                          t.groups.map((g: any, idx: number) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="text-xs font-normal text-gray-700 bg-white border-gray-200 px-2 py-0.5"
                            >
                              {g.name || "Group"}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400">
                            No groups
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="text-sm text-gray-700">{t.phone}</span>
                    </td>

                    <td className="p-4">
                      <span className="text-sm text-gray-700">
                        {formatDate(t.createdAt)}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-end gap-2 text-gray-500">
                        <button
                          onClick={() => handleRestore(t.id)}
                          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          <IoReturnUpBack size={18} />
                        </button>
                        {/* <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                        <Download size={18} />
                      </button> */}
                        <button
                          onClick={() => handleDeleteClick(t)}
                          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          <Trash2 size={18} className="text-red-600" />
                        </button>
                        <TeacherUpdate teacher={t} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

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
