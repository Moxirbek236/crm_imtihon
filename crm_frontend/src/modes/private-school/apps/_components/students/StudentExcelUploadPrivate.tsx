import { useState } from "react";
import { AlertCircle } from "lucide-react";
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
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";

import { useUploadSchoolStudentsExcelMutation } from "@/features/student/studentApi";
import { useGetClassesByBranchQuery } from "@/features/classes/classApi";
import { useAuth } from "@/contexts/AuthContext";

export default function StudentExcelUploadPrivate() {
  const [open, setOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { branchId } = useAuth();

  const { data: classesResponse } = useGetClassesByBranchQuery(branchId, {
    skip: !branchId,
  });
  const classes = classesResponse?.data || [];

  const [uploadExcel, { isLoading }] = useUploadSchoolStudentsExcelMutation();

  const handleOpen = () => setOpen(true);

  const handleClose = () => {
    if (isLoading) return; // Yuklash jarayonida yopilmasin
    setOpen(false);
    setSelectedClassId(null);
    setFile(null);
  };

  const handleSubmit = async () => {
    if (!selectedClassId) {
      toast.error("Guruh tanlanmagan!");
      return;
    }

    if (!file) {
      toast.error("Excel fayl yuklanmagan!");
      return;
    }

    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      await uploadExcel({
        classId: selectedClassId,
        branchId: branchId,
        file: file,
      }).unwrap();

      toast.success("Excel muvaffaqiyatli yuklandi!");
      handleClose();
    } catch (error: any) {
      console.error("=== Excel Yuklash Xatosi ===");
      console.error("Full error:", error);
      console.error("error.status:", error?.status);
      console.error("error.data:", error?.data);
      console.error("==========================");

      let errorMsg = "";
      const status = error?.status || error?.data?.statusCode || error?.statusCode;

      // Extract field, value and message from various possible error structures
      let field = error?.field || error?.data?.field;
      let value = error?.value || error?.data?.value;
      let messageRaw = error?.message || error?.data?.message || "";

      // Handle array error payload
      if (Array.isArray(error?.data) && error.data.length > 0) {
        field = error.data[0]?.field || field;
        value = error.data[0]?.value || value;
        messageRaw = error.data[0]?.message || messageRaw;
      } else if (error?.data?.error && typeof error?.data?.error === 'object') {
        field = error.data.error.field || field;
        value = error.data.error.value || value;
        messageRaw = error.data.error.message || messageRaw;
      } else if (error?.error && typeof error?.error === 'object') {
        field = error.error.field || field;
        value = error.error.value || value;
        messageRaw = error.error.message || messageRaw;
      }

      const backendMessage = Array.isArray(messageRaw) ? messageRaw.join(", ") : messageRaw;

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

        const isEmail = field === "email" || backendMessage.toLowerCase().includes("email");
        const isPhone = field === "phone" || backendMessage.toLowerCase().includes("phone");
        const isLogin = field === "login" || backendMessage.toLowerCase().includes("login");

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
        Exceldan ma'lumot qo'shish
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
        className={`fixed top-0 h-screen w-[380px] bg-white shadow-2xl z-50 transition-all duration-300 ${open ? "right-0" : "-right-[480px]"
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
            {/* CLASS SELECT */}
            <div>
              <Label className="mb-2 block">Sinfni tanlang *</Label>
              <Select
                value={selectedClassId?.toString() ?? ""}
                onValueChange={(value) => setSelectedClassId(Number(value))}
                disabled={isLoading}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Sinfni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((item: any) => (
                    <SelectItem
                      key={item.classId}
                      value={item.classId.toString()}
                    >
                      {item.className} {item.description ? ` (${item.description})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* DOWNLOAD TEMPLATE */}
            <div>
              <Button
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = "/static/school-student-add-template.xlsx";
                  link.download = "school-student-add-template.xlsx";
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  toast.success("Shablon yuklab olindi!");
                }}
                variant="outline"
                className="w-full border-dashed text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
              >
                📥 Shablonni yuklab olish
              </Button>
            </div>

            {/* FILE UPLOAD */}
            <div>
              <Label className="mb-2 block">Faylni yuklash *</Label>

              <label
                htmlFor="excel-upload"
                className="flex items-center justify-center gap-2 w-full h-11 rounded-lg border border-dashed border-gray-300 cursor-pointer hover:bg-gray-50 transition text-gray-600"
              >
                📄 Excel faylni tanlash
              </label>
              <Input
                id="excel-upload"
                type="file"
                accept=".xlsx, .xls"
                className="hidden"
                disabled={isLoading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setFile(f);
                }}
              />

              {/* FILE CARD */}
              {file && (
                <div className="mt-3 p-4 rounded-xl border border-gray-200 bg-white flex flex-col gap-3 shadow-sm relative">
                  <div className="flex items-center gap-3">
                    {/* LEFT ICON (Green XLS) */}
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
                      <span className="text-green-700 font-bold text-sm">
                        XLS
                      </span>
                    </div>

                    {/* FILE NAME */}
                    <div className="flex-1 min-w-0 flex items-center justify-between">
                      <p className="text-[15px] font-medium text-gray-800 truncate pr-2">
                        {file.name}
                      </p>

                      {/* PROGRESS LOADER */}
                      {isLoading && (
                        <div className="shrink-0 flex items-center justify-center pl-2">
                          <div className="w-5 h-5 border-2 border-[#2E90FA] border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Info alert */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">Eslatma:</p>
                <p>
                  Excel fayl to'g'ri formatda bo'lishi kerak. Noto'g'ri
                  formatdagi fayllar xatolikka olib kelishi mumkin.
                </p>
              </div>
            </div>
            {errorMessage && (
              <div className="">
                {" "}
                <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start 		gap-2 mt-2">
                  <AlertCircle size={16} className="mt-\[2px]" /> {" "}
                  <span>{errorMessage}</span> {" "}
                </div>{" "}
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
              disabled={isLoading || !selectedClassId || !file}
            >
              {isLoading ? "Yuklanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
