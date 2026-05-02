// src/components/_teachers/_components/_groups/TeacherGroupTable.tsx
import React from "react";
import { formatDate } from "@/lib/helpers/ui";
import { Link } from "react-router-dom";
import { Clock, Calendar, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";
import { useGetAllGroupsQuery } from "@/features/group/groupApi";

export default function TeacherGroupArchieve() {
  const { branchId } = useAuth();
  const { t } = useTranslation();

  // Fetch inactive groups
  const { data, isLoading, error } = useGetAllGroupsQuery(
    {
      branchId,
      status: "INACTIVE",
      limit: 1000,
    },
    { skip: !branchId }
  );

  // Format time from ISO string to readable format
  const formatTime = (timeString: string) => {
    try {
      return timeString?.split("T")[1]?.substring(0, 5) ?? "—";
    } catch {
      return "00:00";
    }
  };

  // Format days array to readable string (e.g., [0, 1, 2] -> "Dushanba, Seshanba, Chorshanba")
  const formatDays = (days: number[]) => {
    if (!days || !Array.isArray(days)) return "";

    const dayNames = [
      t("CenterTeacher_Dashboard_Yakshanba"),
      t("CenterTeacher_Dashboard_Dushanba"),
      t("CenterTeacher_Dashboard_Seshanba"),
      t("CenterTeacher_Dashboard_Chorshanba"),
      t("CenterTeacher_Dashboard_Payshanba"),
      t("CenterTeacher_Dashboard_Juma"),
      t("CenterTeacher_Dashboard_Shanba"),
    ];

    return days.map((day) => dayNames[day] || day).join(", ");
  };

  if (isLoading) {
    return (
      <div className="p-5 bg-white h-full flex items-center justify-center">
        <div className="text-center text-gray-500">{t("CenterTeacher_Dashboard_Yuklanmoqda...")}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 bg-white h-full flex items-center justify-center">
        <div className="text-center text-red-500">
          {t("CenterTeacher_Dashboard_Ma'lumotlarni yuklashda xatolik yuz berdi.")}
        </div>
      </div>
    );
  }

  const groups = data?.data || [];

  if (groups.length === 0) {
    return (
      <div className="p-5 bg-white h-full flex items-center justify-center">
        <div className="text-center text-gray-500">
          {t("CenterTeacher_Dashboard_Arxivlangan guruhlar yo'q")}
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 bg-white h-full">
      <p>{t("CenterTeacher_Dashboard_Arxiv")}</p>
      {/* Desktop Table View */}
      <div className="hidden lg:block border rounded-lg overflow-hidden bg-white shadow-sm mt-4 sm:mt-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr className="text-xs text-gray-600">
                <th className="p-3 xl:p-4 font-medium">{t("CenterTeacher_Dashboard_Guruh")}</th>
                <th className="p-3 xl:p-4 font-medium">{t("CenterTeacher_Dashboard_Kurs")}</th>
                <th className="p-3 xl:p-4 font-medium">{t("CenterTeacher_Dashboard_Boshlanish")}</th>
                <th className="p-3 xl:p-4 font-medium">{t("CenterTeacher_Dashboard_Tugash")}</th>
                <th className="p-3 xl:p-4 font-medium">{t("CenterTeacher_Dashboard_Dars vaqti")}</th>
                <th className="p-3 xl:p-4 font-medium">{t("CenterTeacher_Dashboard_Davomiyligi")}</th>
                <th className="p-3 xl:p-4 font-medium">{t("CenterTeacher_Dashboard_Talabalar")}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {groups.map((group: any) => (
                <tr
                  key={group.id}
                  className="hover:bg-gray-50 transition-colors">
                  {/* Guruh nomi */}
                  <td className="p-3 xl:p-4 text-sm font-medium text-gray-900">
                    <Link
                      to={`/groups/${group.id}`}
                      className="hover:text-indigo-600 transition-colors inline-block">
                      {group.name}
                    </Link>
                  </td>

                  {/* Kurs nomi */}
                  <td className="p-3 xl:p-4 text-sm text-gray-700">
                    {group.course?.name || t("CenterTeacher_Dashboard_Noma'lum")}
                  </td>

                  {/* Boshlanish sanasi */}
                  <td className="p-3 xl:p-4 text-sm text-gray-700">
                    {formatDate(group.startDate) || "-"}
                  </td>

                  {/* Tugash sanasi */}
                  <td className="p-3 xl:p-4 text-sm text-gray-700">
                    {formatDate(group.endDate) || "-"}
                  </td>

                  {/* Dars vaqti */}
                  <td className="p-3 xl:p-4 text-sm text-gray-700">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4 text-gray-400" />
                      {formatTime(group.startTime)}
                    </div>
                  </td>

                  {/* Davomiyligi */}
                  <td className="p-3 xl:p-4 text-sm text-gray-700">
                    {group.course?.durationMinut || 0} {t("CenterTeacher_Dashboard_daqiqa")}
                  </td>

                  {/* Talabalar soni */}
                  <td className="p-3 xl:p-4 text-sm text-gray-700">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-gray-400" />
                      {group.student_count || 0}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden mt-4 space-y-3">
        {groups.map((group: any) => (
          <div
            key={group.id}
            className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow p-4">
            {/* Header - Group Name and Student Count */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <Link to={`/groups/${group.id}`}>
                  <h3 className="text-base font-semibold text-gray-900 hover:text-indigo-600 transition-colors truncate">
                    {group.name}
                  </h3>
                </Link>
              </div>
              <div className="ml-3 flex items-center gap-1 text-gray-500">
                <Users size={14} />
                <span className="text-sm font-medium">
                  {group.student_count || 0}
                </span>
              </div>
            </div>

            {/* Course Name */}
            <div className="mb-3 flex items-center gap-4">
              <p className="text-sm text-gray-600">
                <span className="font-medium">{t("CenterTeacher_Dashboard_Kurs")}:</span>{" "}
                {group.course?.name || t("CenterTeacher_Dashboard_Noma'lum")}
              </p>
              <div className="">
                <div className="flex  sm:flex-row sm:items-center gap-1 sm:gap-4">
                  <div className="flex">
                    <p className="text-sm font-medium text-gray-900">
                      {formatTime(group.startTime)}
                    </p>
                  </div>
                  <div className="flex">
                    <p className="text-sm font-medium text-gray-900">
                      {group.course?.durationMinut || 0} {t("CenterTeacher_Dashboard_daqiqa")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
