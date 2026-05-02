import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, Minus, AlertCircle, RefreshCw } from "lucide-react";
import { eduCoin } from "@/assets";
import MinusCoinSWG from "../svg/MinusCoin";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useCreateCoinMutation } from "@/features/coin-category/coinApi";
import { minusCoinSchema, type MinusCoinForm } from "@/zodSchemas/coinSchema";
import { useGetMinusReasonsQuery } from "@/features/coin-category/coinReasonApi";
import CoinIconMinus from "../svg/CoinIconMinus";
import { useAuth } from "@/contexts/AuthContext";

export default function MinusCoinAttendance({
  id,
  groupId,
  type,
  onSuccess,
  date,
  isOpen,
  onClose,
  icon,
}: {
  id: number | string;
  type: "teacher" | "student" | "user";
  groupId?: number | string;
  onSuccess?: () => void;
  date: string;
  isOpen?: boolean;
  onClose?: () => void;
  icon?: React.ReactNode;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = isOpen !== undefined;
  const open = isControlled ? isOpen : internalOpen;

  const [show, setShow] = useState(false);
  const [selectedMaxCoin, setSelectedMaxCoin] = useState<number | null>(null);

  const { branchId } = useAuth();

  // Lazy loading: faqat modal ochilganda yuklanadi
  const { data, isLoading, isError, refetch } = useGetMinusReasonsQuery(branchId, {
    skip: !open || !branchId,
  });
  const reasons = data?.data || [];

  const [createCoin, { isLoading: isMutationLoading }] =
    useCreateCoinMutation();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<MinusCoinForm>({
    resolver: zodResolver(minusCoinSchema),
    defaultValues: { reasonId: 0, count: "" },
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
    }, 300);
  };

  // Sync open state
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

  // Sabab tanlanganda max_coin olish
  const handleReasonChange = (val: string) => {
    const selectedReason = reasons.find((r: any) => r.id === Number(val));
    if (selectedReason) {
      const maxCoin = selectedReason.max_coin;
      setSelectedMaxCoin(maxCoin);
      setValue("count", maxCoin.toString()); // ✅ endi eng katta qiymat tanlanadi
    }
  };

  const onSubmit = async (data: MinusCoinForm) => {
    if (branchId === null) {
      toast.error("Filial tanlanmagan!");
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
        default:
          toast.error("Noto‘g‘ri type!");
          return;
      }
      const givenDate = date || new Date().toISOString().split("T")[0];
      const payload: any = {
        coinCategoryId: data.reasonId,
        count: Number(data.count),
        givenDate: givenDate,
        branchId,
        groupId: +groupId || null,
        [receiverField]: id,
      };

      await createCoin(payload).unwrap();
      handleClose();
      reset();
      toast.success("Coin muvaffaqiyatli ayirildi!");
      onSuccess?.();
    } catch (err: any) {
      console.error("Xato:", err);
      toast.error(err?.message || "Xatolik yuz berdi!");
    }
  };

  return (
    <>
      {!isControlled && (
        <button onClick={handleOpen} className="flex items-center justify-center">
          {icon || <CoinIconMinus />}
        </button>
      )}
      {open && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">
          {/* Overlay */}
          <div
            onClick={handleClose}
            className={`absolute inset-0 bg-black transition-opacity duration-300 ${show ? "opacity-40" : "opacity-0"
              }`}
          />

          {/* Modal */}
          <div
            className={`relative bg-white rounded-xl shadow-lg w-[480px] p-6 z-[9999] transform transition-all duration-300 ${show
              ? "opacity-100 scale-100 translate-y-0"
              : "opacity-0 scale-95 -translate-y-4"
              }`}>
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2">
                <img className="w-[50px]" src={eduCoin} alt="Foto" />
                <div>
                  <div className="flex items-center gap-1">
                    <h2 className="text-lg font-semibold">Coin ayirish</h2>
                    <MinusCoinSWG />
                  </div>
                  <p className="text-sm text-gray-500">
                    Coin sababini va miqdorini tanlang.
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
                <label className="text-sm font-medium text-gray-700 block mb-2">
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
                        disabled={isLoading}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={isLoading ? "Yuklanmoqda..." : "Sababni tanlang"} />
                        </SelectTrigger>
                        <SelectContent>
                          {reasons.map((r: any) => (
                            <SelectItem key={r.id} value={r.id.toString()}>
                              {r.reason_uz} -{r.max_coin}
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

              {/* Miqdor tanlash */}
              {selectedMaxCoin && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Miqdorni tanlang
                  </label>
                  <Controller
                    control={control}
                    name="count"
                    render={({ field }) => (
                      <Select
                        onValueChange={(val) => field.onChange(val)}
                        value={field.value}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Miqdor" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectContent>
                            {Array.from(
                              { length: selectedMaxCoin },
                              (_, i) => i + 1
                            )
                              .reverse()
                              .map((num) => (
                                <SelectItem key={num} value={num.toString()}>
                                  {num}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Maksimum: {selectedMaxCoin} coin
                  </p>
                </div>
              )}

              {/* Tugmalar */}
              <div className="flex justify-end gap-3 pt-3">
                <Button
                  type="button"
                  onClick={handleClose}
                  variant="outline"
                  className="rounded-[10px] px-4 py-2.5 text-sm font-semibold text-gray-700 w-[210px] h-[44px] hover:bg-gray-50">
                  Bekor qilish
                </Button>

                <Button
                  disabled={isMutationLoading}
                  type="submit"
                  className="px-4 py-2.5 text-sm font-semibold text-white rounded-[10px] w-[210px] h-[44px] bg-red-600 hover:bg-red-700">
                  {`${isMutationLoading ? "Ayrilmoqda..." : "Ayrish"}`}
                </Button>
              </div>
            </form>
          </div>
        </div>, document.body
      )}
    </>
  );
}
