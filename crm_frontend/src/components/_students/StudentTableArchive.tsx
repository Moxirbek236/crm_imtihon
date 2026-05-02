import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Eye, Download, Trash2 } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import StudentDelete from "./StudentDelete";
import StudentUpdate from "./StudentUpdate";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  useGetArchivedStudentsQuery,
  useUpdateStudentsStatusMutation,
  type StudentProps,
} from "@/features/student/studentApi";
import { BASE_URL_FILE } from "@/lib/constants";
import EmptyData from "../ui/EmptyData";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { formatDate } from "@/lib/helpers/ui";
import { IoReturnUpBack } from "react-icons/io5";
import { useUpdateTeacherStatusMutation } from "@/features/teacher/teacherApi";

import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function StudentTableArchive() {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const limit = 10;

  const {
    data,
    error,
    isLoading: archivedsLoading,
    refetch,
  } = useGetArchivedStudentsQuery({ branchId, page, limit });
  const { t } = useTranslation();

  const [updateStudentStatus, { isLoading }] =
    useUpdateStudentsStatusMutation();

  const [deleteStudentData, setDeleteStudentData] = useState<{
    id: number | null;
    fullname: string | null;
  } | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const handleRestore = async (id: number) => {
    await updateStudentStatus(id);
    refetch();
  };

  const handleDeleteClick = (student: StudentProps) => {
    setDeleteStudentData({
      id: Number(student.id),
      fullname: student.name || student.fullname,
    });
    setDeleteModalOpen(true);
  };

  if (error) {
    return <EmptyData />;
  }

  if (data?.data?.length === 0) {
    return <EmptyData />;
  }

  const students: StudentProps[] = data?.data || [];

  // Adjusted to use `meta` from the new API structure
  const totalPages =
    (data as any)?.meta?.totalPages ||
    Math.ceil(((data as any)?.meta?.total || students.length) / limit) ||
    1;

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setSearchParams({ page: newPage.toString() });
    }
  };

  return (
    <div className="w-full mt-[10px]">
      <div className="border rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs text-gray-600">
                <th className="p-4 font-medium text-center w-10">#</th>
                <th className="p-4 font-medium">
                  <div className="flex items-center gap-1">
                    {t("StudntArxiveNomi")}
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="opacity-40"
                    >
                      <path
                        d="M6 3L6 9M6 3L4 5M6 3L8 5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </th>
                <th className="p-4 font-medium">{t("StudntArxiveGuruh")}</th>
                <th className="p-4 font-medium">{t("StudntArxiveTelefon")}</th>
                <th className="p-4 font-medium">{t("StudntArxiveTugilgan")}</th>
                <th className="p-4 font-medium">
                  {t("StudntArxiveYaratilgan")}
                </th>
                <th className="p-4 font-medium text-right">
                  {t("StudntArxiveAmallar")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((student, index) => (
                <tr
                  key={student.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="p-4 text-sm font-medium text-center text-gray-500">
                    {(page - 1) * limit + index + 1}
                  </td>
                  <td className="p-4">
                    <NavLink to={`/students/${student.id}`}>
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
                            {student.fullname
                              ? student.fullname.charAt(0).toUpperCase()
                              : "U"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-gray-900 font-medium">
                          {student.name}
                        </span>
                      </div>
                    </NavLink>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-1.5 flex-wrap">
                      {student.groups && student.groups.length > 0 ? (
                        student.groups.map((group) => (
                          <Badge
                            key={group.id}
                            variant="secondary"
                            className="text-xs"
                          >
                            {group.name}
                          </Badge>
                        ))
                      ) : (
                        <p className="text-xs">
                          {t("StudntArxiveGuruhMavjudEmas")}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-gray-700">
                      {student.phone}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-gray-700">
                      {formatDate(student.birthdate)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-gray-700">
                      {formatDate(student.createdAt)}
                    </span>
                  </td>

                  <td className="p-4">
                    <div className="flex justify-end gap-2 text-gray-500">
                      <button
                        onClick={() => handleRestore(Number(student.id))}
                        className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                      >
                        <IoReturnUpBack size={18} />
                      </button>

                      <button
                        onClick={() => handleDeleteClick(student)}
                        className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                        title="Butunlay o'chirish"
                      >
                        <Trash2 size={18} className="text-red-500" />
                      </button>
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
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="mr-1"
            >
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t("StudntArxivePrevious")}
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => (
              <Button
                key={i}
                size="sm"
                onClick={() => handlePageChange(i + 1)}
                variant={page === i + 1 ? "secondary" : "ghost"}
                className={`h-9 w-9 rounded-md text-sm ${
                  page === i + 1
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
            {t("StudntArxiveNext")}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="ml-1"
            >
              <path
                d="M6 4L10 8L6 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
        </div>
      </div>
      <StudentDelete
        studentId={deleteStudentData?.id}
        studentName={deleteStudentData?.fullname}
        open={deleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={refetch}
      />
    </div>
  );
}
