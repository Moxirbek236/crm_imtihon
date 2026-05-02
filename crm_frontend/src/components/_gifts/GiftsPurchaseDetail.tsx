import Navbar from "@/components/common/Navbar";
import HistoryPurchase from "./HistoryPurchase";
import GiftsHeaderList from "./GifsHeaderPurchase";
import {
  useGetProductByIdQuery,
  useGetPurchasedProductQuery,
} from "@/features/gifts/giftApi";
import { useParams, useSearchParams } from "react-router-dom";

export default function GiftsPurchaseDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role");
  const buyerIdParam = searchParams.get("buyerId");
  const purchaseId = searchParams.get("purchaseId");

  // Validate params - check for "undefined" string and actual values
  const isValidBuyerId = buyerIdParam && buyerIdParam !== "undefined" && buyerIdParam !== "null" && !isNaN(Number(buyerIdParam));
  const isValidRole = roleParam && roleParam !== "undefined" && roleParam !== "null" && ["ADMIN", "TEACHER", "STUDENT", "SCHOOL_STUDENT"].includes(roleParam);

  const {
    data: productData,
    isLoading,
    isError,
    refetch,
  } = useGetPurchasedProductQuery(
    { id: Number(buyerIdParam), role: roleParam || "STUDENT" },
    { skip: !isValidBuyerId || !isValidRole }
  );

  const {
    data,
    isLoading: giftLoading,
    isError: giftError,
    refetch: giftRefetch,
  } = useGetProductByIdQuery(Number(id), { skip: !id });

  const giftData = data?.data;
  // Support both response structures:
  // New: { result: { data: { buyer, purchases } } }
  // Old: { data: { buyer, purchases } }
  const buyer = productData?.result?.data?.buyer || productData?.data?.buyer;
  const purchases = productData?.result?.data?.purchases || productData?.data?.purchases || [];

  // URL dan kelgan purchaseId ga mos kelgan xaridni topish
  const currentPurchase = purchases.find(
    (p: any) => p.id === Number(purchaseId)
  );
  const currentPurchaseStatus = currentPurchase?.status || "PADDING";

  return (
    <div className="p-4 sm:p-6 min-vh-100 w-full max-w-full overflow-x-hidden">
      <GiftsHeaderList name={"Airpods"} status={currentPurchaseStatus} />
      <HistoryPurchase
        giftData={giftData}
        buyer={buyer}
        purchases={purchases}
      />
    </div>
  );
}
