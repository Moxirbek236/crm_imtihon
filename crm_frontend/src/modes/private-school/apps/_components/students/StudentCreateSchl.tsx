import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Mail, Upload, Plus, AlertCircle } from "lucide-react";
import {
  useCreateSchoolStudentMutation,
  useCreateStudentMutation,
} from "@/features/student/studentApi";
import Key from "@/components/svg/Key";
import Peoples from "@/components/svg/Peoples";
import StudentLocation from "@/components/svg/StudentLocation";
import Passport from "@/components/svg/Passport";
import Telegram from "@/components/svg/Telegram";
import Instagram from "@/components/svg/Instagram";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import AttachToGroupModal from "@/components/_groups/AttachToGroupModal";
import { PatternFormat } from "react-number-format";
import { toast } from "sonner";
import PhoneInput, { cleanPhoneNumber } from "@/components/customUI/PhoneInput";
import { useGetClassesByBranchQuery } from "@/features/classes/classApi";

interface VasiyInfo {
  name: string;
  type: string;
  phone: string;
  passport: string;
}

interface SocialLinks {
  password?: string;
  Vasiy?: VasiyInfo[];
  location?: string;
  Passport?: string;
  Telegram?: string;
  instagram?: string;
}

const studentSchema = z.object({
  phone: z
    .string()
    .min(13, "To'liq telefon raqam kiriting")
    .regex(
      /^\+998\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/,
      "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak"
    ),
  email: z
    .string()
    .trim()
    .email("Email formati noto'g'ri")
    .or(z.literal("")) // "" holatini ham ruxsat beramiz
    .optional(),
  fullName: z.string().min(3, "Kamida 3 ta belgi kiriting"),
  gender: z.enum(["male", "female"], "Jinsni tanlang"),
  birthday: z.string().min(1, "Tug'ilgan sanani kiriting"),
  password: z.string().min(6, "Kamida 6 ta belgi bo'lishi kerak"),
  location: z.string().optional(),
  Passport: z.string().optional(),
  Telegram: z.string().optional(),
  instagram: z.string().optional(),

  // 🔥 YANGI QO'SHISH KERAK BO'LGAN JOY
  classId: z.string().min(1, "Sinflarni tanlang"),
});

type StudentFormData = z.infer<typeof studentSchema>;

interface StudentCreateSchlProps {
  open?: boolean;
  setOpen?: (open: boolean) => void;
}

