import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import Plus from "../../svg/Plus";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { useCreateRoomMutation } from "@/features/room/roomApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { toast } from "sonner"; // ✅ shadcn sonner toast
import { roomSchema } from "@/zodSchemas/roomSchema";

type RoomFormData = z.infer<typeof roomSchema>;

export default function RoomCreate() {
  const [open, setOpen] = useState(false);
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [createRoom, { isLoading }] = useCreateRoomMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema),
    mode: "onChange",
  });

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    reset();
  };

  const onSubmit = async (values: RoomFormData) => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      await createRoom({
        name: values.name,
        capacity: Number(values.capacity),
        branchId: Number(branchId),
      }).unwrap();

      toast.success("Xona muvaffaqiyatli yaratildi!");
      handleClose();
    } catch (error: any) {
      console.error(" xato:", error);

      const message =
        error?.data?.message || error?.message || " xatolik yuz berdi";

      // Toast va form ichida chiqaramiz
      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <>
      {/* Tugma */}
      <Button
        onClick={handleOpen}
        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 h-10 rounded-lg"
      >
        <Plus color="white" />
        Xonani qo‘shish
      </Button>

      {/* Fon */}
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      {/* Modal */}
      <div
        className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[480px]"
        }`}
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col"
        >
          {/* Sarlavha */}
          <div className="px-6 pt-5 flex items-start justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Xonani qo‘shish
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700 text-xl leading-none"
            >
              ×
            </button>
          </div>

          {/* Form inputs */}
          <div className="p-6 flex-1 overflow-y-auto space-y-4">
            {/* Xona nomi */}
            <div>
              <Label htmlFor="name" className="block mb-2">
                Nomi <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Xona nomi"
                {...register("name")}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Sig‘imi */}
            <div>
              <Label htmlFor="capacity" className="block mb-2">
                Sig‘imi <span className="text-red-500">*</span>
              </Label>
              <Input
                id="capacity"
                type="number"
                placeholder="Masalan: 20"
                {...register("capacity")}
                className={errors.capacity ? "border-red-500" : ""}
              />
              {errors.capacity && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.capacity.message}
                </p>
              )}
            </div>
            {errorMessage && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle size={12} />
                {errorMessage}
              </p>
            )}
          </div>

          {/* Tugmalar */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="px-5 py-2.5 text-sm font-medium"
            >
              Bekor qilish
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 text-sm font-medium bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400"
            >
              {isLoading ? "Yaratilmoqda..." : "Saqlash"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
