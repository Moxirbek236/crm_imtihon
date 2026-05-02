import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Coins } from "lucide-react";
import { eduCoin } from "@/assets";
import { useTranslation } from "react-i18next";

interface CoinCategory {
  id: number;
  name: string;
  coin: number;
  type: string;
}

interface ProductData {
  id: number;
  price: number;
  coin: number;
  duration: number;
}

export default function CoinCalculation() {
  const { t } = useTranslation();
  const [totalCoin, setTotalCoin] = useState<number | "">("");
  const [studentAmount, setStudentAmount] = useState<number | "">("");
  const [calculated, setCalculated] = useState<ProductData[]>([]);
  const [coinValue, setCoinValue] = useState<number | null>(null);

  const coinCategories: CoinCategory[] = [
    { id: 1, name: "Uyga vazifa bajarilgan", coin: 5, type: "Ustoz" },
    { id: 2, name: "Darsda faol qatnashdi", coin: 5, type: "Ustoz" },
    { id: 3, name: "Oylik imtihonni topshirdi", coin: 10, type: "Ustoz" },
    { id: 4, name: "5-sanagacha to'lov qildi", coin: 10, type: "Admin" },
    {
      id: 5,
      name: "Do'stini taklif qildi va do'sti to'lov qildi",
      coin: 100,
      type: "Admin",
    },
    { id: 6, name: "Oylik musobaqada faol qatnashdi", coin: 10, type: "Ustoz" },
    { id: 7, name: "Uyga vazifa bajarilmagan", coin: -5, type: "Ustoz" },
    { id: 8, name: "Darsga vaqtida kelmadi", coin: -3, type: "Ustoz" },
    { id: 9, name: "Darsga kelmadi", coin: -5, type: "Ustoz" },
    { id: 10, name: "Darsda gaplashib o'tirdi", coin: -5, type: "Ustoz" },
    { id: 11, name: "Darsda o'yin o'ynadi", coin: -5, type: "Ustoz" },
  ];

  const getTypeColor = (type: string) => {
    const colors = {
      Ustoz: { bg: "#ECFDF5", text: "#059669", border: "#D1FAE5" },
      Admin: { bg: "#FEF3F2", text: "#B42318", border: "#FECDCA" },
    };
    return colors[type as keyof typeof colors] || colors.Ustoz;
  };

  const handleCalculate = () => {
    if (!totalCoin || !studentAmount) return;

    // 1 ta coin qiymatini hisoblash
    const calculatedCoinValue = Math.round(studentAmount / totalCoin);
    setCoinValue(calculatedCoinValue);

    // Mahsulotlar narxlari (so'mda)
    const productPrices = [
      20000, 30000, 50000, 75000, 100000, 200000, 250000, 300000, 500000,
      1000000, 3000000, 5000000, 10000000,
    ];

    // Har bir mahsulot uchun coin va muddat hisoblash
    const calculatedData: ProductData[] = productPrices.map((price, index) => {
      const coinNeeded = Math.round(price / calculatedCoinValue);
      const monthsNeeded = Number((coinNeeded / totalCoin).toFixed(1));

      return {
        id: index + 1,
        price: price,
        coin: coinNeeded,
        duration: monthsNeeded,
      };
    });

    setCalculated(calculatedData);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left side */}
      <div className="bg-gray-50 rounded-xl p-5">
        <h2 className="text-lg font-semibold mb-4">
          {t("CoinCalculationMahsulotlaruchuncoinhisoblash")}
        </h2>

        {/* Inputs */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 mb-6">
          <div className="w-full sm:w-auto flex-1">
            <label className="text-sm font-medium">
              {t("CoinCalculation1oydaumumiynechtacoinbermoqchisiz")}
            </label>
            <Input
              placeholder={t("CoinCalculationMasalan150")}
              type="number"
              value={totalCoin}
              onChange={(e) => setTotalCoin(Number(e.target.value))}
              className="mt-1 bg-white w-full"
            />
          </div>

          <div className="w-full sm:w-auto flex-1">
            <label className="text-sm font-medium">
              {t("CoinCalculation1taoquvchiumumiynechtacoinbermoqchisiz")}
            </label>
            <Input
              placeholder={t("CoinCalculationMasalan50000")}
              type="number"
              value={studentAmount}
              onChange={(e) => setStudentAmount(Number(e.target.value))}
              className="mt-1 bg-white w-full"
            />
          </div>

          <Button
            className="bg-purple-600 hover:bg-purple-700 w-full sm:w-auto"
            onClick={handleCalculate}
          >
            {t("CoinCalculationSinabko'rish")}
          </Button>
        </div>

        <h3 className="text-sm text-gray-600 mb-2 font-medium">
          {t("CoinCalculationTavsiya")}
        </h3>

        <div className="border rounded-lg overflow-x-auto bg-white mb-6">
          <table className="w-full text-sm min-w-[500px]">
            <thead className="bg-gray-50 border-b">
              <tr className="text-[11px] sm:text-sm text-gray-600">
                <th className="p-2 sm:p-3 text-left whitespace-nowrap">№</th>
                <th className="p-2 sm:p-3 text-left whitespace-nowrap">
                  {t("CoinCalculationCoinCategoriya")}
                </th>
                <th className="p-2 sm:p-3 text-left whitespace-nowrap">
                  {t("CoinCalculationSoni")}
                </th>
                <th className="p-2 sm:p-3 text-left whitespace-nowrap">
                  {t("CoinCalculationKimqo'shaoladi")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[11px] sm:text-sm">
              {coinCategories.map((item) => {
                const typeColor = getTypeColor(item.type);
                return (
                  <tr key={item.id}>
                    <td className="p-3 whitespace-nowrap">{item.id}</td>
                    <td className="p-3">{item.name}</td>
                    <td className="p-3 flex items-center gap-1.5 whitespace-nowrap">
                      <img src={eduCoin} className="w-5" alt="edu coin" />
                      <span
                        className={`font-medium ${
                          item.coin > 0 ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {item.coin > 0 ? `+${item.coin}` : item.coin}
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <Badge
                        style={{
                          backgroundColor: typeColor.bg,
                          color: typeColor.text,
                          borderColor: typeColor.border,
                        }}
                        className="border font-medium text-xs whitespace-nowrap"
                      >
                        {item.type}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right side */}
      <div className="bg-gray-50 rounded-xl p-5">
        {coinValue && (
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-100">
              <span className="text-purple-600 text-xs font-bold">i</span>
            </div>
            <h2 className="text-sm text-gray-700">
              {t("CoinCalculation1tcoinmiqdori")}{" "}
              <b>{coinValue.toLocaleString("uz-UZ")} so'm</b>
              {t("CoinCalculationdanto'g'rikelmoqdasunda")}
            </h2>
          </div>
        )}

        <div className="border rounded-lg overflow-hidden bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-3 text-left">№</th>
                <th className="p-3 text-left">
                  {t("CoinCalculationMahsulotnarxi")}
                </th>
                <th className="p-3 text-left">
                  {t("CoinCalculationCoinxisobida")}
                </th>
                <th className="p-3 text-left">
                  {t("CoinCalculationOyxisobida")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {calculated.length > 0 ? (
                calculated.map((item) => (
                  <tr key={item.id}>
                    <td className="p-3 whitespace-nowrap">{item.id}</td>
                    <td className="p-3 whitespace-nowrap">
                      {item.price.toLocaleString("uz-UZ")} so'm
                    </td>
                    <td className="p-3 flex items-center gap-1.5 whitespace-nowrap">
                      <img src={eduCoin} className="w-5" alt="edu coin" />
                      <span className="text-yellow-500 font-medium">
                        +{item.coin.toLocaleString("uz-UZ")}
                      </span>
                    </td>
                    <td className="p-3 text-gray-700 whitespace-nowrap">
                      {item.duration} oy
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center text-gray-500 py-4 text-sm"
                  >
                    {t("CoinCalculationHisoblashuchunqiymatkiriting")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-gray-400 text-center mt-3">
          EduCoin.uz © 2024-2025 — Developed by Islombek Baxromov
        </p>
      </div>
    </div>
  );
}
