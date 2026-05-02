import React from "react";
import RatingsTeachersStudents from "../_components/_coin/RatingTeachersStudents";
import TeacherAppCoinHistory from "../_components/_coin/CoinHistory";
import { useTranslation } from "react-i18next";

export default function CoinTeacherApp() {
  const { t } = useTranslation();
  return (
    <div className="px-3 sm:px-6">
      <div className="mt-4">
        <h1 className="text-[22px] sm:text-[30px] font-semibold">{t("CenterTeacher_Dashboard_Coin")}</h1>
        <p className="text-[#475467] text-[14px] sm:text-[16px]">
          {t("CenterTeacher_Dashboard_Reytingni ko'ring")}
        </p>
      </div>

      <div className="mx-auto my-4 sm:my-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Left side - Coin History */}
          <div className="lg:col-span-2">
            <TeacherAppCoinHistory />
          </div>

          {/* Right side - Ratings Table */}
          <div className="lg:col-span-2 col-span-1">
            <RatingsTeachersStudents />
          </div>
        </div>
      </div>
    </div>
  );
}
