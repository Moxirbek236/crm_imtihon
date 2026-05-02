import { useState } from "react";
import { AlertCircle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useUploadExcelMutation } from "@/features/student/studentApi";
import { useGetAllGroupsQuery } from "@/features/group/groupApi";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

export default function StudentExcelUploadCenter() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { role, branchId: userBranchId } = useAuth();
  const selectedBranchId = userBranchId; // yoki Redux'dan olsangiz ham bo'ladi

  const activeBranchId = role === "TEACHER" ? userBranchId : selectedBranchId;

  // Guruhlarni olish (faqat modal ochilganda va ACTIVE statusdagi)
  const { data: groupsResponse } = useGetAllGroupsQuery(
    {
      branchId: activeBranchId,
      status: "ACTIVE",
      limit: 1000,
    },
    { skip: !activeBranchId || !open },
  );
  const groups = groupsResponse?.data || [];
  const [fileInputKey, setFileInputKey] = useState(0);
  const [uploadExcel, { isLoading }] = useUploadExcelMutation();

  const handleOpen = () => setOpen(true);

  const handleClose = () => {
    if (isLoading) return;
    setFileInputKey((prev) => prev + 1);
    setOpen(false);
    setSelectedGroupId(null);
    setFile(null);
    setErrorMessage(null);
  };

  const handleDownloadTemplate = () => {
    const link = document.createElement("a");
    link.href = "/static/student-template.xlsx";
    link.download = "Template.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Shablon yuklab olindi!");
  };

  const handleSubmit = async () => {
    if (!selectedGroupId) {
      toast.error("Guruh tanlanmagan!");
      return;
    }

    if (!file) {
      toast.error("Excel fayl yuklanmagan!");
      return;
    }

    try {
      setErrorMessage(null);

      // FormData yaratish
      const formData = new FormData();
      formData.append("groupId", selectedGroupId.toString());
      formData.append("branchId", activeBranchId.toString());
      formData.append("file", file);

      await uploadExcel(formData).unwrap();

      toast.success("Excel muvaffaqiyatli yuklandi!");
      handleClose();
    } catch (error: any) {
      console.error("=== Excel Yuklash Xatosi ===");
      console.error("Full error:", error);
      console.error("error.status:", error?.status);
      console.error("error.data:", error?.data);
      console.error("==========================");

      let errorMsg = "";
      const status =
        error?.status || error?.data?.statusCode || error?.statusCode;

      // Extract field, value and message from various possible error structures
      let field = error?.field || error?.data?.field;
      let value = error?.value || error?.data?.value;
      let messageRaw = error?.message || error?.data?.message || "";

      // Handle array error payload
      if (Array.isArray(error?.data) && error.data.length > 0) {
        field = error.data[0]?.field || field;
        value = error.data[0]?.value || value;
        messageRaw = error.data[0]?.message || messageRaw;
      } else if (error?.data?.error && typeof error?.data?.error === "object") {
        field = error.data.error.field || field;
        value = error.data.error.value || value;
        messageRaw = error.data.error.message || messageRaw;
      } else if (error?.error && typeof error?.error === "object") {
        field = error.error.field || field;
        value = error.error.value || value;
        messageRaw = error.error.message || messageRaw;
      }

      const backendMessage = Array.isArray(messageRaw)
        ? messageRaw.join(", ")
        : messageRaw;

      // Check if it's a duplicate error (409 or message contains "already exists" or "duplicate")
      const isDuplicateError =
        status === 409 ||
        backendMessage.toLowerCase().includes("already exists") ||
        backendMessage.toLowerCase().includes("already exist") ||
        backendMessage.toLowerCase().includes("duplicate");

      if (isDuplicateError) {
        // Use value if present, otherwise try to extract phone number from message
        const phoneMatch = backendMessage.match(/(\d{9,12})/);
        const extractedValue = value || (phoneMatch ? phoneMatch[0] : "");

        const isEmail =
          field === "email" || backendMessage.toLowerCase().includes("email");
        const isPhone =
          field === "phone" || backendMessage.toLowerCase().includes("phone");
        const isLogin =
          field === "login" || backendMessage.toLowerCase().includes("login");

        if (isEmail) {
          errorMsg = `Email manzil allaqachon mavjud: ${extractedValue}`;
        } else if (isPhone) {
          errorMsg = `Telefon raqam allaqachon mavjud: ${extractedValue}`;
        } else if (isLogin) {
          errorMsg = `Login allaqachon mavjud: ${extractedValue}`;
        } else {
          errorMsg = `${backendMessage}${extractedValue ? ` (${extractedValue})` : ""}`;
        }
      }
      // 400 Bad Request
      else if (status === 400) {
        if (
          backendMessage.toLowerCase().includes("invalid") ||
          backendMessage.toLowerCase().includes("format")
        ) {
          errorMsg = "Noto'g'ri formatdagi ma'lumot. Excel faylni tekshiring.";
        } else if (backendMessage.toLowerCase().includes("required")) {
          errorMsg = "Majburiy maydonlar to'ldirilmagan";
        } else {
          errorMsg = "Noto'g'ri ma'lumot. Excel faylni tekshiring.";
        }
      }
      // 500 Server Error
      else if (status === 500) {
        errorMsg = "Server xatosi. Iltimos, qaytadan urinib ko'ring.";
      }
      // Network Error
      else if (backendMessage.toLowerCase().includes("network")) {
        errorMsg = "Internet aloqasi yo'q. Internetni tekshiring.";
      }
      // Other errors
      else {
        if (backendMessage.toLowerCase().includes("not found")) {
          errorMsg = "Ma'lumot topilmadi";
        } else if (backendMessage.toLowerCase().includes("unauthorized")) {
          errorMsg = "Sizda ruxsat yo'q. Qaytadan kiring.";
        } else if (backendMessage.toLowerCase().includes("forbidden")) {
          errorMsg = "Bu amalni bajarish taqiqlangan";
        } else {
          errorMsg = "Xatolik yuz berdi. Qaytadan urinib ko'ring.";
        }
      }

      toast.error(errorMsg);
      setErrorMessage(errorMsg);
    }
  };

  return (
    <>
      {/* BUTTON */}
      <Button className="flex items-center gap-2" onClick={handleOpen}>
        {t("StudentExelUploadCenterButton")}
      </Button>

      {/* OVERLAY */}
      {open && (
        <div
          onClick={handleClose}
          className="fixed inset-0 bg-black/20 z-40 backdrop-blur-sm"
        />
      )}

      {/* DRAWER */}
      <div
        className={`fixed top-0 h-screen w-[380px] bg-white shadow-2xl z-50 transition-all duration-300 ${
          open ? "right-0" : "-right-[480px]"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* HEADER */}
          <div className="px-6 pt-5 pb-4 border-b flex items-start justify-between">
            <h2 className="text-lg font-semibold">
              Talabani Excel dan qo'shish
            </h2>
            <button
              onClick={handleClose}
              disabled={isLoading}
              className="text-gray-500 hover:text-gray-700 text-2xl leading-none disabled:opacity-50"
            >
              ×
            </button>
          </div>

          {/* BODY */}
          <div className="p-6 flex-1 overflow-y-auto space-y-5">
            {/* INSTRUCTIONS */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4 space-y-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-purple-900">
                  <p className="font-semibold mb-2">Qo'llanma:</p>
                  <ol className="list-decimal list-inside space-y-1.5 text-purple-800">
                    <li>
                      <strong>Shablonni yuklab olish</strong> tugmasini bosing
                    </li>
                    <li>
                      Yuklab olingan Excel faylga o'quvchilar ma'lumotlarini
                      joylang
                    </li>
                    <li>
                      <span className="text-red-600 font-medium">Eslatma:</span>{" "}
                      Jadvalga yozishda formuladan foydalanmang, qanday formatda
                      ko'rsatilgan bo'lsa, shunday kiriting!
                    </li>
                    <li>
                      Tayyorlangan faylni yuklashdan oldin guruhni tanlang
                    </li>
                    <li>
                      <strong>Faylni yuklash</strong> tugmasini bosing. Tayyor!
                    </li>
                  </ol>
                </div>
              </div>

              {/* Download Template Button */}
              <Button
                onClick={handleDownloadTemplate}
                variant="outline"
                className="w-full bg-white hover:bg-purple-50 border-purple-300 text-purple-700 font-medium"
              >
                <Download size={18} className="mr-2" />
                Shablonni yuklab olish
              </Button>
            </div>

            {/* GROUP SELECT */}
            <div>
              <Label className="mb-2 block">Guruhni tanlang *</Label>
              <Select
                value={selectedGroupId?.toString() ?? ""}
                onValueChange={(value) => setSelectedGroupId(Number(value))}
                disabled={isLoading}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Guruhni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {groups.map((group: any) => (
                    <SelectItem key={group.id} value={group.id.toString()}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* FILE UPLOAD */}
            <div>
              <Label className="mb-2 block">Faylni yuklash *</Label>

              <Input
                key={fileInputKey}
                type="file"
                accept=".xlsx, .xls"
                disabled={isLoading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setFile(f);
                    setErrorMessage(null);
                  }
                }}
              />

              {/* FILE CARD */}
              {file && (
                <div className="mt-3 p-4 rounded-xl border border-gray-200 bg-white flex items-center gap-3 shadow-sm">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-700 font-bold text-sm">
                      XLS
                    </span>
                  </div>

                  <div className="flex-1">
                    <p className="text-[15px] font-medium text-gray-800 truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {isLoading ? " Yuklanmoqda..." : " Tayyor"}
                    </p>
                  </div>

                  {isLoading && (
                    <div className="flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Info alert */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">E'tibor bering:</p>
                <p>
                  Excel fayl to'g'ri formatda bo'lishi kerak. Shablon asosida
                  to'ldiring!
                </p>
              </div>
            </div>

            {/* Error message */}
            {errorMessage && (
              <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2">
                <AlertCircle size={16} className="mt-[2px] flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="px-6 py-4 border-t flex items-center justify-end gap-3">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Bekor qilish
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isLoading || !selectedGroupId || !file}
            >
              {isLoading ? "Yuklanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
