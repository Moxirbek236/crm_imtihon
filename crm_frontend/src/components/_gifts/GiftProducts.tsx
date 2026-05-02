import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { eduCoin } from "@/assets";
import { BASE_URL_FILE, deniedRoles } from "@/lib/constants";
import { usePurchaseProductMutation } from "@/features/gifts/giftApi";
import DeleteGiftModal from "./DeleteGiftModal";
import HardDeleteGiftModal from "./HardDeleteGiftModal";
import { Eye, MoreVertical, Pencil, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import GiftUpdate from "./GIftUpdate";
import { useCounterStore } from "@/zustandStore/store";
import { useAuth } from "@/contexts/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BiTrash } from "react-icons/bi";
import ActivateGiftDrawer from "./ActivateGiftDrawer";
import { GrReturn } from "react-icons/gr";
import { useGetTeacherCoinSummaryQuery } from "@/features/teacher/teacherApi";
import { useGetProfileQuery } from "@/features/user/userApi";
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

interface GiftProductsProps {
  selectedCategoryId?: number | null;
  roleType: "STUDENT" | "TEACHER" | "SCHOOL_STUDENT";
  type: "ACTIVE" | "INACTIVE";
  // Props orqali ma'lumotlar
  products: any[];
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  refetch: () => void;
}

export default function GiftProducts({
  selectedCategoryId,
  roleType,
  type = "ACTIVE",
  products,
  isLoading,
  isError,
  isFetching,
  refetch,
}: GiftProductsProps) {
  const { t } = useTranslation();
  const [imageLoading, setImageLoading] = useState<Record<number, boolean>>({});
  const { branchId, role } = useAuth();
  const { count } = useCounterStore();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{
    src: string;
    name: string;
  } | null>(null);
  const [openUpdate, setOpenUpdate] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [selectedProductModal, setSelectedProductModal] = useState<any>(null);

  const [openActive, setOpenActive] = useState(false);
  const [openHardDelete, setOpenHardDelete] = useState(false);

  // Modal states
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [productToPurchase, setProductToPurchase] = useState<any>(null);

  // Faqat TEACHER roli uchun coin ma'lumotlarini olish
  const isTeacherRole = role === "TEACHER";

  const { data: profileData } = useGetProfileQuery(undefined, {
    skip: !branchId || !isTeacherRole
  });
  const profileId = profileData?.id;

  const { data: studentCoinAmount } = useGetTeacherCoinSummaryQuery(
    {
      id: profileId,
      branchId: branchId,
    },
    { skip: !branchId || !profileId || !isTeacherRole }
  );
  const studentCoin = studentCoinAmount?.data?.receivedCoins;

  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [purchaseProduct, { isLoading: isBuying }] = usePurchaseProductMutation();

  const isManagementRole = role === "ADMIN" || role === "SUPER_ADMIN" || role === "CREATOR";

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setSelectedProduct(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Mahsulot yaratilganda refetch (count o'zgarganda)
  useEffect(() => {
    if (count > 0) {
      refetch();
    }
  }, [count, refetch]);

  const isDenied = role
    ? deniedRoles.includes(role) && roleType === "TEACHER" && role === "TEACHER"
    : false;

  // Loading holatida skeleton ko'rsatish
  if (isLoading) {
    return (
      <div className="flex-1">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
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
        <p className="text-gray-500 mb-3">{t("CenterTeacher_Dashboard_Ma'lumotlarni yuklashda xatolik!")}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          {t("CenterTeacher_Dashboard_Qayta urinish")}
        </Button>
      </div>
    );
  }

  const handlePurchaseClick = (gift: any) => {
    setProductToPurchase(gift);
    setPurchaseModalOpen(true);
  };

  const confirmPurchase = async () => {
    if (!productToPurchase) return;

    try {
      setErrorMessage(null);
      await purchaseProduct({
        productId: productToPurchase.id,
        branchId: branchId,
      }).unwrap();
      refetch();
      toast.success(t("CenterTeacher_Dashboard_Mahsulot muvaffaqiyatli sotib olindi!"));
      setPurchaseModalOpen(false);
    } catch (error: any) {
      console.error("Xato:", error);
      const message =
        error?.data?.message || error?.message || t("CenterTeacher_Dashboard_Xatolik yuz berdi");
      toast.error(message);
      setErrorMessage(message);
    }
  };

  const handleImageClick = (imgSrc: string, name: string) => {
    setSelectedImage({ src: imgSrc, name });
    setImageModalOpen(true);
  };

  return (
    <>
      <div className="flex-1">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {products.length > 0 &&
            products.map((gift: any) => {
              const imgSrc = gift.img ? `${BASE_URL_FILE}/${gift.img}` : eduCoin;

              return (
                <div
                  key={gift.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
                  {/* Image Container */}
                  <div className="relative aspect-[4/3] overflow-hidden p-3">
                    <div
                      onClick={() => handleImageClick(imgSrc, gift.name_uz)}
                      className="cursor-pointer w-full h-full relative">
                      {imageLoading[gift.id] !== false && (
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-shimmer rounded-2xl" />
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
                        className={`w-full h-full rounded-2xl object-cover transition-opacity duration-300 ${imageLoading[gift.id] !== false
                          ? "opacity-0"
                          : "opacity-100"
                          }`}
                      />
                    </div>

                    {/* Menu Button - Top Right */}
                    {isManagementRole && (
                      <div
                        ref={selectedProduct?.id === gift.id ? menuRef : null}
                        className="absolute top-2 right-2"
                        onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() =>
                            setSelectedProduct(
                              selectedProduct?.id === gift.id ? null : gift
                            )
                          }
                          className="bg-white/90 backdrop-blur-sm rounded-full p-1.5 hover:bg-white transition-colors shadow-md">
                          <MoreVertical className="w-4 h-4 text-gray-700" />
                        </button>

                        {selectedProduct?.id === gift.id && (
                          <div className="absolute top-full right-0 mt-1 bg-white rounded-lg shadow-lg py-1 min-w-[140px] z-10">
                            <Link
                              to={`/gifts/${gift.id}`}
                              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 w-full text-left">
                              <Eye className="w-4 h-4" />
                              {t("CenterTeacher_Dashboard_Ko'rish")}
                            </Link>
                            {isManagementRole && (
                              <>
                                {type === "ACTIVE" && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedProductModal(gift);
                                      setOpenUpdate(true);
                                      setSelectedProduct(null);
                                    }}
                                    className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 w-full text-left">
                                    <Pencil className="w-4 h-4" />
                                    {t("CenterTeacher_Dashboard_Tahrirlash")}
                                  </button>
                                )}
                                {type === "INACTIVE" && (
                                  <button
                                    onClick={() => {
                                      setSelectedProductModal(gift);
                                      setOpenActive(true);
                                      setSelectedProduct(null);
                                    }}
                                    className="flex items-center gap-2 px-3 text-green-400 py-2 text-sm hover:bg-gray-50 w-full text-left">
                                    <GrReturn className="w-4 h-4" />
                                    {t("CenterTeacher_Dashboard_Aktivlashtirish")}
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    setSelectedProductModal(gift);
                                    if (type === "INACTIVE") {
                                      setOpenHardDelete(true);
                                    } else {
                                      setOpenDelete(true);
                                    }
                                    setSelectedProduct(null);
                                  }}
                                  className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-gray-50 w-full text-left whitespace-nowrap">
                                  <BiTrash className="w-4 h-4" />
                                  {type === "INACTIVE" ? t("CenterTeacher_Dashboard_Butunlay o'chirish") : t("CenterTeacher_Dashboard_O'chirish")}
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-3 sm:p-4">
                    <h3 className="font-semibold text-sm sm:text-base text-gray-900 mb-1.5 sm:mb-2 line-clamp-1">
                      {gift.name_uz}
                    </h3>

                    <p className="text-[11px] sm:text-xs text-gray-500 mb-2 sm:mb-3 line-clamp-2 min-h-[28px] sm:min-h-[32px]">
                      {gift.description_uz}
                    </p>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1">
                        <img className="w-4 sm:w-[20px]" src={eduCoin} alt="" />
                        <span className="font-bold text-gray-900">
                          {gift.price}
                        </span>
                        <span className="text-xs text-gray-500">coin</span>
                      </div>

                      <div className="text-xs text-gray-500">
                        {gift.remainingAmount}{" "}
                        {gift.remainingAmount !== 0 && "dona"}
                      </div>
                    </div>

                    {isDenied && (
                      <Button
                        onClick={() => handlePurchaseClick(gift)}
                        disabled={
                          gift.canBuy !== 1 ||
                          gift.remainingAmount === 0
                        }
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-lg h-9">
                        {t("CenterTeacher_Dashboard_Sotib olish")}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}

          {products.length === 0 && (
            <div className="col-span-full text-center py-8">
              <p className="text-gray-500">
                {t("CenterTeacher_Dashboard_Kategoriyaga mos sovg'alar topilmadi")}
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

      {openDelete && (
        <DeleteGiftModal
          open={openDelete}
          setOpen={setOpenDelete}
          id={selectedProductModal?.id}
          productName={selectedProductModal?.name_uz}
        />
      )}

      {openHardDelete && (
        <HardDeleteGiftModal
          open={openHardDelete}
          setOpen={setOpenHardDelete}
          id={selectedProductModal?.id}
          productName={selectedProductModal?.name_uz}
        />
      )}

      {openUpdate && selectedProductModal && (
        <GiftUpdate
          open={openUpdate}
          setOpen={setOpenUpdate}
          product={selectedProductModal}
        />
      )}

      {openActive && (
        <ActivateGiftDrawer
          open={openActive}
          setOpen={setOpenActive}
          productId={selectedProductModal?.id}
        />
      )}

      {/* Purchase Confirmation Modal */}
      <Dialog open={purchaseModalOpen} onOpenChange={setPurchaseModalOpen}>
        <DialogContent className="max-w-md flex flex-col items-center text-center p-6 rounded-3xl">
          <div className="w-20 h-20 bg-[#F9F5FF] rounded-full flex items-center justify-center mb-4">
            <img
              src={eduCoin}
              alt="Coin"
              className="w-12 h-12 object-contain"
            />
          </div>

          <h2 className="text-xl font-semibold mb-2">{t("CenterTeacher_Dashboard_Sovg'ani sotib olish")}</h2>

          <p className="text-sm text-gray-500 mb-8 text-center max-w-[80%]">
            {t("CenterTeacher_Dashboard_Rostdan ham")} <span className="font-bold text-black">"{productToPurchase?.name_uz}"</span> {t("CenterTeacher_Dashboard_sovg'asini")} <span className="font-bold text-purple-600">{productToPurchase?.price} coin</span> {t("CenterTeacher_Dashboard_evaziga sotib olmoqchimisiz?")}
          </p>

          <div className="flex gap-3 w-full">
            <Button
              variant="outline"
              className="flex-1 h-11 border-gray-200"
              onClick={() => setPurchaseModalOpen(false)}
            >
              {t("CenterTeacher_Dashboard_Bekor qilish")}
            </Button>
            <Button
              className="flex-1 bg-purple-600 hover:bg-purple-700 h-11"
              onClick={confirmPurchase}
              disabled={isBuying}
            >
              {isBuying ? t("CenterTeacher_Dashboard_Sotib olinmoqda...") : t("CenterTeacher_Dashboard_Sotib olish")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
