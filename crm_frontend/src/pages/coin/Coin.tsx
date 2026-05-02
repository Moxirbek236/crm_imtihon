import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import CoinCalculation from "../../components/_coin/CoinCalculation";
import CoinHistory from "../../components/_coin/CoinHistory";
import CoinRatingTable from "../../components/_coin/CoinRatingTable";
import { useTranslation } from "react-i18next";

export default function Coin() {
  const { t } = useTranslation();
  const coinTabs = [
    { value: "Reyting", label: t("CoinCoinReyting") },
    { value: "Coin xisoblash", label: t("CoinCoinxisoblash") },
    { value: "Coinlar tarixi", label: t("CoinCoinlarTarixi") },
  ];

  return (
    <div className="bg-white rounded-[10px] p-4 sm:p-[24px] shadow-sm">
      <h1 className="text-2xl font-bold mb-4">{t("CoinCoinSahifasi")}</h1>

      <Tabs defaultValue="Reyting" className="w-full">
        <TabsList className="flex bg-[#F9FAFB] border border-[#EAECF0] rounded-[8px] w-full sm:w-fit p-[6px] overflow-x-auto whitespace-nowrap scrollbar-hide">
          {coinTabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="text-[#344054] font-nunito text-[14px] sm:text-[16px] font-semibold px-[12px] py-[8px] rounded-[6px] data-[state=active]:shadow-sm"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="mt-6">
          <TabsContent value="Reyting">
            <CoinRatingTable />
          </TabsContent>

          <TabsContent value="Coin xisoblash">
            <CoinCalculation />
          </TabsContent>

          <TabsContent value="Coinlar tarixi">
            <CoinHistory />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
