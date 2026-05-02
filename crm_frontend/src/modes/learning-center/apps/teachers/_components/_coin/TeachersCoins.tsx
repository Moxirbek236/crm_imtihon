import { useAuth } from "@/contexts/AuthContext";
import { useGetTeacherCoinsQuery } from "@/features/teacher/teacherApi";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Minus } from "lucide-react";
import { useTranslation } from "react-i18next";

const TeacherCoins = () => {
  const { branchId } = useAuth();
  const { teacherId } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const { data, isLoading, isError } = useGetTeacherCoinsQuery({
    id: Number(teacherId),
    type: "RECEIVED", // yoki GIVEN — backend ko‘rsatgan bo‘lsa
    branchId,
  });

  const coins = data?.data || [];

  if (isLoading) return <div>{t("CenterTeacher_Dashboard_Ma'lumotlar yuklanmoqda...")}</div>;
  if (isError) return <div>{t("CenterTeacher_Dashboard_Xatolik yuz berdi")}</div>;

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
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-[#7f56d9] hover:text-white transition">
        <ArrowLeft size={18} />
        {t("CenterTeacher_Dashboard_Ortga")}
      </button>
      <h2 className="text-xl font-bold mb-3">{t("CenterTeacher_Dashboard_Tarix")}</h2>

      <div className="grid items-center grid-cols-1 min-[1100px]:grid-cols-2 gap-2">
        {coins.map((item: any) => (
          <div
            key={item.id}
            className="flex items-center gap-3 p-3 bg-white rounded-lg border">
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
    </div>
  );
};

export default TeacherCoins;
