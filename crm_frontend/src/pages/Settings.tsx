import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CommonHeader from "../components/common/CommonHeader";
import {
  useGetSettingsQuery,
  useUpdateSettingsMutation,
} from "@/features/settings/settingsApi";
import { useGetPlusReasonsQuery } from "@/features/coin-category/coinReasonApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface SettingsFormData {
  title: string;
  brandName: string;
  description: string;
  plusCoin: string;
  minusCoin: string;
  attendanceCoin: string;
  attendanceCoinCategoyId: string;
  hasPayment: boolean;
}

export default function Settings() {
  const { branchId, user } = useAuth();
  const navigate = useNavigate();
  const [settingsData, setSettingsData] = useState<SettingsFormData>({
    title: "",
    brandName: "",
    description: "",
    plusCoin: "0",
    minusCoin: "0",
    attendanceCoin: "0",
    attendanceCoinCategoyId: "",
    hasPayment: true,
  });
  const [settingsId, setSettingsId] = useState<string>("");

  const [updateSettings, { isLoading }] = useUpdateSettingsMutation();
  const {
    data: settingsResponse,
    isFetching,
    refetch,
  } = useGetSettingsQuery(branchId, {
    skip: !branchId,
  });

  const { data: plusReasonsData } = useGetPlusReasonsQuery(branchId, {
    skip: !branchId,
  });
  const plusReasons = plusReasonsData?.data || [];

  // API dan kelgan ma'lumotlarni formga yuklash
  useEffect(() => {
    if (settingsResponse?.data?.length > 0) {
      const latestSettings =
        settingsResponse.data[settingsResponse.data.length - 1];

      setSettingsId(latestSettings.id || "");
      setSettingsData({
        title: latestSettings.title || "",
        brandName: latestSettings.brandName || "",
        description: latestSettings.description || "",
        plusCoin: String(latestSettings.plusCoin || 0),
        minusCoin: String(latestSettings.minusCoin || 0),
        attendanceCoin: String(latestSettings.attendanceCoin || 0),
        attendanceCoinCategoyId: latestSettings.attendanceCoinCategoyId
          ? String(latestSettings.attendanceCoinCategoyId)
          : "",
        hasPayment: latestSettings.hasPayment ?? true,
      });
    }
  }, [settingsResponse]);

  const handleSettingsChange = (
    field: keyof SettingsFormData,
    value: string | boolean,
  ) => {
    setSettingsData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCategoryChange = (categoryId: string) => {
    const selected = plusReasons.find((r: any) => String(r.id) === categoryId);
    setSettingsData((prev) => ({
      ...prev,
      attendanceCoinCategoyId: categoryId,
      // If a category is selected, sync attendanceCoin with its max_coin
      ...(selected ? { attendanceCoin: String(selected.max_coin) } : {}),
    }));
  };

  const handleSettingsCancel = () => {
    if (settingsResponse?.data?.length > 0) {
      const latestSettings =
        settingsResponse.data[settingsResponse.data.length - 1];
      setSettingsData({
        title: latestSettings.title || "",
        brandName: latestSettings.brandName || "",
        description: latestSettings.description || "",
        plusCoin: String(latestSettings.plusCoin || 0),
        minusCoin: String(latestSettings.minusCoin || 0),
        attendanceCoin: String(latestSettings.attendanceCoin || 0),
        attendanceCoinCategoyId: latestSettings.attendanceCoinCategoyId
          ? String(latestSettings.attendanceCoinCategoyId)
          : "",
        hasPayment: latestSettings.hasPayment ?? true,
      });
    } else {
      setSettingsData({
        title: "",
        brandName: "",
        description: "",
        plusCoin: "0",
        minusCoin: "0",
        attendanceCoin: "0",
        attendanceCoinCategoyId: "",
        hasPayment: true,
      });
    }
    toast.info("O'zgarishlar bekor qilindi");
  };

  const handleSettingsSave = async () => {
    if (!settingsData.title.trim()) {
      toast.error("Title maydonini to'ldiring");
      return;
    }

    if (!settingsData.brandName.trim()) {
      toast.error("Brand Name maydonini to'ldiring");
      return;
    }

    if (!settingsId) {
      toast.error("Settings ID topilmadi");
      return;
    }

    try {
      const result = await updateSettings({
        id: +settingsId,
        body: {
          title: settingsData.title.trim(),
          brandName: settingsData.brandName.trim(),
          description: settingsData.description.trim(),
          plusCoin: Number(settingsData.plusCoin) || 0,
          minusCoin: Number(settingsData.minusCoin) || 0,
          attendanceCoin: Number(settingsData.attendanceCoin) || 0,
          attendanceCoinCategoyId: settingsData.attendanceCoinCategoyId
            ? Number(settingsData.attendanceCoinCategoyId)
            : undefined,
          hasPayment: settingsData.hasPayment,
        },
      }).unwrap();

      toast.success(result.message || "Sozlamalar muvaffaqiyatli saqlandi");
      navigate("/");
      refetch();
    } catch (error: any) {
      const message =
        error?.data?.message ||
        error?.message ||
        "Sozlamalarni saqlashda xatolik yuz berdi";
      toast.error(message);
      console.error("Settings Save Error:", error);
    }
  };

  if (isFetching && !settingsResponse) {
    return (
      <div className="px-6 min-h-screen">
        <CommonHeader
          title={"Sozlamalar"}
          desc={"Tizim sozlamalarini boshqaring va yangilang."}
        />
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">Yuklanmoqda...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 min-h-screen">
      <CommonHeader
        title={"Sozlamalar"}
        desc={"Tizim sozlamalarini boshqaring va yangilang."}
      />

      <div className="py-6">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-xl font-semibold mb-6">Tizim sozlamalari</h2>
            <div className="space-y-6">
              {/* Title & Brand */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={settingsData.title}
                    onChange={(e) =>
                      handleSettingsChange("title", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Masalan: CRM Tizimi"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brand Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={settingsData.brandName}
                    onChange={(e) =>
                      handleSettingsChange("brandName", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Masalan: MyCompany"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className=" text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={settingsData.description}
                  onChange={(e) =>
                    handleSettingsChange("description", e.target.value)
                  }
                  placeholder="Tizim haqida qisqacha ma'lumot kiriting..."
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Tizim haqida qisqacha ta'rif bering
                </p>
              </div>

              {/* Coin Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maksimum + coin
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settingsData.plusCoin}
                    onChange={(e) =>
                      handleSettingsChange("plusCoin", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maksimum - coin
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settingsData.minusCoin}
                    onChange={(e) =>
                      handleSettingsChange("minusCoin", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Avtomatik coin (Davomat u-n)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settingsData.attendanceCoin}
                    onChange={(e) =>
                      handleSettingsChange("attendanceCoin", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Davomat coin uchun sabab (Kategoriya)
                  </label>
                  <select
                    value={settingsData.attendanceCoinCategoyId}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                  >
                    <option value="">Tanlang...</option>
                    {plusReasons.map((reason: any) => (
                      <option key={reason.id} value={reason.id}>
                        {reason.reason_uz} (+{reason.max_coin})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Gift Settings */}
              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="space-y-0.5">
                    <Label
                      className="text-base font-semibold text-gray-900 cursor-pointer"
                      htmlFor="has-payment"
                    >
                      Student qarzi bo'lsa sovg'a ololmasligi kerak
                    </Label>
                    <p className="text-sm text-gray-500">
                      Bu yoqilgan bo'lsa, qarzdor talabalar sovg'a sotib ola
                      olmaydi
                    </p>
                  </div>
                  <Switch
                    id="has-payment"
                    checked={settingsData.hasPayment}
                    onCheckedChange={(checked) =>
                      handleSettingsChange("hasPayment", checked)
                    }
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={handleSettingsCancel}
                disabled={isLoading}
                className="px-5 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Bekor qilish
              </button>
              <button
                onClick={handleSettingsSave}
                disabled={isLoading || isFetching}
                className="px-5 py-2 bg-[#7F56D9] text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
