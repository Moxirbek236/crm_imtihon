import { useState } from "react";
import { AlertCircle, Upload, FileSpreadsheet, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useUploadTeacherExcelMutation } from "@/features/teacher/teacherApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function TeacherExcelUploadDrawer() {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { branchId } = useAuth();
  const [uploadTeacherExcel, { isLoading: isUploading }] = useUploadTeacherExcelMutation();

  const handleOpen = () => setOpen(true);

  const handleClose = () => {
    setOpen(false);
    setFile(null);
    setErrorMessage(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Excel fayl formatini tekshirish
      const validExtensions = ['.xlsx', '.xls'];
      const fileName = selectedFile.name.toLowerCase();
      const isValidFile = validExtensions.some(ext => fileName.endsWith(ext));

      if (!isValidFile) {
        setErrorMessage("Faqat Excel fayllari (.xlsx, .xls) qabul qilinadi");
        setFile(null);
        return;
      }

      // Fayl hajmini tekshirish (10MB limit)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setErrorMessage("Fayl hajmi 10MB dan oshmasligi kerak");
        setFile(null);
        return;
      }

      setFile(selectedFile);
      setErrorMessage(null);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setErrorMessage("Excel faylni yuklang");
      toast.error("❌ Excel faylni yuklang");
      return;
    }

    try {
      setErrorMessage(null);

      const formData = new FormData();
      formData.append("file", file);

      await uploadTeacherExcel({ 
        branchId, 
        formData 
      }).unwrap();

      toast.success("✅ O'qituvchilar muvaffaqiyatli yuklandi");
      handleClose();
    } catch (error: any) {
      console.error("Excel yuklashda xatolik:", error);

      let message = "Xatolik yuz berdi";

      if (error?.data?.message) {
        if (Array.isArray(error.data.message)) {
          message = error.data.message.join(", ");
        } else {
          message = error.data.message;
        }
      } else if (error?.message) {
        message = error.message;
      }

      toast.error(`❌ ${message}`);
      setErrorMessage(message);
    }
  };

  return (
    <>
      {/* BUTTON */}
      <Button 
        className="flex items-center gap-2 bg-green-600 hover:bg-green-700" 
        onClick={handleOpen}
      >
        <Upload size={16} />
        Exceldan yuklash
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
        className={`fixed top-0 h-screen w-[400px] bg-white shadow-2xl z-50 transition-all duration-300 ${
          open ? "right-0" : "-right-[480px]"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* HEADER */}
          <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-start">
            <div>
              <h2 className="text-lg font-semibold">O'qituvchilarni Excel dan yuklash</h2>
              <p className="text-sm text-gray-600 mt-1">
                Excel fayldan o'qituvchilarni qo'shing
              </p>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          </div>

          {/* BODY */}
          <div className="p-6 flex-1 overflow-y-auto space-y-5">
            {/* FILE UPLOAD */}
            <div>
              <Label className="text-sm font-medium block mb-2">
                Excel faylni yuklang <span className="text-red-500">*</span>
              </Label>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                {!file ? (
                  <>
                    <div className="flex justify-center mb-3">
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                        <FileSpreadsheet size={24} className="text-green-600" />
                      </div>
                    </div>
                    <div className="text-sm mb-2">
                      <label className="text-green-600 font-semibold cursor-pointer hover:text-green-700">
                        Excel faylni yuklash
                        <Input
                          type="file"
                          accept=".xlsx, .xls"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <p className="text-xs text-gray-500">
                      .xlsx yoki .xls format (Max 10MB)
                    </p>
                  </>
                ) : (
                  <div className="relative">
                    <div className="p-4 rounded-lg bg-green-50 border border-green-200 flex items-center gap-3">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileSpreadsheet size={24} className="text-green-600" />
                      </div>

                      <div className="flex-1 text-left">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setFile(null);
                          setErrorMessage(null);
                        }}
                        className="text-red-500 hover:text-red-700 flex-shrink-0"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* INFO */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>Eslatma:</strong> Excel faylda quyidagi ustunlar bo'lishi kerak:
              </p>
              <ul className="text-xs text-blue-700 mt-2 ml-4 list-disc space-y-1">
                <li>Ism</li>
                <li>Familiya</li>
                <li>Email</li>
                <li>Telefon raqami</li>
              </ul>
            </div>

            {/* ERROR */}
            {errorMessage && (
              <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span className="break-words">{errorMessage}</span>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button 
              variant="outline" 
              onClick={handleClose}
              disabled={isUploading}
            >
              Bekor qilish
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!file || isUploading}
              className="bg-green-600 hover:bg-green-700"
            >
              {isUploading ? "Yuklanmoqda..." : "Yuklash"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}