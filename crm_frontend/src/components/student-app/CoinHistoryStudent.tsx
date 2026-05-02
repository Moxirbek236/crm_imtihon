import CoinHistoryLeft from "./CoinHistoryLeft";
import CoinHistoryRatingRight from "./CoinHistoryRatingRight";
import { useTranslation } from "react-i18next";

export default function CoinHistoryStudent() {
  const { t } = useTranslation();
  return (
    <div className="px-2 sm:px-6 w-full max-w-full min-w-0 overflow-hidden">
      <div className="mt-4">
        <h1 className="md:text-[30px] text-[24px] font-semibold">{t("Reyting")}</h1>
        <p className="text-[#475467] text-[16px] break-words">
          {t("Reytingni ko'ring, siz ham reytingda yuqori o'rinlarga chiqa olasiz!")}
        </p>
      </div>

      <div className="mx-auto my-6 w-full max-w-full min-w-0 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start w-full max-w-full min-w-0">
          {/* Left side - Profile Card (1/3 width) */}
          <div className="lg:col-span-2 w-full min-w-0 max-w-full overflow-hidden">
            <CoinHistoryLeft />
          </div>

          {/* Right side - Ratings Table (2/3 width) */}
          <div className="lg:col-span-2 col-span-1 w-full min-w-0 max-w-full overflow-hidden">
            <CoinHistoryRatingRight />
          </div>
        </div>
      </div>
    </div>
  );
}
