import ClassStudentRanking from "@/modes/private-school/apps/studentApp/components/ClassStudentRanking";
import SchoolStudentRanking from "@/modes/private-school/apps/studentApp/components/SchoolStudentRanking";
import { useTranslation } from "react-i18next";


export default function SchoolRatingPage() {
    const { t } = useTranslation();
    return (
        <div className="px-3 sm:p-6 py-4 h-[calc(100vh-80px)]">
            <div className="mb-4 sm:mb-6">
                <h1 className="text-[22px] sm:text-[30px] font-semibold">{t("Rating")}</h1>
                <p className="text-[#475467] text-[14px] sm:text-[16px]">
                    {t("Reytingni ko'ring, siz ham reytingda yuqori o'rinlarga chiqa olasiz!")}
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 h-full pb-20">
                <div className="h-full">
                    <ClassStudentRanking />
                </div>
                <div className="h-full">
                    <SchoolStudentRanking />
                </div>
            </div>
        </div>
    );
}
