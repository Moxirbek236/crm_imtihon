import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Pencel from "@/components/svg/Pencel";

import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import {
  useGetSubjectByIdQuery,
  useUpdateSubjectMutation,
} from "@/features/subjects/subjectsApi";

import { toast } from "sonner";
import {
  subjectSchema,
  type SubjectFormData,
} from "@/zodSchemas/subjectsSchema";
import { COLORS } from "@/lib/constants";
import { AlertCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface SubjectEditProps {
  subject: {
    id: number;
  };
}

export default function SubjectEdit({ subject }: SubjectEditProps) {
  const [open, setOpen] = useState(false);
  const { branchId } = useAuth();

  // 📌 GET BY ID orqali REAL subject ma’lumotini olamiz
  const { data: fullSubject, refetch } = useGetSubjectByIdQuery(
    {
      id: branchId,
      subjectId: subject.id,
    },
    { skip: !branchId || !open || !subject.id }
  );

  const { data: branches } = useGetBranchIdNamesQuery("ACTIVE");
  const [updateSubject, { isLoading }] = useUpdateSubjectMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const allClasses = Array.from({ length: 11 }, (_, i) => i + 1);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<SubjectFormData>({
    resolver: zodResolver(subjectSchema),
  });

  const selectedBranches = watch("branchId") || [];
  const selectedClasses = watch("classes") || [];
  const selectedColor = watch("color");

  const handleOpen = () => {
    setOpen(true);
    refetch();
  };

  const handleClose = () => {
    setOpen(false);
    setErrorMessage(null);
  };

  // 📌 GET BY ID ma’lumot kelganda formani to‘ldiramiz
  useEffect(() => {
    if (open && fullSubject?.data?.subject) {
      const s = fullSubject.data.subject;

      reset({
        name: s.name || "",
        description: s.description || "",
        color: s.color || "#7c3aed",

        // branchlar
        branchId: fullSubject.data.branch?.id
          ? [fullSubject.data.branch.id]
          : [],

        // classes[]
        classes:
          s.classes?.map((c: any) => ({
            class: c.class,
            count: c.count,
          })) || [],
      });
    }
  }, [open, fullSubject, reset]);

  // 🔄 Branch toggle
  const toggleBranch = (id: number) => {
    setValue(
      "branchId",
      selectedBranches.includes(id)
        ? selectedBranches.filter((b: number) => b !== id)
        : [...selectedBranches, id]
    );
  };

  const selectAllBranches = () => {
    if (selectedBranches.length === branches?.length) {
      setValue("branchId", []);
    } else {
      setValue("branchId", branches?.map((b: any) => b.id) || []);
    }
  };

  // 🔄 Classes toggle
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

  // 🔄 Submit
  const onSubmit = async (data: SubjectFormData) => {
    try {
      setErrorMessage(null);

      await updateSubject({
        id: subject.id,
        body: {
          name: data.name,
          description: data.description,
          color: data.color,
          branchId: data.branchId,
          classes: data.classes.map((c) => ({
            class: c.class,
            count: c.count ?? 0,
          })),
        },
      }).unwrap();

      toast.success("Fan yangilandi");
      handleClose();
    } catch (error: any) {
      console.error(" xato:", error);

      const message =
        error?.data?.message || error?.message || " xatolik yuz berdi"; // Toast va form ichida chiqaramiz

      toast.error(message);
      setErrorMessage(message);
    }
  };

  return (
    <>
      <button onClick={handleOpen} className="text-[black]">
        <Pencel color={"#475467"} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-transparent"
          onClick={handleClose}
        />
      )}

      <div
        className={`fixed top-0 right-0 h-screen w-[380px] bg-white  z-50 transition-all duration-300 overflow-hidden ${open ? "translate-x-0" : "translate-x-full"
          }`}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold">Fan tahrirlash</h2>
            <button
              onClick={handleClose}
              className="text-2xl text-gray-500 hover:text-gray-700">
              ×
            </button>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="p-4 space-y-4 overflow-y-auto flex-1">
            {/* Name */}
            <div>
              <Label>Fan nomi *</Label>
              <Input {...register("name")} />
              {errors.name && (
                <p className="text-red-500 text-sm">{errors.name.message}</p>
              )}
            </div>

            {/* Branches */}
            <div>
              <div className="flex justify-between mb-2">
                <Label>Filiallar *</Label>
                <button
                  type="button"
                  onClick={selectAllBranches}
                  className="text-purple-600 text-sm">
                  {selectedBranches.length === branches?.length
                    ? "Hech biri"
                    : "Hammasi"}
                </button>
              </div>

              <div className="border p-3 rounded-md max-h-[120px] overflow-y-auto flex flex-col gap-2">
                {branches?.map((b: any) => (
                  <label
                    key={b.id}
                    className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={selectedBranches.includes(b.id)}
                      onCheckedChange={() => toggleBranch(b.id)}
                    />
                    {b.name}
                  </label>
                ))}
              </div>
            </div>

            {/* Classes */}
            <div>
              <div className="flex justify-between mb-2">
                <Label>Sinflar *</Label>
                <button
                  type="button"
                  onClick={selectAllClasses}
                  className="text-purple-600 text-sm">
                  {selectedClasses.length === allClasses.length
                    ? "Hech biri"
                    : "Hammasi"}
                </button>
              </div>

              <div className="border p-3 rounded-md flex flex-col gap-2">
                {allClasses.map((cls) => {
                  const exists = selectedClasses.find((c) => c.class === cls);
                  return (
                    <div key={cls} className="flex items-center gap-3">
                      <Checkbox
                        checked={!!exists}
                        onCheckedChange={() => toggleClass(cls)}
                      />
                      <span className="w-8">{cls}</span>

                      {exists && (
                        <Input
                          type="number"
                          className="flex-1 h-8"
                          value={exists.count ?? ""} // 👈 0 emas, bo‘sh ko‘rinadi
                          onChange={(e) => {
                            const value = e.target.value;

                            setValue(
                              "classes",
                              selectedClasses.map((c) =>
                                c.class === cls
                                  ? {
                                    ...c,
                                    count:
                                      value === ""
                                        ? undefined
                                        : Number(value),
                                  }
                                  : c
                              ),
                              { shouldDirty: true }
                            );
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div>
              <Label>Izoh</Label>
              <Textarea {...register("description")} className="min-h-[80px]" />
            </div>

            {/* Color */}
            <div>
              <Label>Rang *</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {COLORS.map((color) => (
                  <div
                    key={color}
                    onClick={() => setValue("color", color)}
                    className={`w-8 h-8 rounded-full cursor-pointer ${selectedColor === color
                        ? "ring-2 ring-purple-600"
                        : "hover:ring-2 hover:ring-gray-300"
                      }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {errorMessage && (
              <div className="">
                {" "}
                <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start 		gap-2 mt-2">
                  <AlertCircle size={16} className="mt-\[2px]" /> {" "}
                  <span>{errorMessage}</span> {" "}
                </div>
                {" "}
              </div>
            )}
          </form>

          <div className="p-4 border-t flex justify-end gap-3 bg-gray-50">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}>
              Bekor qilish
            </Button>
            <Button
              onClick={handleSubmit(onSubmit)}
              disabled={isLoading}
              className="bg-purple-600">
              {isLoading ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
