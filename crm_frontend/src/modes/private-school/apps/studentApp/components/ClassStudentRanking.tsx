import { useGetSchoolClassStudentRatingQuery } from "@/features/coin-category/coinApi";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { useGetProfileQuery } from "@/features/user/userApi";
import { useTranslation } from "react-i18next";
import StudentRankingList from "./StudentRankingList";


export default function ClassStudentRanking() {
  const { t } = useTranslation();
  const { branchId } = useAuth();
  const [page] = useState(1);

  const limit = 10;

  // Get current student's profile to find classId
  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
  } = useGetProfileQuery();

  // Extract classId from profile data
  const classId = profile?.class?.id;

  // Fetch class ranking
  const {
    data: rankingData,
    isLoading: rankingLoading,
    isError: rankingError,
    refetch,
  } = useGetSchoolClassStudentRatingQuery(
    {
      branchId: Number(branchId),
      classId: Number(classId),
      page,
      limit,
    },
    { skip: !branchId || !classId },
  );

  const students = rankingData?.data || [];
  const isLoading = profileLoading || rankingLoading;

  // Determine empty message based on state
  let emptyMessage = t("Ma'lumot topilmadi");
  if (profileLoading) {
    emptyMessage = t("Profil ma'lumotlari yuklanmoqda...");
  } else if (profileError) {
    emptyMessage = t("Profil ma'lumotlarini yuklashda xatolik yuz berdi");
  } else if (!classId) {
    emptyMessage =
      t("Siz hali sinfga biriktirilmagansiz. Administrator bilan bog'laning.");
  } else if (rankingError) {
    emptyMessage = t("Reyting ma'lumotlarini yuklashda xatolik yuz berdi");
  }

  return (
    <StudentRankingList
      title={t("Sinf reytingi")}
      data={students}
      isLoading={isLoading}
      emptyMessage={emptyMessage}
      onRefresh={refetch}
    />
  );

}
