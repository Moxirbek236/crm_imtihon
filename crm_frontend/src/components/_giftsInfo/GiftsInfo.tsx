import GiftsInfoHeader from "./GiftsInfoHeader";
import GiftsMore from "./GiftsMore";
import GiftsInfoStudent from "./GiftsInfoStudent";
import { useGetProductByIdQuery } from "@/features/gifts/giftApi";
import { useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function GiftsInfo() {
  const { giftId } = useParams();
  const { role } = useAuth();
  const { data, isLoading, isError } = useGetProductByIdQuery(Number(giftId), { skip: !giftId });

  const giftData = data?.data;
  const isStudent = role === "STUDENT" || role === "SCHOOL_STUDENT";

  return (
    <div className="px-6 min-vh-100 mb-4">
      <GiftsInfoHeader name={giftData?.name_uz || ""} />
      {isStudent ? (
        <GiftsInfoStudent giftData={giftData} isLoading={isLoading} />
      ) : (
        <GiftsMore giftData={giftData} />
      )}
    </div>
  );
}
