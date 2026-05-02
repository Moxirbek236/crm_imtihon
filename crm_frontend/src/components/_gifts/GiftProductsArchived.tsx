import { useEffect, useRef, useState } from "react";
import { eduCoin } from "@/assets";
import { BASE_URL_FILE } from "@/lib/constants";
import {
  useGetAllProductsQuery,
  useDeleteProductMutation,
} from "@/features/gifts/giftApi";

import DeleteGiftModal from "./DeleteGiftModal";

import { Eye, MoreVertical } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import GiftUpdate from "./GIftUpdate";
import { useCounterStore } from "@/zustandStore/store";
import { useAuth } from "@/contexts/AuthContext";

export default function GiftProductsArchived({
  selectedCategoryId,
}: {
  selectedCategoryId?: number;
}) {
  const { branchId, role, status } = useAuth()
  const { count } = useCounterStore();
  const { data, isLoading, isError, refetch } = useGetAllProductsQuery({
    role: role as "TEACHER" | "CREATOR",
    status: "INACTIVE",
  });
  const [deleteProduct] = useDeleteProductMutation();
  const products = data?.data || [];

  // 🔹 Filterlash
  const filteredProducts = selectedCategoryId
    ? products.filter((p) => p.productCategoryId === selectedCategoryId)
    : products;

  // 🔹 Modal holatlari
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // 🔹 Tashqariga bosilganda menyuni yopish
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
    refetch();
  }, [count]);

  if (isLoading)
    return <p className="text-center text-gray-500">Yuklanmoqda...</p>;
  if (isError) return <p className="text-center">Ma’lumotlar topilmadi</p>;

  return (
    <div className="flex flex-wrap justify-start gap-6">
      {filteredProducts.map((gift) => (
        <Card
          key={gift.id}
          className="relative rounded-xl min-w-[300px] max-w-[350px] shadow-sm border">
          <CardHeader className="pb-0">
            <div className="relative">
              <img
                src={gift.img ? `${BASE_URL_FILE}/${gift.img}` : eduCoin}
                alt={gift.name_uz}
                className="w-full h-[160px] rounded-lg object-cover"
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-3 mt-3 relative">
            <CardTitle className="text-base font-semibold min-h-[50px]">
              {gift.name_uz}
            </CardTitle>

            <p className="text-sm text-gray-600 min-h-[40px] line-clamp-2">
              {gift.description_uz}
            </p>

            {/* 🔹 "..." menyu tugmasi */}
            <div className="absolute -top-1 right-2" ref={menuRef}>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedProduct(
                    selectedProduct?.id === gift.id ? null : gift
                  );
                }}>
                <MoreVertical className="w-5 h-5 text-gray-600" />
              </Button>

              {selectedProduct?.id === gift.id && (
                <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-md z-20">
                  <Link
                    to={`/gifts/${gift.id}`}
                    className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50">
                    <Eye size={16} className="text-gray-500" />
                    Ko‘rish
                  </Link>

                  <div className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50">
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 mt-3">
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg flex-1">
                <img src={eduCoin} alt="" className="w-[22px] h-[22px]" />
                <span className="font-semibold text-gray-900">
                  {gift.price}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-gray-50 px-3 py-2 rounded-lg text-sm text-gray-600">
                <span>{gift.amount}</span>
                <span className="text-gray-400">dona</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* 🔹 Hech narsa topilmasa */}
      {filteredProducts.length === 0 && (
        <p className="col-span-full text-center text-gray-500">
          Arxivlangan sovg'alar topilmadi
        </p>
      )}
    </div>
  );
}
