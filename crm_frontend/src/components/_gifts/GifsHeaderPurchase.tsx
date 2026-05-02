import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useSubmitStatusProductMutation } from "@/features/gifts/giftApi";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

interface GiftsHeaderListProps {
  name: string;
  status?: string;
}

export default function GiftsHeaderList({
  name,
  status,
}: GiftsHeaderListProps) {
  const navigate = useNavigate();
  const purchaseId = new URLSearchParams(window.location.search).get(
    "purchaseId",
  );
  const { branchId } = useAuth();
  const { t } = useTranslation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadingButton, setLoadingButton] = useState<
    "SUBMITTED" | "REJECTED" | null
  >(null);

  const [submitStatusProduct] = useSubmitStatusProductMutation();

  const handleSubmit = async (status: "SUBMITTED" | "REJECTED") => {
    // Parse values to numbers
    const parsedPurchaseId = purchaseId ? Number(purchaseId) : null;
    const parsedBranchId = branchId ? Number(branchId) : null;

    setErrorMessage(null);
    setLoadingButton(status); // Faqat bosilgan button loading bo'lsin

    try {
      const res = await submitStatusProduct({
        status,
        purchaseId: parsedPurchaseId,
        branchId: parsedBranchId,
      }).unwrap();

      toast.success(
        status === "SUBMITTED"
          ? t("GiftsHeaderPurchaseSovg'atopshirildi")
          : t("GiftsHeaderPurchaseSovg'aradetildi"),
      );

      // /gifts sahifasiga o'tish
      navigate("/gifts");
    } catch (error: any) {
      console.error("Xato:", error);

      const message =
        error?.data?.message ||
        error?.message ||
        t("GiftsHeaderPurchaseXatolikyuzberdi");

      toast.error(message);
      setErrorMessage(message);
    } finally {
      setLoadingButton(null); // Loading holatini bekor qilish
    }
  };

  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 w-full">
      <div className="min-w-0 flex-1">
        <div className="flex items-center text-sm text-gray-500 mb-3 overflow-x-auto whitespace-nowrap pb-1 scrollbar-hide">
          <Link
            to="/"
            className="hover:text-gray-700 cursor-pointer flex-shrink-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
            >
              <path
                d="M5.66667 13.1663H12.3333M8.18141 1.30297L2.52949 5.6989C2.15168 5.99276 1.96278 6.13968 1.82669 6.32368C1.70614 6.48667 1.61633 6.67029 1.56169 6.86551C1.5 7.0859 1.5 7.32521 1.5 7.80384V13.833C1.5 14.7664 1.5 15.2331 1.68166 15.5896C1.84144 15.9032 2.09641 16.1582 2.41002 16.318C2.76654 16.4996 3.23325 16.4996 4.16667 16.4996H13.8333C14.7668 16.4996 15.2335 16.4996 15.59 16.318C15.9036 16.1582 16.1586 15.9032 16.3183 15.5896C16.5 15.2331 16.5 14.7664 16.5 13.833V7.80384C16.5 7.32521 16.5 7.0859 16.4383 6.86551C16.3837 6.67029 16.2939 6.48667 16.1733 6.32368C16.0372 6.13968 15.8483 5.99276 15.4705 5.69891L9.81859 1.30297C9.52582 1.07526 9.37943 0.9614 9.21779 0.917634C9.07516 0.879018 8.92484 0.879018 8.78221 0.917634C8.62057 0.9614 8.47418 1.07526 8.18141 1.30297Z"
                stroke="#667085"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>

          <span className="mx-2 text-gray-400 flex-shrink-0">›</span>
          <Link
            to="/gifts"
            className="hover:text-gray-700 cursor-pointer flex-shrink-0"
          >
            {t("GiftsHeaderPurchaseSovg'alar")}
          </Link>
          <span className="mx-2 text-gray-400 flex-shrink-0">›</span>
          <span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded-md flex-shrink-0">
            {name}
          </span>
        </div>

        <p className="text-sm text-gray-500 max-w-3xl">
          {t("GiftsHeaderPurchaseUshbusahifada")}
        </p>
      </div>

      {/* Tugmalarni faqat PADDING holatida ko'rsatish */}
      {status === "PADDING" && (
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Rad etish tugmasi - barcha hollarda ko'rinadi */}
          <Button
            disabled={loadingButton !== null}
            onClick={() => handleSubmit("REJECTED")}
            className="flex-1 sm:flex-initial bg-red-500 hover:bg-red-600 text-white rounded-lg px-5 disabled:opacity-50 disabled:cursor-not-allowed justify-center h-11"
          >
            {loadingButton === "REJECTED" ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 mr-2"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                {t("GiftsHeaderPurchaseYuklanmoqda")}
              </>
            ) : (
              <>
                {t("GiftsHeaderPurchaseRadetish")}{" "}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <path
                    d="M14.1663 5.83398L5.83301 14.1673M5.83301 5.83398L14.1663 14.1673"
                    stroke="white"
                    strokeWidth="1.66667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </>
            )}
          </Button>

          {/* Topshirish tugmasi - faqat PADDING holatida ko'rinadi */}
          {status === "PADDING" && (
            <Button
              disabled={loadingButton !== null}
              onClick={() => handleSubmit("SUBMITTED")}
              className="flex-1 sm:flex-initial bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-5 disabled:opacity-50 disabled:cursor-not-allowed justify-center h-11"
            >
              {loadingButton === "SUBMITTED" ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 mr-2"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  {t("GiftsHeaderPurchaseYuklanmoqda")}
                </>
              ) : (
                <>
                  {t("GiftsHeaderPurchaseTopshirish")}{" "}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="11"
                    viewBox="0 0 16 11"
                    fill="none"
                  >
                    <path
                      d="M14.6663 1L5.49967 10.1667L1.33301 6"
                      stroke="white"
                      strokeWidth="1.66667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </Button>
          )}
        </div>
      )}

      {/* Xatolik xabari */}
      {errorMessage && (
        <div className="w-full mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {errorMessage}
        </div>
      )}
    </div>
  );
}
