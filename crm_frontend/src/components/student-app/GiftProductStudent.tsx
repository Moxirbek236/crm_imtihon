import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { eduCoin } from "@/assets";
import { BASE_URL_FILE, deniedRoles } from "@/lib/constants";
import {
  useGetStudentProductQuery,
  usePurchaseProductMutation,
} from "@/features/gifts/giftApi";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useCounterStore } from "@/zustandStore/store";
import { useAuth } from "@/contexts/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  useGetStudentCoinSummaryQuery,
  useGetSchoolStudentCoinSummaryQuery,
} from "@/features/student/studentApi";
import { useGetProfileQuery } from "@/features/user/userApi";
import { RefreshCw, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

// Skeleton komponenti
function GiftCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
      <Skeleton className="w-full aspect-[4/3]" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    </div>
  );
}

export default function GiftProductStudent({
  selectedCategoryId,
  refreshKey,
  search,
  hasDebt,
}: {
  selectedCategoryId?: number;
  refreshKey?: number;
  search?: string;
  hasDebt?: boolean;
}) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState<Record<number, boolean>>({});
  const { branchId, role, userId } = useAuth();
  const { t, i18n } = useTranslation();
  const { count } = useCounterStore();
  const [purchasingId, setPurchasingId] = useState<number | null>(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{
    src: string;
    name: string;
  } | null>(null);

  // Confirmation modal state
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [productToBuy, setProductToBuy] = useState<{
    id: number;
    name: string;
    price: number;
    img: string;
  } | null>(null);

  const { data, isLoading, isError, refetch, isFetching } = useGetStudentProductQuery(
    {
      branchId: Number(branchId),
      categoryId: selectedCategoryId,
      search,
    },
    { skip: !branchId }
  );

  const products = data?.data || [];
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [purchaseProduct] = usePurchaseProductMutation();

  const { data: profileData } = useGetProfileQuery(undefined, { skip: !branchId });
  const profileId = profileData?.id;

  const isSchoolRole = role === "SCHOOL_STUDENT";

  const { data: studentCoinAmount } = useGetStudentCoinSummaryQuery(
    {
      id: Number(userId),
      branchId: branchId,
    },
    { skip: !branchId || !userId || isSchoolRole }
  );

  const { data: schoolCoinAmount } = useGetSchoolStudentCoinSummaryQuery(
    {
      studentId: Number(userId),
      branchId: branchId,
    },
    { skip: !branchId || !userId || !isSchoolRole }
  );

  const coinData = isSchoolRole ? schoolCoinAmount?.data : studentCoinAmount?.data;

  // Center student: received + spent (spent is usually negative or needs to be added)
  // School student: use totalCoin from profile as primary truth, fallback to received - spent
  const studentCoin = isSchoolRole
    ? (profileData?.totalCoin ?? ((coinData?.receivedCoins || 0) - Math.abs(coinData?.spentCoins || 0)))
    : (coinData?.spentCoins || 0) + (coinData?.receivedCoins || 0);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setSelectedProduct(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    if (count > 0) {
      refetch();
    }
  }, [count]);

  // Refetch when refreshKey changes
  useEffect(() => {
    if (refreshKey !== undefined && refreshKey > 0) {
      refetch();
    }
  }, [refreshKey]);

  const isDenied = role ? deniedRoles.includes(role) : false;

  // Loading holatida skeleton ko'rsatish
  if (isLoading) {
    return (
      <div className="flex-1">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, index) => (
            <GiftCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  // Error state with retry
  if (isError) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[200px] bg-white rounded-lg">
        <p className="text-gray-500 mb-3">{t("Ma'lumotlarni yuklashda xatolik yuz berdi!")}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          {t("Qayta yuklash")}
        </Button>
      </div>
    );
  }

  const initiatePurchase = (gift: any, imgSrc: string) => {
    setProductToBuy({
      id: gift.id,
      name: gift[`name_${i18n.language}`] || gift.name_uz,
      price: gift.price,
      img: imgSrc,
    });
    setIsConfirmModalOpen(true);
  };

  const handleConfirmPurchase = async () => {
    if (!productToBuy) return;

    setIsConfirmModalOpen(false);
    await handlePurchase(productToBuy.id);
    setProductToBuy(null);
  };

  const handlePurchase = async (id: number) => {
    try {
      setErrorMessage(null);
      setPurchasingId(id);
      await purchaseProduct({
        productId: id,
        branchId: Number(branchId),
      }).unwrap();
      refetch();
      toast.success(t("Mahsulot muvaffaqiyatli sotib olindi!"));
    } catch (error: any) {
      console.error("Xato:", error);
      const message =
        error?.data?.message || error?.message || t("Xatolik yuz berdi");
      toast.error(message);
      setErrorMessage(message);
    } finally {
      setPurchasingId(null);
    }
  };

  const handleImageClick = (imgSrc: string, name: string) => {
    setSelectedImage({ src: imgSrc, name });
    setImageModalOpen(true);
  };

  return (
    <>
      <div className="flex-1">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.length > 0 &&
            products.map((gift: any) => {
              const imgSrc = gift.img ? `${BASE_URL_FILE}/${gift.img}` : eduCoin;
              const isThisProductLoading = purchasingId === gift.id;

              return (
                <div
                  key={gift.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
                  {/* Image Container */}
                  <div className="relative aspect-[4/3] overflow-hidden p-3">
                    <div
                      onClick={() => handleImageClick(imgSrc, gift[`name_${i18n.language}`] || gift.name_uz)}
                      className="cursor-pointer w-full h-full relative">
                      {imageLoading[gift.id] !== false && (
                        <div className="absolute inset-0 bg-gradient-to-r rounded-2xl from-gray-200 via-gray-300 to-gray-200 animate-shimmer" />
                      )}
                      <img
                        src={imgSrc}
                        alt={gift.name_uz}
                        onLoad={() =>
                          setImageLoading((prev) => ({
                            ...prev,
                            [gift.id]: false,
                          }))
                        }
                        className={`w-full h-full object-cover rounded-2xl transition-opacity duration-300 ${imageLoading[gift.id] !== false
                          ? "opacity-0"
                          : "opacity-100"
                          }`}
                      />

                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-3 sm:p-4">
                    <h3 className="font-semibold text-base text-gray-900 mb-2 line-clamp-1">
                      {gift[`name_${i18n.language}`] || gift.name_uz}
                    </h3>

                    <p className="text-xs text-gray-500 mb-3 line-clamp-2 min-h-[32px]">
                      {gift[`description_${i18n.language}`] || gift.description_uz}
                    </p>


                    <div className="flex flex-wrap items-center justify-between gap-y-2 mb-3">
                      <div className="flex items-center gap-1">
                        <img className="w-4 sm:w-5" src={eduCoin} alt="" />
                        <span className="font-bold text-gray-900 text-xs sm:text-base">
                          {gift.price}
                        </span>
                        <span className="text-[9px] sm:text-xs text-gray-500 font-medium uppercase">{t("coin")}</span>
                      </div>

                      <div className="text-[9px] sm:text-xs text-gray-500 font-medium whitespace-nowrap">
                        {gift.remainingAmount !== 0 ? (
                          <span className="flex items-center gap-1">
                            <span className="text-gray-900 font-semibold">{gift.remainingAmount}</span>
                            {t("dona")}
                          </span>
                        ) : (
                          <span className="text-red-500">{t("Sovg'a tugagan")}</span>
                        )}
                      </div>
                    </div>

                    {isDenied && (
                      <div>
                        <Button
                          onClick={() => initiatePurchase(gift, imgSrc)}
                          disabled={
                            hasDebt ||
                            studentCoin < gift.price ||
                            isThisProductLoading ||
                            gift.remainingAmount === 0
                          }
                          className={`w-full rounded-md h-10 transition-all duration-200 shadow-sm sm:h-11 ${hasDebt || studentCoin < gift.price || gift.remainingAmount === 0
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed hover:bg-gray-100"
                            : "bg-purple-600 hover:bg-purple-700 text-white hover:shadow-lg active:scale-[0.98]"
                            }`}>
                          {isThisProductLoading ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : hasDebt ? (
                            <span className="text-[11px] sm:text-sm text-red-500 font-medium">{t("Qarzingiz mavjud")}</span>
                          ) : studentCoin < gift.price ? (
                            <span className="text-[11px] sm:text-sm">{t("Coin yetarli emas")}</span>
                          ) : gift.remainingAmount === 0 ? (
                            <span className="text-[11px] sm:text-sm">{t("Tugagan")}</span>
                          ) : (
                            <span className="text-sm font-semibold">{t("Sotib olish")}</span>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

          {products.length === 0 && (
            <div className="col-span-full text-center py-8">
              <p className="text-gray-500">
                {t("Kategoriyaga mos sovg'alar topilmadi")}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Image Preview Modal */}
      <Dialog open={imageModalOpen} onOpenChange={setImageModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selectedImage?.name}</DialogTitle>
          </DialogHeader>
          <img
            src={selectedImage?.src}
            alt={selectedImage?.name}
            className="w-full h-auto"
          />
        </DialogContent>
      </Dialog>

      {/* Purchase Confirmation Modal */}
      <Dialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
        <DialogContent className="sm:max-w-md bg-white overflow-hidden">
          {/* Background Circles Decoration */}
          <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <div className="w-[200px] h-[200px] rounded-full border border-purple-100/50 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            <div className="w-[300px] h-[300px] rounded-full border border-purple-100/30 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            <div className="w-[400px] h-[400px] rounded-full border border-purple-50/20 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>

          <DialogHeader className="flex flex-col items-center text-center relative z-10">
            {/* Image Container with Ripple Effect */}
            <div className="relative mb-4">
              <div className="absolute inset-0 bg-purple-100 rounded-full animate-ping opacity-20 duration-1000" />
              <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center border-4 border-white shadow-sm relative overflow-hidden">
                {productToBuy?.img ? (
                  <img
                    src={productToBuy.img}
                    alt="Gift"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl">🎁</span>
                )}
              </div>
            </div>

            <DialogTitle className="text-xl font-semibold text-gray-900">
              {t("Sotib olasizmi?")}
            </DialogTitle>
            <DialogDescription className="text-center text-gray-500 mt-2 max-w-[280px] mx-auto">
              {t("Rostdan ham")} <span className="font-semibold text-gray-900">"{productToBuy?.name}"</span> {t("sovg'asini")} <span className="font-bold text-purple-600">{productToBuy?.price} {t("coin")}</span> {t("evaziga sotib olmoqchimisiz?")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-row justify-center gap-3 sm:justify-center mt-6 w-full relative z-10">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsConfirmModalOpen(false)}
              className="flex-1 h-11 border-gray-200 text-gray-700 hover:bg-gray-50 bg-white"
            >
              {t("Bekor qilish")}
            </Button>
            <Button
              type="button"
              onClick={handleConfirmPurchase}
              className="flex-1 h-11 bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-lg transition-all"
            >
              {t("Sotib olish")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
