// src/components/gifts/GiftInfoCard.tsx
import { NavLink } from "react-router-dom";
import { formatDate } from "@/lib/helpers/ui";
import { BASE_URL_FILE } from "@/lib/constants";
import { useTranslation } from "react-i18next";

interface ProductCategory {
  id: number;
  name_uz: string;
  name_ru?: string | null;
  name_en?: string | null;
}

interface ProductDetail {
  ProductCategory: ProductCategory;
}

interface ProductSell {
  id: number;
  status: string;
  deliverDate?: string | null;
}

interface GiftData {
  id: number;
  name_uz: string;
  description_uz: string;
  amount: number;
  price: number;
  img?: string;
  roles?: string[];
  status: string;
  ProductSell?: ProductSell[];
  productBranch?: { branchId: number }[];
  productDetails?: ProductDetail[];
  createdAt?: string;
}

interface GiftInfoCardProps {
  gift: GiftData;
  disableLink?: boolean;
}

export default function GiftInfoCard({ gift, disableLink = false }: any) {
  const categoryName =
    gift.productDetails?.[0]?.ProductCategory?.name_uz || "Noma’lum";
  const { t } = useTranslation();

  const imageSrc = gift.img
    ? `${BASE_URL_FILE}/${gift.img}`
    : "https://placehold.co/300x200";

  if (!gift || !gift.productDetails) {
    return (
      <div className="p-6 bg-white border rounded-xl text-gray-500 text-center">
        {t("GiftsInfoCardMa’lumotyuklanmoqda")}
      </div>
    );
  }

  return (
    <div>
      {!disableLink ? (
        <NavLink to={`/gifts/${gift.id}`}>
          <div className="bg-white border rounded-2xl overflow-hidden shadow-sm">
            <img
              src={imageSrc}
              alt={gift.name_uz}
              className="w-full h-[260px] object-cover"
            />
          </div>
        </NavLink>
      ) : (
        <div className="bg-white border rounded-2xl overflow-hidden shadow-sm">
          <img
            src={imageSrc}
            alt={gift.name_uz}
            className="w-full h-[260px] object-cover"
          />
        </div>
      )}

      <div className="bg-white border rounded-2xl overflow-hidden shadow-sm mt-[20px]">
        <div className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">
            {t("GiftsInfoCardSovg’ama’lumoti")}
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{t("GiftsInfoCardNomi")}</span>
              <span className="text-gray-900">{gift.name_uz}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">
                {t("GiftsInfoCardKategoriyasi")}
              </span>
              <span className="text-gray-900">{categoryName}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{t("GiftsInfoCardNarhi")}</span>
              <span className="text-gray-900">{gift.price} Coin</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{t("GiftsInfoCardMavjud")}</span>
              <span className="text-gray-900">{gift.amount}</span>
            </div>
            {gift.createdAt && (
              <div className="flex justify-between items-center">
                <span className="text-gray-600">
                  {t("GiftsInfoCardYaratilganSana")}
                </span>
                <span className="text-gray-900">
                  {formatDate(gift.createdAt)}
                </span>
              </div>
            )}
          </div>

          {gift.description_uz && (
            <div className="mt-4 pt-4 border-t">
              <span className="font-semibold text-gray-900 block mb-2 text-sm">
                {t("GiftsInfoCardTavsif")}
              </span>
              <p className="text-sm text-gray-600 leading-relaxed">
                {gift.description_uz}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
