import React from "react";
import {
  X,
  User,
  Phone,
  BookOpen,
  GraduationCap,
  Banknote,
  Percent,
  Calendar,
  Clock,
  MessageSquare,
  Building,
  CreditCard,
  Hash,
} from "lucide-react";
import type { Debtor } from "@/features/payment/payment.types";
import { BASE_URL_FILE } from "@/lib/constants";
import { useTranslation } from "react-i18next";

interface DebtorViewModalProps {
  open: boolean;
  onClose: () => void;
  debtor: Debtor | null;
}

export default function DebtorViewModal({
  open,
  onClose,
  debtor,
}: DebtorViewModalProps) {
  if (!open || !debtor) return null;

  const formatCurrency = (amount: number | null | undefined): string => {
    if (amount === null || amount === undefined) return "0 so'm";
    const formatted = Math.abs(amount).toLocaleString("uz-UZ");
    const sign = amount < 0 ? "-" : "";
    return `${sign}${formatted} so'm`;
  };

  const { t } = useTranslation();

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return "-";
    const d = new Date(dateString);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 z-50 transition-opacity"
      />

      <div
        className={`fixed top-0 right-0 h-screen w-full sm:w-[500px] bg-white shadow-2xl z-[60] transition-transform duration-300 ease-out overflow-y-auto ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {t("DebtorViewModalQarzdorma'lumotlari")}
              </h2>
              <p className="text-sm text-gray-500">
                {t("DebtorViewModalBatafsilma'lumot")}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* User Basic Info Section */}
          <div className="bg-gray-50 rounded-md p-5 border border-gray-100">
            <div className="flex items-start gap-4">
              {debtor.photo ? (
                <img
                  src={`${BASE_URL_FILE}/${debtor.photo}`}
                  alt={debtor.fullname}
                  className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-white shadow-sm text-indigo-600">
                  <User size={28} />
                </div>
              )}

              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 tracking-tight">
                  {debtor.fullname}
                </h3>
                <div className="flex items-center text-gray-600 mt-1 gap-1.5">
                  <Phone size={14} className="text-gray-400" />
                  <span className="text-sm font-medium">
                    {debtor.phone || t("DebtorViewModalKiritilmagan")}
                  </span>
                </div>
                {debtor.id && (
                  <div className="flex items-center text-gray-500 mt-1 gap-1.5">
                    <Hash size={14} className="text-gray-400" />
                    <span className="text-xs">
                      {t("DebtorViewModalID")}: {debtor.id}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Academic Info */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              {t("DebtorViewModalTa'limma'lumotlari")}
            </h4>
            <div className="bg-white border text-sm border-gray-200 rounded-md divide-y divide-gray-200">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <Building size={16} className="text-blue-500" /> */}
                  <span>{t("DebtorViewModalGuruh")}</span>
                </div>
                <span className="font-medium text-gray-900">
                  {debtor.group?.name || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <BookOpen size={16} className="text-indigo-500" /> */}
                  <span>{t("DebtorViewModalKurs")}</span>
                </div>
                <span className="font-medium text-gray-900">
                  {debtor.course?.name || "-"}
                </span>
              </div>
            </div>
          </div>

          {/* Financial Info */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              {t("DebtorViewModalMoliyaviyma'lumotlar")}
            </h4>
            <div className="bg-white border text-sm border-gray-200 rounded-lg divide-y divide-gray-200">
              <div className="flex items-center justify-between p-4 bg-red-50/50">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <Banknote size={16} className="text-red-500" /> */}
                  <span className="font-semibold text-gray-800">
                    {t("DebtorViewModalUmumiyqarzmiqdori")}
                  </span>
                </div>
                <span className="font-bold text-red-600 text-lg">
                  {formatCurrency(debtor.totalDebt || debtor.debt)}
                </span>
              </div>

              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <Banknote size={16} className="text-orange-500" /> */}
                  <span>{t("DebtorViewModalJoriyoyqarzi")}</span>
                </div>
                <span className="font-medium text-gray-900">
                  {formatCurrency(debtor.monthDebt)}
                </span>
              </div>

              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <CreditCard size={16} className="text-orange-500" /> */}
                  <span>{t("DebtorViewModalDavrqarzdorligi")}</span>
                </div>
                <span className="font-medium text-gray-900">
                  {formatCurrency(debtor.periodDebt)}
                </span>
              </div>

              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <Banknote size={16} className="text-green-500" /> */}
                  <span>{t("DebtorViewModalKursaslnarxi")}</span>
                </div>
                <span className="font-medium text-gray-900">
                  {formatCurrency(debtor.course?.originalPrice)}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 bg-green-50/50">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <Banknote size={16} className="text-emerald-600" /> */}
                  <span>{t("DebtorViewModalKursTo'lovnarxi")}</span>
                </div>
                <span className="font-bold text-green-700">
                  {formatCurrency(debtor.course?.finalPrice)}
                </span>
              </div>

              {debtor.discount && (
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-2.5 text-gray-600">
                    <Percent size={16} className="text-purple-500" />
                    <span>{t("DebtorViewModalChegirma")}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-medium text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md text-xs">
                      {debtor.discount.type === "FIXED"
                        ? t("DebtorViewModalQat'iy summa")
                        : t("DebtorViewModalFoiz")}
                    </span>
                    <span className="font-semibold text-gray-900 mt-1">
                      {debtor.discount.type === "FIXED"
                        ? formatCurrency(debtor.discount.value)
                        : `${debtor.discount.value}%`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Metadata */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Qo'shimcha ma'lumotlar
            </h4>
            <div className="bg-white border text-sm border-gray-200 rounded-md divide-y divide-gray-200">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <Calendar size={16} className="text-sky-500" /> */}
                  <span>To'lov oyi</span>
                </div>
                <span className="font-medium text-gray-900 capitalize">
                  {debtor.month?.name_uz || "-"}
                </span>
              </div>

              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <Clock size={16} className="text-gray-400" /> */}
                  <span>Yaratilgan sana</span>
                </div>
                <span className="font-medium text-gray-900">
                  {formatDate(debtor.createdAt)}
                </span>
              </div>

              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2.5 text-gray-600">
                  {/* <GraduationCap size={16} className="text-purple-500" /> */}
                  <span>Ma'sul xodim</span>
                </div>
                <span className="font-medium bg-gray-100 px-2.5 py-1 rounded-sm text-gray-700 text-xs border border-gray-200">
                  {typeof debtor.user === "string"
                    ? debtor.user
                    : debtor.user?.name || "System"}
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-2.5 text-gray-600 mb-2">
                  {/* <MessageSquare size={16} className="text-amber-500" /> */}
                  <span>Izoh</span>
                </div>
                <p className="text-sm text-gray-700 bg-gray-100 p-4 rounded-lg border border-gray-200 leading-relaxed min-h-[60px]">
                  {debtor.description || "Izoh mavjud emas"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer spacing */}
        <div className="h-safe pb-8"></div>
      </div>
    </>
  );
}
