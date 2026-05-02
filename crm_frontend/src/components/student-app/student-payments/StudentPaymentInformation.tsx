import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentByIdQuery } from "@/features/student/studentApi";
import { useGetUserPermissionLabelsQuery } from "@/features/user/userApi";
import {
  Eye,
  Calendar,
  Clock,
  Users,
  CreditCard,
  ChevronRight,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { useState } from "react";
import { eduCoin } from "@/assets";
import { useTranslation } from "react-i18next";

const StudentPaymentInformation = () => {
  const { userId, branchId, role } = useAuth();
  const { data: studentData, isLoading } = useGetStudentByIdQuery(
    {
      id: userId,
      branchId,
    },
    { skip: !branchId }
  );
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [showMobileDetails, setShowMobileDetails] = useState(false);

  // Helper function to get day names
  const getDayNames = (dayNumbers: number[]): string => {
    const dayMap: Record<number, string> = {
      0: t("Yakshanba"),
      1: t("Dushanba"),
      2: t("Seshanba"),
      3: t("Chorshanba"),
      4: t("Payshanba"),
      5: t("Juma"),
      6: t("Shanba"),
    };

    const dayNames = dayNumbers
      .map((day) => dayMap[day])
      .filter(Boolean)
      .map((name) => name.substring(0, 3));

    return dayNames.join(", ");
  };

  // Format date
  const formatDate = (dateString: string): string => {
    if (!dateString) return t("Noma'lum");
    try {
      return format(new Date(dateString), "dd.MM.yyyy");
    } catch {
      return dateString;
    }
  };

  // Format price
  const formatPrice = (price: string | number): string => {
    const numPrice = typeof price === "string" ? parseInt(price) : price;
    return new Intl.NumberFormat("uz-UZ").format(numPrice) + ` ${t("so'm")}`;
  };

  // Calculate days until end date
  const getDaysUntilEnd = (endDate: string): string => {
    if (!endDate) return t("Noma'lum");
    try {
      const today = new Date();
      const end = new Date(endDate);
      const diffTime = end.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 0) {
        return `${diffDays} ${t("kun qoldi")}`;
      } else if (diffDays === 0) {
        return t("Bugun tugaydi");
      } else {
        return `${Math.abs(diffDays)} ${t("kun oldin tugagan")}`;
      }
    } catch {
      return t("Noma'lum");
    }
  };

  // Get status color
  const getStatusColor = (endDate: string): string => {
    if (!endDate) return "bg-gray-100 text-gray-800";
    try {
      const today = new Date();
      const end = new Date(endDate);
      const diffTime = end.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 30) return "bg-green-100 text-green-800";
      if (diffDays > 0) return "bg-yellow-100 text-yellow-800";
      return "bg-red-100 text-red-800";
    } catch {
      return "bg-gray-100 text-gray-800";
    }
  };

  const handleRowClick = (group: any) => {
    const student = studentData?.data;
    if (window.innerWidth < 768) {
      // On mobile, show details modal/side panel
      setSelectedGroup(group);
      setShowMobileDetails(true);
    } else {
      // On desktop, navigate directly
      navigate(`/payments/${student?.id}/${group.id}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">{t("Ma'lumotlar yuklanmoqda...")}</p>
        </div>
      </div>
    );
  }

  const student = studentData?.data;
  const groups = student?.groups || [];

  if (groups.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 md:p-8 text-center mx-4 md:mx-8 my-4">
        <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Users className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {t("Guruhlar topilmadi")}
        </h3>
        <p className="text-gray-600 max-w-md mx-auto mb-6">
          {t("Talaba hozircha hech qanday guruhga biriktirilmagan.")}
        </p>
        {role !== "STUDENT" && (
          <Link
            to="/groups"
            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors">
            {t("Guruhlar ro'yxatini ko'rish")}
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mx-2 sm:mx-4 md:mx-8 my-4 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex-1">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">
                {t("Talaba guruhlari")}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                {t("Talaba biriktirilgan barcha guruhlar ro'yxati")}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 bg-gray-100 text-gray-800 text-xs sm:text-sm font-medium rounded-full whitespace-nowrap">
                {groups.length} {t("ta guruh")}
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Table (hidden on mobile) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t("Guruh nomi")}
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t("Kurs")}
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t("Dars kunlari")}
                </th>
                {/* <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  Vaqti
                </th> */}
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t("Narxi")}
                </th>
                {/* <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  Boshlanish
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  Tugash
                </th> */}
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {t("Holati")}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {groups.map((group: any) => (
                <tr
                  key={group.id}
                  onClick={() => handleRowClick(group)}
                  className="hover:bg-gray-50 hover:cursor-pointer  transition-colors max-[700px]:hover:bg-gray-50">
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center">
                        <img src={eduCoin} alt="" />
                      </div>
                      <div className="ml-3 sm:ml-4">
                        <div className="text-sm font-medium text-gray-900 truncate max-w-[120px] sm:max-w-none">
                          {group.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {t("ID")}: {group.id}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {group.course?.name || t("Noma'lum")}
                    </div>
                    <div className="text-xs text-gray-500">
                      {group.course?.durationMinut} {t("daqiqa")}
                    </div>
                  </td>

                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 hidden sm:block">
                      {getDayNames(group.days || [])}
                    </div>
                    {/* <div className="flex flex-wrap gap-1 mt-1">
                      {(group.days || []).slice(0, 3).map((day: number) => (
                        <span
                          key={day}
                          className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          {day}
                        </span>
                      ))}
                      {(group.days || []).length > 3 && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-600">
                          +{(group.days || []).length - 3}
                        </span>
                      )}
                    </div> */}
                  </td>

                  {/* <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 mr-2" />
                      <span className="text-xs sm:text-sm">
                        {group.time || "09:00-11:00"}
                      </span>
                    </div>
                  </td> */}

                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-green-600">
                      {formatPrice(group.course?.price || 0)}
                    </div>
                    <div className="text-xs text-gray-500 hidden sm:block">
                      {t("oyiga")}
                    </div>
                  </td>

                  {/* <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 mr-2 hidden sm:block" />
                      <span className="text-xs sm:text-sm">
                        {formatDate(group.startDate)}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {formatDate(group.endDate)}
                    </div>
                    <div className="text-xs text-gray-500 hidden sm:block">
                      {getDaysUntilEnd(group.endDate)}
                    </div>
                  </td> */}

                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        group.endDate
                      )}`}>
                      {getDaysUntilEnd(group.endDate).includes("tugagan")
                        ? t("Tugagan")
                        : getDaysUntilEnd(group.endDate).includes("tugaydi")
                          ? t("Tugaydi")
                          : t("Faol")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards (shown only on mobile) */}
        <div className="md:hidden">
          <div className="divide-y divide-gray-200">
            {groups.map((group: any) => (
              <div
                key={group.id}
                onClick={() => navigate(`/payments/${student?.id}/${group.id}`)}
                className="p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center mr-3">
                        <Users className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">
                          {group.name}
                        </h3>
                        <p className="text-xs text-gray-500">{t("ID")}: {group.id}</p>
                      </div>
                    </div>

                    {/* Course Info */}
                    <div className="mb-2">
                      <p className="text-sm text-gray-700 font-medium">
                        {group.course?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {group.course?.durationMinut} {t("daqiqa")}
                      </p>
                    </div>

                    {/* Grid for details */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div>
                        <p className="text-xs text-gray-500">{t("Dars kunlari")}</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {(group.days || []).slice(0, 2).map((day: number) => (
                            <span
                              key={day}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                              {day}
                            </span>
                          ))}
                          {(group.days || []).length > 2 && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-600">
                              +{(group.days || []).length - 2}
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">{t("Vaqti")}</p>
                        <p className="text-sm font-medium text-gray-900">
                          {group.time || "09:00-11:00"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">{t("Narxi")}</p>
                        <p className="text-sm font-semibold text-green-600">
                          {formatPrice(group.course?.price || 0)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">{t("Holati")}</p>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                            group.endDate
                          )}`}>
                          {getDaysUntilEnd(group.endDate).includes("tugagan")
                            ? t("Tugagan")
                            : getDaysUntilEnd(group.endDate).includes("tugaydi")
                              ? t("Tugaydi")
                              : t("Faol")}
                        </span>
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="flex items-center justify-between text-xs text-gray-600">
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1 text-gray-400" />
                        {formatDate(group.startDate)}
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1 text-gray-400" />
                        {formatDate(group.endDate)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        {/* <div className="px-4 sm:px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-xs sm:text-sm text-gray-600">
              Jami: <span className="font-medium">{groups.length}</span> ta
              guruh
            </div>
            <div className="text-xs text-gray-500 hidden sm:block">
              Guruh ustiga bosing to'lovlarni ko'rish uchun
            </div>
            <div className="text-xs text-gray-500 sm:hidden">
              Batafsil ma'lumot uchun bosing
            </div>
          </div>
        </div> */}
      </div>
    </>
  );
};

export default StudentPaymentInformation;
