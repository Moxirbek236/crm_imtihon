import { useState, useMemo, useEffect } from "react";
import { Plus, RefreshCw } from "lucide-react";
import ReasonCoinMinus from "../../../components/management-pages/_reasons/ReasonCoinMinus";
import ReasonCoin from "../../../components/management-pages/_reasons/ReasonCoinAdd";
import FreezeStudent from "../../../components/management-pages/_reasons/CreateFreezeStudentModal";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DeleteReasonModal from "@/components/management-pages/_reasons/DeleteReasonCoinModal";
import {
  useGetMinusReasonsQuery,
  useGetPlusReasonsQuery,
  useGetRolePermissionsBeforePaymentQuery,
} from "@/features/coin-category/coinReasonApi";
import UpdateReasonCoin from "@/components/management-pages/_reasons/UpdateReasonCoin";
import {
  useGetDeleteReasonsByBranchQuery,
  useGetFreezReasonsByBranchQuery,
  useGetLeaveReasonsByBranchQuery,
} from "@/features/reasons/reasonApi";
import ReasonDeleteModal from "@/components/management-pages/_reasons/ReasonDeleteModal";
import UpdateReason from "@/components/management-pages/_reasons/UpdateReason";
import CreateDeleteStudentModal from "@/components/management-pages/_reasons/CreateDeleteStudentModal";
import { eduCoin } from "@/assets";
import BeforePaymentModal from "@/components/management-pages/_reasons/BeforePaymentModal";
import LeaveGroupReason from "@/components/management-pages/_reasons/LeaveGroupReason";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "react-router-dom";
import Loading from "@/components/ui/Loading";

type Category =
  | "Coin berish"
  | "Coin ayrish"
  | "Talabani o'chirish"
  | "Talabani muzlatish"
  | "Oldindan to'lov qilish"
  | "Guruhdan (Sinfdan) chiqarish";

