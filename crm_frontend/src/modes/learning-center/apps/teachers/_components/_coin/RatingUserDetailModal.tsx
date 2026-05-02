import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { eduCoin } from "@/assets";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentCoinsQuery } from "@/features/student/studentApi";
import { useGetTeacherCoinsQuery } from "@/features/teacher/teacherApi";
import { useTranslation } from "react-i18next";

interface RatingUserDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: number;
  userName: string;
  type: "STUDENT" | "TEACHER";
}

type TabType = "RECEIVED" | "SPENT";

export default function RatingUserDetailModal({
  open,
  onOpenChange,
  userId,
  userName,
  type,
}: RatingUserDetailModalProps) {
  const { branchId } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("RECEIVED");
  const { t } = useTranslation();

  // O'quvchi uchun
  const {
    data: studentReceivedData,
    isLoading: studentReceivedLoading,
    isError: studentReceivedError,
  } = useGetStudentCoinsQuery(
    { id: userId, type: "PLUS", branchId: Number(branchId) },
    { skip: !open || type !== "STUDENT" || activeTab !== "RECEIVED" }
  );

  const {
    data: studentSpentData,
    isLoading: studentSpentLoading,
    isError: studentSpentError,
  } = useGetStudentCoinsQuery(
    { id: userId, type: "MINUS", branchId: Number(branchId) },
    { skip: !open || type !== "STUDENT" || activeTab !== "SPENT" }
  );

  // Ustoz uchun
  const {
    data: teacherReceivedData,
    isLoading: teacherReceivedLoading,
    isError: teacherReceivedError,
  } = useGetTeacherCoinsQuery(
    { id: userId, type: "RECEIVED", branchId: Number(branchId) },
    { skip: !open || type !== "TEACHER" || activeTab !== "RECEIVED" }
  );

  const {
    data: teacherSpentData,
    isLoading: teacherSpentLoading,
    isError: teacherSpentError,
  } = useGetTeacherCoinsQuery(
    { id: userId, type: "SPENT", branchId: Number(branchId) },
    { skip: !open || type !== "TEACHER" || activeTab !== "SPENT" }
  );

  // Aktiv tab va type ga qarab ma'lumotni olish
  const getCurrentData = () => {
    if (type === "STUDENT") {
      if (activeTab === "RECEIVED") {
        return {
          data: studentReceivedData?.data || [],
          isLoading: studentReceivedLoading,
          isError: studentReceivedError,
        };
      }
      return {
        data: studentSpentData?.data || [],
        isLoading: studentSpentLoading,
        isError: studentSpentError,
      };
    }
    // TEACHER
    if (activeTab === "RECEIVED") {
      return {
        data: teacherReceivedData?.data || [],
        isLoading: teacherReceivedLoading,
        isError: teacherReceivedError,
      };
    }
    return {
      data: teacherSpentData?.data || [],
      isLoading: teacherSpentLoading,
      isError: teacherSpentError,
    };
  };

  const { data: transactions, isLoading, isError } = getCurrentData();

  const tabs = [
    { key: "RECEIVED" as const, label: t("CenterTeacher_Dashboard_Olingan coinlar") },
    { key: "SPENT" as const, label: t("CenterTeacher_Dashboard_Ayrilgan coinlar") },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {userName} - {t("CenterTeacher_Dashboard_Coin tarixi")}
          </DialogTitle>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`py-3 px-5 text-sm font-medium transition-colors relative ${activeTab === tab.key
                ? "text-indigo-600"
                : "text-gray-500 hover:text-gray-700"
                }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
              )}
            </button>
          ))}
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-hidden mt-4">
          <div className="border rounded-lg overflow-hidden">
            <div className="overflow-y-auto max-h-[400px]">
              <table className="w-full">
                <thead className="bg-gray-50 border-b sticky top-0 z-10">
                  <tr className="text-xs text-gray-600">
                    <th className="px-4 py-3 font-medium text-left">{t("CenterTeacher_Dashboard_Sana")}</th>
                    <th className="px-4 py-3 font-medium text-left">{t("CenterTeacher_Dashboard_Sabab")}</th>
                    <th className="px-4 py-3 font-medium text-right">{t("CenterTeacher_Dashboard_Hajmi")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {/* Loading */}
                  {isLoading && (
                    <tr>
                      <td colSpan={3} className="py-12">
                        <div className="flex items-center justify-center">
                          <Spinner />
                        </div>
                      </td>
                    </tr>
                  )}

                  {/* Error */}
                  {isError && (
                    <tr>
                      <td colSpan={3} className="py-12 text-center">
                        <div className="text-red-500 text-sm">
                          {t("CenterTeacher_Dashboard_Ma'lumotlarni yuklashda xatolik!")}
                        </div>
                      </td>
                    </tr>
                  )}

                  {/* Empty */}
                  {!isLoading && !isError && transactions.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-12 text-center">
                        <div className="text-gray-500 text-sm">
                          {activeTab === "RECEIVED"
                            ? t("CenterTeacher_Dashboard_Hali olingan coinlar yo'q")
                            : t("CenterTeacher_Dashboard_Hali ayrilgan coinlar yo'q")}
                        </div>
                      </td>
                    </tr>
                  )}

                  {/* Data */}
                  {!isLoading &&
                    !isError &&
                    transactions.map((t: any, index: number) => {
                      const isPositive = activeTab === "RECEIVED";
                      return (
                        <tr
                          key={t.id || index}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 text-sm text-gray-900">
                            <div>{t.createdAt ? formatDate(t.createdAt) : "-"}</div>
                            <div className="text-xs text-gray-500">
                              {t.createdAt ? formatTime(t.createdAt) : "-"}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {t.coinCategory?.reason_uz || t.coinCategory?.reason_ru || t.coinCategory?.reason_en || t("CenterTeacher_Dashboard_Sabab ko'rsatilmagan")}
                          </td>
                          <td className="px-4 py-3 text-sm text-right">
                            <div className="flex items-center justify-end gap-2">
                              <img
                                src={eduCoin}
                                alt="coin"
                                className="w-4 h-4"
                              />
                              <span
                                className={`font-semibold ${isPositive ? "text-green-600" : "text-red-600"
                                  }`}
                              >
                                {isPositive ? `+${t.count}` : `-${Math.abs(t.count)}`}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("CenterTeacher_Dashboard_Yopish")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
