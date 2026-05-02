import {
  useGetAllTeachersQuery,
  useGetTeacherCoinSummaryQuery,
} from "@/features/teacher/teacherApi";
import MinusCoin from "../coin_modals/MinusCoin";
import PlusCoin from "../coin_modals/PlusCoin";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Spinner } from "../ui/spinner";
import { eduCoin } from "@/assets";
import { useTranslation } from "react-i18next";

export default function TeacherCoinSummary({
  teacherId,
  onCoinSuccess, // Yeni prop
  refreshTrigger, // Yeni prop
}: {
  teacherId: number;
  onCoinSuccess?: () => void;
  refreshTrigger?: number;
}) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { t } = useTranslation();

  const { data, isLoading, isError, refetch } = useGetTeacherCoinSummaryQuery(
    {
      id: teacherId,
      branchId,
    },
    { skip: !branchId },
  );

  if (isLoading)
    return (
      <div className="w-full h-40 flex items-center justify-center">
        <Spinner />
      </div>
    );

  const handleCoinAction = async () => {
    await refetch();
    onCoinSuccess?.(); // Parent komponentga signal yuborish
  };
  if (isError) return <p>{t("Error")}</p>;

  const { givenCoins, receivedCoins, spentCoins } = data?.data || {
    givenCoins: 0,
    receivedCoins: 0,
    spentCoins: 0,
  };

  return (
    <div className="flex flex-col items-start gap-5 p-6 rounded-xl bg-white border border-gray-100 shadow-sm mt-4">
      <div className="flex items-center justify-between mb-2 w-full">
        <div className="flex items-center gap-2">
          <img src={eduCoin} alt="coin" className="w-[45px] h-[45px]" />
          <h3 className="font-semibold text-gray-900">
            {t("TeacherCoinSummaryCoinHajmi")}
          </h3>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-[10px] bg-[#F9FAFB]">
          <MinusCoin
            id={teacherId}
            type="teacher"
            onSuccess={handleCoinAction}
          />
          <PlusCoin
            id={teacherId}
            type="teacher"
            onSuccess={handleCoinAction}
          />
        </div>
      </div>

      <div className="space-y-3 text-sm w-full p-5 rounded-[10px] bg-[#F9FAFB]">
        <div className="flex justify-between">
          <span className="text-gray-600">
            {t("TeacherCoinSummaryBerilganCoin")}{" "}
          </span>
          <span className="font-medium">{givenCoins}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">
            {t("TeacherCoinSummaryTushganCoin")}
          </span>
          <span className="font-medium text-green-600">{receivedCoins}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">
            {t("TeacherCoinSummarySarflanganCoin")}
          </span>
          <span className="font-medium text-red-600">{spentCoins}</span>
        </div>
      </div>
    </div>
  );
}
