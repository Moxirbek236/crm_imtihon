import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import { useCreateSubjectMutation } from "@/features/subjects/subjectsApi";
import { toast } from "sonner";
import {
  subjectSchema,
  type SubjectFormData,
} from "@/zodSchemas/subjectsSchema";
import { COLORS } from "@/lib/constants";
import { AlertCircle } from "lucide-react";

export default function SubjectCreate() {
  const [open, setOpen] = useState(false);
  const { data: branches } = useGetBranchIdNamesQuery("ACTIVE");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [createSubject, { isLoading }] = useCreateSubjectMutation();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<SubjectFormData>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      name: "",
      description: "",
      color: "#7c3aed",
      branchId: [],
      classes: [],
    },
  });
  const selectedColor = watch("color");

  const selectedBranches = watch("branchId");
  const selectedClasses = watch("classes") || [];

  const allClasses = Array.from({ length: 11 }, (_, i) => i + 1);

  // Filiallarni boshqarish
  const toggleBranch = (id: number) => {
    const curr = watch("branchId");
    setValue(
      "branchId",
      curr.includes(id) ? curr.filter((b) => b !== id) : [...curr, id]
    );
  };

  const selectAllBranches = () => {
    if (selectedBranches.length === branches?.length) {
      setValue("branchId", []);
    } else {
      setValue("branchId", branches?.map((b: any) => b.id) || []);
    }
  };

  // Sinflar boshqaruvi
  const toggleClass = (cls: number) => {
    const exists = selectedClasses.find((c) => c.class === cls);

    if (exists) {
      setValue(
        "classes",
        selectedClasses.filter((c) => c.class !== cls)
      );
    } else {
      setValue("classes", [...selectedClasses, { class: cls, count: 0 }]);
    }
  };

  const selectAllClasses = () => {
    if (selectedClasses.length === allClasses.length) {
      setValue("classes", []);
    } else {
      setValue(
        "classes",
        allClasses.map((cls) => ({ class: cls, count: 0 }))
      );
    }
  };

  // Submit
  const onSubmit = async (data: SubjectFormData) => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      await createSubject(data).unwrap();
      toast.success("Fan qo'shildi");
      reset();
      setOpen(false);
    } catch (error: any) {
      console.error(" xato:", error);

      const message =
        error?.data?.message || error?.message || " xatolik yuz berdi"; // Toast va form ichida chiqaramiz

      toast.error(message);
      setErrorMessage(message);
    }
  };

  useEffect(() => {
    if (open) reset();
  }, [open]);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="bg-purple-600 text-white">
        Fan qo‘shish
      </Button>

      {open && (
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
      )}

      <div
        className={`fixed top-0 right-0 h-screen w-[380px] bg-white z-50 transition-all overflow-hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold">Fan qo‘shish</h2>
            <button onClick={() => setOpen(false)} className="text-2xl">
              ×
            </button>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-4 space-y-4 overflow-y-auto flex-1">
            {/* Name */}
            <div>
              <Label>Fan nomi</Label>
              <Input {...register("name")} placeholder="Masalan: Matematika" />
              {errors.name && (
                <p className="text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Branches */}
            <div>
              <div className="flex justify-between">
                <Label>Filiallar</Label>
                <button
                  type="button"
                  className="text-purple-600 text-sm"
                  onClick={selectAllBranches}>
                  Hammasi
                </button>
              </div>

              <div className="flex flex-col gap-2 mt-2 border p-2 rounded-md max-h-[120px] overflow-y-auto">
                {branches?.map((b: any) => (
                  <label key={b.id} className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedBranches.includes(b.id)}
                      onCheckedChange={() => toggleBranch(b.id)}
                    />
                    {b.name}
                  </label>
                ))}
              </div>

              {errors.branchId && (
                <p className="text-red-500">{errors.branchId.message}</p>
              )}
            </div>

            {/* Classes */}
            <div>
              <div className="flex justify-between">
                <Label>Sinf tanlang</Label>
                <button
                  type="button"
                  className="text-purple-600 text-sm"
                  onClick={selectAllClasses}>
                  Hammasi
                </button>
              </div>

              <div className="flex flex-col gap-3 mt-2">
                {allClasses.map((cls) => {
                  const exists = selectedClasses.find((c) => c.class === cls);
                  return (
                    <div key={cls} className="flex items-center gap-3">
                      <Checkbox
                        checked={!!exists}
                        onCheckedChange={() => toggleClass(cls)}
                      />

                      <span className="w-6">{cls}</span>

                      {exists && (
                        <Input
                          type="number"
                          className="flex-1"
                          placeholder="Haftasiga nechta dars?"
                          value={exists.count}
                          onChange={(e) => {
                            const val = Number(e.target.value) || null;
                            setValue(
                              "classes",
                              selectedClasses.map((c) =>
                                c.class === cls ? { ...c, count: val } : c
                              )
                            );
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {errors.classes && (
                <p className="text-red-500">{errors.classes.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <Label>Izoh</Label>
              <Textarea
                {...register("description")}
                placeholder="Fan haqida izoh…"
              />
            </div>

            {/* Color */}
            {/* Rang tanlash */}
            <div>
              <Label>Rangi</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {COLORS.map((color) => (
                  <div
                    key={color}
                    onClick={() => setValue("color", color)}
                    className={`w-7 h-7 rounded-full cursor-pointer transition-all ${
                      selectedColor === color
                        ? "ring-2 ring-purple-600 ring-offset-2"
                        : "hover:ring-2 hover:ring-gray-300"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              {errors.color && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.color.message}
                </p>
              )}
              <br />
              <hr />
              <br />
              {errorMessage && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errorMessage}
                </p>
              )}
            </div>
          </form>

          <div className="p-4 border-t flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Bekor qilish
            </Button>
            <Button
              form="hook-form"
              onClick={handleSubmit(onSubmit)}
              disabled={isLoading}>
              {isLoading ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
