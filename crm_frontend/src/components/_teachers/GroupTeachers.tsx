import { useGetTeachersByGroupQuery } from "@/features/teacher/teacherApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { Spinner } from "../ui/spinner";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { eduCoin } from "@/assets";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface GroupTeachersProps {
  groupId: number;
}

export default function GroupTeachers({ groupId }: GroupTeachersProps) {
  const { t } = useTranslation();
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { data, isLoading, error } = useGetTeachersByGroupQuery(
    {
      groupId,
      branchId: Number(branchId),
    },
    { skip: !branchId || !groupId },
  );

  if (isLoading)
    return (
      <div className="w-full flex justify-center items-center p-5">
        <Spinner />
      </div>
    );
  if (error)
    return <div className="text-red-500 text-sm p-6">{t("Error")}</div>;

  if (!data || data.length === 0) {
    return (
      <div className="text-gray-500 text-sm p-5">
        {t("TeacherGroupNoStudents")}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-t border-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">
              {t("TeacherGroupStudentName")}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">
              {t("TeacherGroupStudentPhone")}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">
              {t("TeacherGroupStudentEmail")}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">
              {t("TeacherGroupStudentPayment")}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">
              {t("TeacherGroupStudentCoin")}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">
              {t("TeacherGroupStudentBirthdate")}
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">
              {t("TeacherGroupStudentCreatedAt")}
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((student, index) => {
            const amount = 0;
            return (
              <tr
                key={student.id}
                className={`${
                  index !== data.length - 1 ? "border-b border-gray-100" : ""
                } hover:bg-gray-50`}
              >
                <td className="px-6 py-4 ">
                  <Link
                    to={`/students/${student.id}`}
                    className="flex items-center gap-3"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={
                          student.photo
                            ? `${BASE_URL_FILE}/${student.photo}`
                            : ""
                        }
                        alt={student.fullname}
                        onError={(e) => {
                          e.currentTarget.src = "";
                        }}
                      />
                      <AvatarFallback>
                        {student.fullname
                          ? student.fullname.charAt(0).toUpperCase()
                          : "T"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-gray-900">
                      {student.fullname}
                    </span>
                  </Link>
                </td>

                <td className="px-6 py-4 text-sm text-gray-900">
                  +{student.phone}
                </td>

                <td className="px-6 py-4 text-sm text-gray-900">
                  {student.email}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {student?.user?.payments?.map((payment) => {
                    amount + payment.amount;
                  })}
                  {amount}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1.5 min-w-[60px]">
                    <img className="w-[20px]" src={eduCoin} alt="" />
                    <span className="text-sm font-semibold text-gray-900">
                      {student.totalCoins}
                    </span>
                  </div>
                </td>

                <td className="px-6 py-4 text-sm text-gray-900">
                  {formatDate(student.birthdate)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div>
                    {formatDate(student.createdAt)}{" "}
                    {formatTime(student.createdAt)}
                  </div>
                  <div>{student?.user?.name}</div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