export default function StudentCreateSchl({
  open: externalOpen,
  setOpen: setExternalOpen
}: StudentCreateSchlProps = {}) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [internalOpen, setInternalOpen] = useState<boolean>(false);

  // Use external control if provided, otherwise internal state
  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;
  const setIsOpen = setExternalOpen || setInternalOpen;

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [activeSocials, setActiveSocials] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<any[]>([]);
  const [vasiyList, setVasiyList] = useState<VasiyInfo[]>([]);
  const [createSchoolStudent, { isLoading }] = useCreateSchoolStudentMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    data: classesResponse,
    isLoading: isLoadingClasses,
    error,
    refetch,
  } = useGetClassesByBranchQuery(branchId, { skip: !branchId });

  const classes = classesResponse?.data || [];

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      phone: "",
      email: "",
      fullName: "",
      gender: undefined,
      birthday: new Date().toISOString().split("T")[0],
      password: "88888888",
      location: "",
      Passport: "",
      Telegram: "",
      instagram: "",
      classId: "",
    },
  });

  function generateRandomPassword(): string {
    const length = 8;
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
  }

  const handleOpen = (): void => {
    setIsOpen(true);
    setValue("password", "88888888");
    setValue("birthday", new Date().toISOString().split("T")[0]);
  };

  const handleClose = (): void => {
    setIsOpen(false);
    setErrorMessage(null);
    reset({
      phone: "",
      email: "",
      fullName: "",
      gender: undefined,
      birthday: new Date().toISOString().split("T")[0],
      password: "88888888",
      location: "",
      Passport: "",
      Telegram: "",
      instagram: "",
    });
    setImageFile(null);
    setImagePreview("");
    setActiveSocials([]);
    setVasiyList([]);
    setSelectedGroups([]);
  };

  // Effect to initialize values when opening via external prop
  useEffect(() => {
    if (externalOpen) {
      setValue("password", "88888888");
      setValue("birthday", new Date().toISOString().split("T")[0]);
    }
  }, [externalOpen, setValue]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleSocialInput = (key: string) => {
    if (key === "Vasiy") {
      setVasiyList((prev) => [
        ...prev,
        { name: "", type: "", phone: "", passport: "" },
      ]);
      if (!activeSocials.includes("Vasiy")) {
        setActiveSocials((prev) => [...prev, "Vasiy"]);
      }
    } else {
      setActiveSocials((prev) =>
        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
      );
    }
  };

  const handleVasiyChange = (
    index: number,
    field: keyof VasiyInfo,
    value: string
  ) => {
    setVasiyList((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeVasiy = (index: number) => {
    setVasiyList((prev) => {
      const updated = [...prev];
      updated.splice(index, 1);
      return updated;
    });
  };

  const onSubmit = async (data: StudentFormData): Promise<void> => {
    try {
      setErrorMessage(null); // eski xabarni tozalaymiz
      const formData = new FormData();

      // cleanPhoneNumber helper functiondan foydalanamiz
      const cleanPhone = cleanPhoneNumber(data.phone);
      formData.append("phone", cleanPhone);
      formData.append("fullname", data.fullName);
      formData.append("gender", data.gender.toUpperCase());
      formData.append("birthday", data.birthday);
      formData.append("status", "ACTIVE");
      formData.append("password", data.password);
      formData.append("branchId", branchId.toString());
      formData.append("classId", data.classId);

      if (data.email) {
        formData.append("email", data.email);
      }
      if (imageFile) {
        formData.append("photo", imageFile);
      } else {
        formData.append("photo", "");
      }

      // 🔹 otherDetails obyektini to'playmiz
      const otherDetails: Record<string, any> = {};

      if (data.location) otherDetails.location = data.location;
      if (data.Passport) otherDetails.passport = data.Passport;
      if (data.Telegram) otherDetails.Telegram = data.Telegram;
      if (data.instagram) otherDetails.instagram = data.instagram;

      if (vasiyList.length > 0) {
        otherDetails.Vasiy = vasiyList;
      }

      // otherDetails ni FormData ga JSON qilib qo'shamiz
      formData.append("otherDetails", JSON.stringify(otherDetails));

      await createSchoolStudent(formData as any).unwrap();
      toast.success("Student created successfully");

      handleClose();
    } catch (error) {
      console.error(" xato:", error);

      const message =
        error?.data?.message || error?.message || " xatolik yuz berdi";

      // Toast va form ichida chiqaramiz
      toast.error(message);
      setErrorMessage(message);
    }
  };

  const socialButtons = [
    {
      key: "password",
      icon: <Key />,
      label: "Password",
      placeholder: "Enter password",
    },
    {
      key: "Vasiy",
      icon: <Peoples />,
      label: "Vasiy",
      placeholder: "Facebook profile URL",
    },
    {
      key: "location",
      icon: <StudentLocation />,
      label: "Location",
      placeholder: "Location",
    },
    {
      key: "Passport",
      icon: <Passport />,
      label: "Passport",
      placeholder: "Passport",
    },
    {
      key: "Telegram",
      icon: <Telegram />,
      label: "Telegram",
      placeholder: "Telegram",
    },
    {
      key: "instagram",
      label: "Instagram",
      placeholder: "Instagram username",
      svg: <Instagram />,
    },
  ];

  return (
    <>
      {/* Only render the trigger button if external control is NOT used OR if we decide we still want it (but usually hidden if controlled) */}
      {externalOpen === undefined && (
        <Button
          onClick={handleOpen}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 h-10 rounded-lg"
        >
          <Plus size={16} />
          Talaba qo'shish
        </Button>
      )}

      {/* Background Overlay */}
      {isOpen && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[360px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${isOpen ? "right-0" : "-right-[368px]"
          }`}
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col"
        >
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Talaba qo'shish
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Bu yerda siz yangi talaba qo'shishingiz mumkin.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Eski telefon input o'rniga yangi PhoneInput komponenti */}
            <PhoneInput
              control={control}
              name="phone"
              label="Telefon raqam"
              required
              error={errors.phone}
            />

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Mail
              </label>
              <div className="relative">
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="email"
                      placeholder="Elektron pochtani kiriting"
                      className="pl-10"
                    />
                  )}
                />
                <Mail
                  size={16}
                  className="absolute left-3.5 top-[18px] -translate-y-1/2 text-gray-500"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Talaba FIO <span className="text-red-500">*</span>
              </label>
              <Controller
                name="fullName"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type="text"
                    placeholder="Ma'lumotni kiriting"
                  />
                )}
              />
              {errors.fullName && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Tug'ilgan sana <span className="text-red-500">*</span>
              </label>
              <Controller
                name="birthday"
                control={control}
                render={({ field }) => <Input {...field} type="date" />}
              />
              {errors.birthday && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.birthday.message}
                </p>
              )}
            </div>

            {/* Classes select name changed id  */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                Sinflar <span className="text-red-500">*</span>
              </Label>

              <Controller
                name="classId"
                control={control}
                render={({ field }) => {
                  const selectedClass = classes.find(
                    (c: any) => c.classId.toString() === field.value
                  );
                  return (
                    <div className="space-y-1">
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="w-full">
                          <span className="text-sm">
                            {selectedClass ? selectedClass.className : <span className="text-gray-400">Sinflarni tanlang</span>}
                          </span>
                        </SelectTrigger>

                        <SelectContent>
                          {classes?.length && classes?.map((item: any) => (
                            <SelectItem key={item.classId} value={item.classId.toString()}>
                              <div className="flex flex-col">
                                <span>{item.className}</span>
                                {item.description && (
                                  <span className="text-xs text-gray-400">{item.description}</span>
                                )}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedClass?.description && (
                        <p className="text-xs text-gray-500 mt-1 px-1 italic">
                          {selectedClass.description}
                        </p>
                      )}
                    </div>
                  );
                }}
              />

              {errors.classId && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.classId.message}
                </p>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                Jinsi <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                    className="flex items-center gap-6 bg-[#F9FAFB] rounded-[10px] py-[16px] px-[24px] w-[200px]"
                  >
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <RadioGroupItem value="male" id="male" />
                      <span>Erkak</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <RadioGroupItem value="female" id="female" />
                      <span>Ayol</span>
                    </label>
                  </RadioGroup>
                )}
              />
              {errors.gender && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.gender.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Surati
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview("");
                      }}
                      className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                    >
                      <X size={16} className="text-gray-600" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-center mb-3">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <Upload size={20} className="text-gray-600" />
                      </div>
                    </div>
                    <div className="text-sm">
                      <label className="text-purple-600 font-semibold cursor-pointer hover:text-purple-700">
                        Click to upload
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/jpg"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      <span className="text-gray-600"> or drag and drop</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      JPG or PNG (max. 800x800px)
                    </p>
                  </>
                )}
              </div>
            </div>

            <div>
              {activeSocials.length > 0 && (
                <div className="space-y-3">
                  {activeSocials.map((socialKey) => {
                    if (socialKey === "Vasiy") {
                      return (
                        <div key="Vasiy" className="space-y-3">
                          {vasiyList.map((vasiy, index) => (
                            <div
                              key={index}
                              className="space-y-2 p-3 border rounded-lg mb-[20px] relative"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <Select
                                  value={vasiy.type}
                                  onValueChange={(val) =>
                                    handleVasiyChange(index, "type", val)
                                  }
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Vasiy" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="ota">Ota</SelectItem>
                                    <SelectItem value="ona">Ona</SelectItem>
                                    <SelectItem value="aka">Aka</SelectItem>
                                    <SelectItem value="opa">Opa</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="text-red-500"
                                  onClick={() => removeVasiy(index)}
                                >
                                  ×
                                </Button>
                              </div>
                              <Input
                                placeholder="Ism"
                                value={vasiy.name}
                                onChange={(e) =>
                                  handleVasiyChange(
                                    index,
                                    "name",
                                    e.target.value
                                  )
                                }
                              />
                              <Input
                                placeholder="Phone number"
                                value={vasiy.phone}
                                onChange={(e) =>
                                  handleVasiyChange(
                                    index,
                                    "phone",
                                    e.target.value
                                  )
                                }
                              />
                              <Input
                                placeholder="Passport"
                                value={vasiy.passport}
                                onChange={(e) =>
                                  handleVasiyChange(
                                    index,
                                    "passport",
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                          ))}
                        </div>
                      );
                    } else {
                      const social = socialButtons.find(
                        (s) => s.key === socialKey
                      );
                      if (!social) return null;

                      return (
                        <div
                          key={socialKey}
                          className="animate-in slide-in-from-top-2 duration-200 mb-[20px]"
                        >
                          <p className="text-xs text-gray-500 mb-1">
                            {social.label}
                          </p>
                          <Controller
                            name={socialKey as keyof StudentFormData}
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                type="text"
                                placeholder={social.placeholder}
                                className="pr-8"
                              />
                            )}
                          />
                        </div>
                      );
                    }
                  })}
                </div>
              )}

              <div className="flex items-center justify-around gap-2 flex-wrap mb-3">
                {socialButtons.map((social) => (
                  <button
                    key={social.key}
                    type="button"
                    onClick={() => toggleSocialInput(social.key)}
                    className={`w-[40px] h-[40px] rounded-[10px] bg-white border ${activeSocials.includes(social.key)
                      ? "border-purple-500"
                      : "border-gray-300"
                      } hover:border-gray-400 flex items-center justify-center transition-colors`}
                  >
                    {social.svg || (
                      <span className="text-xl">{social.icon}</span>
                    )}
                  </button>
                ))}
              </div>
              {errorMessage && (
                <div className="">
                  <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2 mt-2">
                    <AlertCircle size={16} className="mt-[2px]" />
                    <span>{errorMessage}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="px-4 py-2.5 text-sm font-semibold text-gray-700 border-gray-300 hover:bg-gray-50"
            >
              Bekor qilish
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isLoading ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}