export default function Reasons() {
  const [activeCategory, setActiveCategory] = useState<Category>("Coin berish");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const dispatch = useDispatch();
  const { status } = useAuth();
  const location = useLocation();
  const isActivePath = location.pathname.endsWith("/reasons");

  const branchId = useSelector((state: RootState) => state.branch.branchId);

  // Faqat tanlangan kategoriya uchun so'rov yuboramiz
  const shouldFetchPlus = isActivePath && activeCategory === "Coin berish";
  const shouldFetchMinus = isActivePath && activeCategory === "Coin ayrish";
  const shouldFetchFreez = isActivePath && activeCategory === "Talabani muzlatish";
  const shouldFetchDelete = isActivePath && activeCategory === "Talabani o'chirish";
  const shouldFetchBeforePayment = isActivePath && activeCategory === "Oldindan to'lov qilish";
  const shouldFetchLeave = isActivePath && activeCategory === "Guruhdan (Sinfdan) chiqarish";

  const { data: plusData, isLoading: isPlusLoading, refetch: refetchPlus } = useGetPlusReasonsQuery(
    branchId,
    { skip: !shouldFetchPlus }
  );
  const { data: minusData, isLoading: isMinusLoading, refetch: refetchMinus } =
    useGetMinusReasonsQuery(branchId, { skip: !shouldFetchMinus });
  const {
    data: freezData,
    isLoading: isFreezLoading,
    refetch: createfreezRefetch,
  } = useGetFreezReasonsByBranchQuery(branchId, { skip: !shouldFetchFreez });
  const {
    data: deleteData,
    isLoading: isDeleteLoading,
    refetch: createDeleteRefetch,
  } = useGetDeleteReasonsByBranchQuery(branchId, { skip: !shouldFetchDelete });
  const { data: beforePaymentData, isLoading: isBeforePaymentLoading, refetch: refetchBeforePayment } =
    useGetRolePermissionsBeforePaymentQuery(branchId, { skip: !shouldFetchBeforePayment });
  const { data: leaveData, isLoading: isLeaveLoading, refetch: refetchLeave } =
    useGetLeaveReasonsByBranchQuery(branchId, { skip: !shouldFetchLeave });
  const plusReasons = plusData?.data || [];
  const minusReasons = minusData?.data || [];
  const freezReasons = freezData?.data || [];
  const deleteReasons = deleteData?.data || [];
  const beforePaymentReasons = beforePaymentData?.data || [];
  const leaveReason = leaveData?.data || [];
  const categories: Category[] = [
    "Coin berish",
    "Coin ayrish",
    "Talabani o'chirish",
    "Talabani muzlatish",
    "Oldindan to'lov qilish",
    "Guruhdan (Sinfdan) chiqarish",
  ];

  const isCoinCategory =
    activeCategory === "Coin berish" ||
    activeCategory === "Coin ayrish" ||
    activeCategory === "Oldindan to'lov qilish";
  const isMinus = activeCategory === "Coin ayrish";

  const filteredReasons = useMemo(() => {
    switch (activeCategory) {
      case "Coin berish":
        return plusReasons;
      case "Coin ayrish":
        return minusReasons;
      case "Talabani muzlatish":
        return freezReasons;
      case "Talabani o'chirish":
        return deleteReasons;
      case "Oldindan to'lov qilish":
        return beforePaymentReasons;
      case "Guruhdan (Sinfdan) chiqarish":
        return leaveReason;
      default:
        return [];
    }
  }, [
    activeCategory,
    plusReasons,
    minusReasons,
    freezReasons,
    deleteReasons,
    beforePaymentReasons,
    leaveReason,
  ]);

  // Faqat joriy kategoriyaga mos loading
  const isLoading = useMemo(() => {
    if (isBranchesLoading) return true;
    switch (activeCategory) {
      case "Coin berish": return isPlusLoading;
      case "Coin ayrish": return isMinusLoading;
      case "Talabani muzlatish": return isFreezLoading;
      case "Talabani o'chirish": return isDeleteLoading;
      case "Oldindan to'lov qilish": return isBeforePaymentLoading;
      case "Guruhdan (Sinfdan) chiqarish": return isLeaveLoading;
      default: return false;
    }
  }, [isBranchesLoading, activeCategory, isPlusLoading, isMinusLoading, isFreezLoading, isDeleteLoading, isBeforePaymentLoading, isLeaveLoading]);

  // Qayta yuklash funksiyasi
  const handleRefresh = () => {
    switch (activeCategory) {
      case "Coin berish": refetchPlus(); break;
      case "Coin ayrish": refetchMinus(); break;
      case "Talabani muzlatish": createfreezRefetch(); break;
      case "Talabani o'chirish": createDeleteRefetch(); break;
      case "Oldindan to'lov qilish": refetchBeforePayment(); break;
      case "Guruhdan (Sinfdan) chiqarish": refetchLeave(); break;
    }
  };

  const renderCreateModal = () => {
    if (!isCreateModalOpen) return null;
    const onClose = () => setIsCreateModalOpen(false);

    if (activeCategory === "Coin berish")
      return <ReasonCoin onClose={onClose} />;
    if (activeCategory === "Coin ayrish")
      return <ReasonCoinMinus onClose={onClose} />;
    if (activeCategory === "Talabani muzlatish")
      return <FreezeStudent onClose={onClose} />;
    if (activeCategory === "Talabani o'chirish")
      return <CreateDeleteStudentModal onClose={onClose} />;
    if (activeCategory === "Oldindan to'lov qilish")
      return <BeforePaymentModal onClose={onClose} />;
    if (activeCategory === "Guruhdan (Sinfdan) chiqarish")
      return <LeaveGroupReason onClose={onClose} />;
    return null;
  };

  // Sabab nomini olish funksiyasi
  const getReasonName = (reason: any) => {
    // Coin kategoriyalari uchun reason_uz
    if (isCoinCategory) {
      return reason.reason_uz || "";
    }
    // Muzlatish va o'chirish uchun name_uz
    return reason.name_uz || "";
  };

  if (isLoading && !filteredReasons.length) return <Loading />;

  return (
    <div className="relative p-6 bg-white rounded-[10px] shadow-sm">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-gray-800">Sabablar</h1>
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
            title="Qayta yuklash"
          >
            <RefreshCw size={16} />
          </button>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center justify-center gap-1 px-[10px] py-[8px] text-md rounded-[10px] border border-[#7F56D9] bg-[#7F56D9] text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] hover:bg-[#6E46C9] transition-all">
          <Plus size={18} />
          Sabab qo'shish
        </button>
      </div>

      {/* CATEGORIES & REASONS */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* CATEGORIES */}
        <div className="w-full lg:w-[180px] flex flex-col gap-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center text-start gap-2 h-[44px] px-3 py-2 rounded-[6px] font-nunito text-[16px] font-semibold leading-[24px] transition-colors duration-150 ${
                activeCategory === cat
                  ? "bg-[#F9F5FF] text-[#6941C6]"
                  : "text-[#667085] hover:bg-[#F9FAFB]"
              }`}>
              {cat}
            </button>
          ))}
        </div>

        {/* REASONS GRID */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 place-items-stretch">
          {isLoading ? (
            <div className="col-span-full text-center py-8 text-gray-500">
              Yuklanmoqda...
            </div>
          ) : filteredReasons.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500">
              Sabablar topilmadi
            </div>
          ) : (
            filteredReasons.map((reason) => (
              <div
                key={reason.id}
                className="flex justify-between items-center w-full h-[84px] p-5 rounded-[10px] bg-[#F9FAFB] border border-[#EAECF0] transition-all">
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[#344054] font-nunito text-[14px] font-bold leading-[20px]">
                    {getReasonName(reason)}
                  </p>

                  {isCoinCategory && (
                    <div className="flex items-center gap-1 text-sm mt-1">
                      <img
                        src={eduCoin}
                        className="w-[20px] h-[20px]"
                        alt="coin"
                      />
                      <span
                        className={`font-nunito text-[14px] font-normal leading-[20px] ${
                          isMinus ? "text-[#D92D20]" : "text-[#475467]"
                        }`}>
                        {isMinus
                          ? `-${reason.max_coin}`
                          : `+${reason.max_coin}`}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isCoinCategory ? (
                    <>
                      <UpdateReasonCoin data={reason} />
                      <DeleteReasonModal id={reason.id} branchId={branchId} />
                    </>
                  ) : (
                    <>
                      <UpdateReason
                        data={reason}
                        reasonId={reason.id}
                        refetch2={createfreezRefetch}
                        refetch1={createDeleteRefetch}
                      />
                      <ReasonDeleteModal
                        id={reason.id}
                        refetch1={createfreezRefetch}
                        refetch2={createDeleteRefetch}
                      />
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* MODALS */}
      {renderCreateModal()}
    </div>
  );
}
