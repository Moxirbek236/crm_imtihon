import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Eye, Download, Pencil, Trash2 } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { eduCoin } from "@/assets";

import { Link, NavLink } from "react-router-dom";

import {
  useGetAllStudentsQuery,
  type StudentProps,
} from "@/features/student/studentApi";
import { BASE_URL_FILE } from "@/lib/constants";

import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { formatDate } from "@/lib/helpers/ui";
import { useState } from "react";
import EmptyData from "@/components/ui/EmptyData";

export default function StudentTable() {
  const { t } = useTranslation();
  const [openUpdateStudent, setOpenUpdateStudent] = useState<boolean>(false);
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [deleteStudentData, setDeleteStudentData] = useState<{
    id: number | null;
    fullname: string | null;
  }>({ id: null, fullname: null });

  const [openDeleteStudent, setOpenDeleteStudent] = useState(false);
  const { data, error, refetch } = useGetAllStudentsQuery(
    {
      branchId: branchId,
      page: null,
      limit: null,
    },
    { skip: !branchId }
  );

  if (error) {
    return <EmptyData />;
  }

  if (data?.data?.length === 0) {
    return <EmptyData />;
  }

  const students: StudentProps[] = data?.data || [];

  return (
    <div className="w-full mt-[10px]">
      <div className="border rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs text-gray-600">
                <th className="p-4 font-medium">
                  <Checkbox />
                </th>
                <th className="p-4 font-medium">
                  <div className="flex items-center gap-1">
                    {t("CenterTeacher_Dashboard_Nomi")}
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="opacity-40">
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

                <th className="p-4 font-medium">{t("CenterTeacher_Dashboard_Telefon raqamlari")}</th>
                <th className="p-4 font-medium">{t("CenterTeacher_Dashboard_Tug'ilgan sanasi")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <Checkbox />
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
                            className="object-cover"
                          />
                          <AvatarFallback>
                            {student.fullname?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-gray-900 font-medium">
                          {student.fullname}
                        </span>
                      </div>
                    </NavLink>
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
            className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="mr-1">
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t("CenterTeacher_Dashboard_Oldingi")}
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: 1 }, (_, i) => (
              <Button
                key={i}
                size="sm"
                variant={i === 0 ? "secondary" : "ghost"}
                className={`h-9 w-9 rounded-md text-sm ${i === 0
                    ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                    : "text-gray-700 hover:bg-gray-100"
                  }`}>
                {i + 1}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50">
            {t("CenterTeacher_Dashboard_Keyingi")}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="ml-1">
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
    </div>
  );
}
