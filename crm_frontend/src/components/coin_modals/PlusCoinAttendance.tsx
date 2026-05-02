import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, Plus, AlertCircle, RefreshCw } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { eduCoin } from "@/assets";
import PlusCoinSWG from "../svg/PlusCoin";
import { useCreateCoinMutation } from "@/features/coin-category/coinApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { plusCoinSchema, type PlusCoinForm } from "@/zodSchemas/coinSchema";
import { useGetPlusReasonsQuery } from "@/features/coin-category/coinReasonApi";
import CoinIconPlus from "../svg/CoinIconPlus";
import { useAuth } from "@/contexts/AuthContext";

export default function PlusCoinAttendance({
  id,
  type,
  groupId,
  subjectId, // 🟣 qo'shildi
  onSuccess,
  date,
  isOpen,
  onClose,
  icon,
}: {
  id: number | string;
  type: "teacher" | "student" | "user" | "schoolStudent";
  subjectId?: number; // 🟣 optional
  groupId?: number | string;
  onSuccess?: () => void;
  date: string;
  isOpen?: boolean;
  onClose?: () => void;
  icon?: React.ReactNode;
}) {
  // Local state only if not controlled
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = isOpen !== undefined;
  const open = isControlled ? isOpen : internalOpen;

  const [show, setShow] = useState(false);
  const [selectedMaxCoin, setSelectedMaxCoin] = useState<number | null>(null);
  const [coinOptions, setCoinOptions] = useState<number[]>([]);

  const user = useSelector((state: any) => state.user.profile);
  const { branchId } = useAuth();

  // Lazy loading: faqat modal ochilganda yuklanadi
  const { data, isLoading, isError, refetch } = useGetPlusReasonsQuery(branchId, {
    skip: !open || !branchId,
  });
  const reasons = data?.data || [];

  const [createCoin, { isLoading: isMutationLoading }] =
    useCreateCoinMutation();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<PlusCoinForm>({
    resolver: zodResolver(plusCoinSchema),
    defaultValues: {
      reasonId: 0,
      count: "",
    },
  });

  const handleOpen = () => {
    if (!isControlled) setInternalOpen(true);
    setTimeout(() => setShow(true), 10);
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
      if (isControlled && onClose) {
        onClose();
      } else {
        setInternalOpen(false);
      }
      reset();
      setSelectedMaxCoin(null);
      setCoinOptions([]);
    }, 300);
  };

  // Sync open state with animation
  useEffect(() => {
    if (open) {
      setTimeout(() => setShow(true), 10);
    } else {
      setShow(false);
    }
  }, [open]);

  // ESC bosilganda yopish
  useEffect(() => {
    const closeOnEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && handleClose();
    if (open) document.addEventListener("keydown", closeOnEsc);
    return () => document.removeEventListener("keydown", closeOnEsc);
  }, [open]);

  // Sabab tanlanganda max_coinni olish va 0 dan max_coin gacha select tayyorlash
  const handleReasonChange = (val: string) => {
    const selectedReason = reasons.find((r: any) => r.id === Number(val));
    if (selectedReason) {
      const maxCoin = selectedReason.max_coin;
      setSelectedMaxCoin(maxCoin);

      if (maxCoin <= 100) {
        // 1 dan max_coin gacha bo'lgan qiymatlar
        const options = Array.from({ length: maxCoin }, (_, i) => i + 1);
        setCoinOptions(options);
      } else {
        setCoinOptions([]);
      }

      // default qiymat — max_coin
      setValue("count", maxCoin.toString());
    }
  };

  // ✅ Submit
  const onSubmit = async (formData: PlusCoinForm) => {
    if (branchId === null) {
      alert("Filial tanlanmagan!");
      return;
    }

    try {
      let receiverField = "";
      switch (type) {
        case "teacher":
          receiverField = "receivedTeacherId";
          break;
        case "student":
          receiverField = "receivedStudentId";
          break;
        case "user":
          receiverField = "receivedUserId";
          break;
        case "schoolStudent":
          receiverField = "receivedSchoolStudentId";
          break;
        default:
          alert("Noto‘g‘ri type!");
          return;
      }

      const givenDate = date || new Date().toISOString().split("T")[0];
      const payload: any = {
        coinCategoryId: formData.reasonId,
        count: Number(formData.count),
        branchId,
        groupId: +groupId || null,
        givenDate: givenDate,
        [receiverField]: id,
      };

      if (user?.status === "PRIVATE" && subjectId) {
        payload.subjectId = subjectId;
      }

      await createCoin(payload).unwrap();
      handleClose();
      reset();
      toast.success("Coin muvaffaqiyatli qo'shildi!");
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error("Xato:", err);
      toast.error(err?.message || "Xatolik yuz berdi!");
    }
  };

  const selectedCount = watch("count");

  return (
    <>
      {!isControlled && (
        <button onClick={handleOpen} className="flex items-center justify-center">
          {icon || <CoinIconPlus />}
        </button>
      )}

      {open && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center ">
          {/* Overlay */}
          <div
            onClick={handleClose}
            className={`absolute inset-0 bg-black transition-opacity duration-300 ${show ? "opacity-40" : "opacity-0"
              }`}
          />

          {/* Modal */}
          <div
            className={`relative bg-white rounded-xl shadow-lg  max-[500px]:m-3 p-6 z-[9999] transform transition-all duration-300 ${show
              ? "opacity-100 scale-100 translate-y-0"
              : "opacity-0 scale-95 -translate-y-4"
              }`}>
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2">
                <img className="w-[50px]" src={eduCoin} alt="Foto" />
                <div>
                  <div className="flex items-center gap-1">
                    <h2 className="text-lg font-semibold">Coin berish</h2>
                    <PlusCoinSWG />
                  </div>
                  <p className="text-sm text-gray-500 text-left">
                    Coin berish sababini va miqdorini tanlang.
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Sabab tanlash */}
              <div>
                <label className="text-sm font-medium text-gray-700 block text-left mb-2">
                  Sababni tanlang
                </label>
                {isError ? (
                  <div className="flex items-center justify-between p-3 border border-red-200 rounded-lg bg-red-50">
                    <span className="text-sm text-red-600">Ma'lumot yuklanmadi</span>
                    <button
                      type="button"
                      onClick={() => refetch()}
                      className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 font-medium">
                      <RefreshCw size={14} />
                      Qayta yuklash
                    </button>
                  </div>
                ) : (
                  <Controller
                    control={control}
                    name="reasonId"
                    render={({ field }) => (
                      <Select
                        onValueChange={(val) => {
                          field.onChange(Number(val));
                          handleReasonChange(val);
                        }}
                        disabled={isLoading || isMutationLoading}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={isLoading ? "Yuklanmoqda..." : "Sababni tanlang"} />
                        </SelectTrigger>
                        <SelectContent>
                          {reasons.map((r: any) => (
                            <SelectItem key={r.id} value={r.id.toString()}>
                              {r.reason_uz} (+{r.max_coin})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                )}
                {errors.reasonId && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} /> {errors.reasonId.message}
                  </p>
                )}
              </div>

              {/* Miqdor tanlash (Select) */}
              {selectedMaxCoin !== null && (
                <div>
                  <label className="text-sm font-medium text-left  text-gray-700 block mb-2">
                    Coin miqdorini tanlang (0–{selectedMaxCoin})
                  </label>
                  <Controller
                    control={control}
                    name="count"
                    render={({ field }) => (
                      selectedMaxCoin !== null && selectedMaxCoin <= 100 ? (
                        <Select
                          onValueChange={(val) => field.onChange(val)}
                          value={field.value}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Coin miqdori" />
                          </SelectTrigger>
                          <SelectContent>
                            {coinOptions.map((num) => (
                              <SelectItem key={num} value={num.toString()}>
                                {num}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input
                          type="number"
                          placeholder="Coin miqdori"
                          {...field}
                          min={1}
                          max={selectedMaxCoin || undefined}
                          onChange={(e) => field.onChange(e.target.value)}
                          className="w-full"
                        />
                      )
                    )}
                  />
                  {errors.count && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <AlertCircle size={12} /> {errors.count.message}
                    </p>
                  )}
                </div>
              )}

              {/* Footer */}
              <div className="flex justify-end gap-3 pt-3">
                <Button
                  type="button"
                  onClick={handleClose}
                  variant="outline"
                  className="rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700  h-[44px] max-[500px]:w-auto hover:bg-gray-50">
                  Bekor qilish
                </Button>

                <Button
                  disabled={isMutationLoading}
                  type="submit"
                  className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px]  h-[44px] max-[500px]:w-auto bg-[#7F56D9]">
                  {`${isMutationLoading ? "Berilmoqda..." : "Berish"}`}
                </Button>
              </div>
            </form>
          </div>
        </div>, document.body
      )}
    </>
  );
}
