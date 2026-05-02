import React from "react";
import { useTranslation } from "react-i18next";
import SchoolStudentCoinHistory from "../components/SchoolStudentCoinHistory";


export default function SchoolCoinPage() {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col min-h-[calc(100vh-80px)] px-3 sm:p-6 py-4 overflow-hidden max-w-full min-w-0">
            <div className="mb-2 shrink-0">
                <h1 className="text-[22px] sm:text-[30px] font-semibold text-[#101828]">{t("Coin")}</h1>
                <p className="text-[#475467] text-[14px] sm:text-[16px]">
                    {t("Reytingni ko'ring, siz ham reytingda yuqori o'rinlarga chiqa olasiz!")}
                </p>
            </div>

            <div className="flex-1 mt-4 max-w-full min-w-0">
                <SchoolStudentCoinHistory />
            </div>
        </div>
    );
}
