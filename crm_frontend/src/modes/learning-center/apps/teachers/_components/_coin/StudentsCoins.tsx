import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentCoinsQuery } from "@/features/student/studentApi";
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Minus } from "lucide-react";
import Loader from "@/components/customUI/Loader";
import { useTranslation } from "react-i18next";

const StudentsCoins = () => {
  const { branchId } = useAuth();
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = React.useState<"PLUS" | "MINUS">("PLUS");
  const [page, setPage] = React.useState(1);
  const [limit] = React.useState(10);

  const { data, isLoading, isError } = useGetStudentCoinsQuery({
    id: Number(studentId),
    type: activeTab,
    branchId,
    page,
    limit,
  });

  const handleTabChange = (tab: "PLUS" | "MINUS") => {
    setActiveTab(tab);
    setPage(1);
  };

  const coins = data?.data || [];
  const pagination = data?.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 };
  const totalPages = pagination.totalPages || Math.ceil((pagination.total || 0) / limit);

  if (isLoading) return <Loader />;
  if (isError) return <div className="text-red-500">{t("CenterTeacher_Dashboard_Xatolik yuz berdi")}</div>;

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleString(i18n.language === "uz" ? "uz-UZ" : i18n.language === "ru" ? "ru-RU" : "en-US", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="p-4 space-y-4">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-[#7f56d9] hover:text-white transition font-semibold cursor-pointer">
        <ArrowLeft size={18} />
        {t("CenterTeacher_Dashboard_Ortga")}
      </button>
      <h2 className="text-xl font-bold mb-3">{t("CenterTeacher_Dashboard_Tarix")}</h2>

      {/* TABS */}
      <div className="flex items-center gap-[12px] border-b mb-4">
        <button
          onClick={() => handleTabChange("PLUS")}
          className={`text-[14px] pb-[10px] px-2 cursor-pointer ${activeTab === "PLUS"
            ? "text-main border-b-[2px] border-b-main font-semibold"
            : "text-[#667085]"
            }`}>
          {t("Olingan coin")}
        </button>
        <button
          onClick={() => handleTabChange("MINUS")}
          className={`text-[14px] pb-[10px] px-2 cursor-pointer ${activeTab === "MINUS"
            ? "text-main border-b-[2px] border-b-main font-semibold"
            : "text-[#667085]"
            }`}>
          {t("Ayrilgan coin")}
        </button>
      </div>

      <div className="grid items-center grid-cols-1 min-[1100px]:grid-cols-2 gap-2">
        {coins.map((item: any) => (
          <div
            key={item.id}
            className="flex items-center gap-3 p-3 bg-white  rounded-lg border">
            {/* Yashil check icon */}
            <div
              className={`w-8 h-8 flex items-center justify-center ${item.count > 0 ? "bg-green-100" : "bg-red-100"
                } rounded-full`}>
              {item.count > 0 ? (
                <Check className="text-green-500" size={20} />
              ) : (
                <Minus className="text-red-500" size={20} />
              )}
            </div>

            {/* O'ng taraf */}
            <div className="flex-1">
              {/* Coin sababi */}
              <p className="font-semibold">
                {i18n.language === "ru" ? item.coinCategory?.reason_ru : i18n.language === "en" ? item.coinCategory?.reason_en : item.coinCategory?.reason_uz || "-"}
              </p>

              {/* Kim bergan */}
              <p className="text-gray-600 text-sm">
                {item.giverTeacher
                  ? item.giverTeacher.fullname
                  : item.giverUser?.name}{" "}
                — {formatDate(item.createdAt)}
              </p>
            </div>

            {/* + coin */}
            <div
              className={`${item.count > 0 ? "text-green-500" : "text-red-500"
                } font-bold text-lg pr-10 max-[700px]:pr-5`}>
              {item.count > 0 && "+"} {item?.count}
            </div>
          </div>
        ))}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 bg-white rounded-lg border mt-4">
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {t("Oldingi")}
          </button>
          <div className="text-sm text-gray-500">
            {t("Sahifa")} {page} / {totalPages}
          </div>
          <button
            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={page === totalPages}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {t("Keyingi")}
          </button>
        </div>
      )}
    </div>
  );
};

export default StudentsCoins;
