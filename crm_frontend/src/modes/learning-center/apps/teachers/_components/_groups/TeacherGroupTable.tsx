// src/components/_teachers/_components/_groups/TeacherGroupTable.tsx
import { formatDate } from "@/lib/helpers/ui";
import { Link } from "react-router-dom";
import { Clock, Users } from "lucide-react";
import { useTranslation } from "react-i18next";

interface TeacherGroup {
  id: number;
  name: string;
  courseName: string;
  startDate: string;
  endDate: string;
  startTime: string;
  durationMinut: number;
  days: number[];
  studentCount: number;
}

interface TeacherGroupTableProps {
  groups: TeacherGroup[];
}

export default function TeacherGroupTable({ groups }: TeacherGroupTableProps) {
  const { t } = useTranslation();
  return (
    <>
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
              {groups &&
                groups.map((group) => (
                  <tr
                    key={group.id}
                    className="hover:bg-gray-50 transition-colors">
                    <td className="p-3 xl:p-4 text-sm font-medium text-gray-900">
                      <Link
                        to={`/groups/${group.id}`}
                        className="hover:text-indigo-600 transition-colors">
                        {group.name}
                      </Link>
                    </td>
                    <td className="p-3 xl:p-4 text-sm text-gray-700">
                      {group.courseName}
                    </td>
                    <td className="p-3 xl:p-4 text-sm text-gray-700">
                      {formatDate(group.startDate)}
                    </td>
                    <td className="p-3 xl:p-4 text-sm text-gray-700">
                      {formatDate(group.endDate)}
                    </td>
                    <td className="p-3 xl:p-4 text-sm text-gray-700">
                      {group.startTime?.split("T")[1]?.substring(0, 5) ?? "—"}
                    </td>
                    <td className="p-3 xl:p-4 text-sm text-gray-700">
                      {group.durationMinut} {t("CenterTeacher_Dashboard_daqiqa")}
                    </td>
                    <td className="p-3 xl:p-4 text-sm text-gray-700">
                      {group.studentCount}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden mt-4 space-y-3 sm:px-0">
        {groups &&
          groups.map((group) => (
            <Link key={group.id} to={`/groups/${group.id}`} className="block">
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 hover:text-indigo-600">
                <div className="flex items-start justify-between border-gray-100">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900 hover:text-indigo-600 transition-colors truncate">
                      {group.name}
                    </h3>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-sm text-gray-600 mt-1">
                        {group.courseName}
                      </p>
                      <div className="flex items-center gap-2 text-xs">
                        <Clock
                          size={14}
                          className="text-gray-400 flex-shrink-0"
                        />
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-gray-900 font-medium">
                            {group.startTime?.split("T")[1]?.substring(0, 5) ?? "—"}
                          </span>
                          <span className="text-gray-400">•</span>
                          <span className="text-gray-600">
                            {group.durationMinut} {t("CenterTeacher_Dashboard_daqiqa")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="ml-3 flex items-center gap-1 text-gray-500">
                    <Users size={14} />
                    <span className="text-sm font-medium">
                      {group.studentCount}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
      </div>
    </>
  );
}
