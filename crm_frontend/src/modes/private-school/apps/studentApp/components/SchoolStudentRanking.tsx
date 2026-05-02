import { useGetSchoolStudentRatingQuery } from "@/features/coin-category/coinApi";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import StudentRankingList from "./StudentRankingList";


export default function SchoolStudentRanking() {
    const { t } = useTranslation();
    const { branchId } = useAuth();
    const [page] = useState(1);

    const limit = 10;

    const { data, isLoading, refetch } = useGetSchoolStudentRatingQuery(
        { branchId: Number(branchId), page, limit },
        { skip: !branchId }
    );

    const students = data?.data || [];

    return (
        <StudentRankingList
            title={t("Maktab reytingi")}
            data={students}
            isLoading={isLoading}
            onRefresh={refetch}
        />
    );

}
