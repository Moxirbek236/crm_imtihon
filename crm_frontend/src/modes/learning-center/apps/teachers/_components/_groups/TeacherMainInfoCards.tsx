import React from "react";
import { useTranslation } from "react-i18next";

export default function TeacherMainInfoCards() {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-3 gap-4 mt-4">

      {/* Jami sinflar */}
      <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col gap-3">
        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
          <span className="text-xl">👥</span>
        </div>
        <span className="text-gray-500 text-sm">{t("CenterTeacher_Dashboard_Guruhlar")}</span>
        <span className="text-3xl font-semibold">0</span>
      </div>

      {/* O‘qituvchilar */}
      <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col gap-3">
        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
          <span className="text-xl">👓</span>
        </div>
        <span className="text-gray-500 text-sm">{t("CenterTeacher_Dashboard_O'quvchilar")}</span>
        <span className="text-3xl font-semibold">0</span>
      </div>

      {/* O‘quvchilar */}
      <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col gap-3">
        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
          <span className="text-xl">🎓</span>
        </div>
        <span className="text-gray-500 text-sm">{t("CenterTeacher_Dashboard_Dars soati")}</span>
        <span className="text-3xl font-semibold">0</span>
      </div>
    </div>
  );
}
