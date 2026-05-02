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
import { X, Mail, Upload, AlertCircle, Eye, EyeOff } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";
import { useUpdateStudentMutation } from "@/features/student/studentApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { toast } from "sonner";
import AttachToGroupModal from "../_groups/AttachToGroupModal";
import { PatternFormat } from "react-number-format";
import Peoples from "../svg/Peoples";
import StudentLocation from "../svg/StudentLocation";
import Passport from "../svg/Passport";
import Telegram from "../svg/Telegram";
import Instagram from "../svg/Instagram";
import { useAuth } from "@/contexts/AuthContext";
import { splitFullName } from "@/lib/utils";

interface StudentUpdateProps {
  student: any;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSuccess?: () => void;
  studentId: any;
}

interface VasiyInfo {
  name: string;
  type: string;
  phone: string;
  passport: string;
}

const studentUpdateSchema = z.object({
  phone: z
    .string()
    .min(13, "To'liq telefon raqam kiriting")
    .regex(
      /^\+998\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/,
      "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak",
    ),
  email: z
    .string()
    .trim()
    .email("Email formati noto'g'ri")
    .or(z.literal(""))
    .optional(),
  fullName: z.string().min(3, "Kamida 3 ta belgi kiriting"),
  gender: z.enum(["male", "female"], "Jinsni tanlang"),
  birthday: z.string().min(1, "Tug'ilgan sanani kiriting"),
  location: z.string().optional(),
  passport: z.string().optional(),
  telegram: z.string().optional(),
  instagram: z.string().optional(),
  password: z
    .string()
    .min(6, "Parol kamida 6 ta belgidan iborat bo'lishi kerak")
    .optional()
    .or(z.literal("")),
});

type StudentUpdateFormData = z.infer<typeof studentUpdateSchema>;

export default function StudentUpdate({
  student,
  open,
  setOpen,
  onSuccess,
  studentId,
}: StudentUpdateProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [activeSocials, setActiveSocials] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<any[]>([]);
  const [vasiyList, setVasiyList] = useState<VasiyInfo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const { branchId } = useAuth();
  const [updateStudent] = useUpdateStudentMutation();

  // Format phone number for display
  const formatPhoneForDisplay = (phone: string): string => {
    if (!phone) return "";
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("998")) {
      const local = digits.slice(3);
      return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(
        5,
        7,
      )} ${local.slice(7, 9)}`;
    }
    return phone;
  };

  // Parse otherDetails string into object
  const parseOtherDetails = (otherDetails: string) => {
    if (!otherDetails) return {};
    try {
      if (typeof otherDetails === "string") {
        if (otherDetails === "[object Object]") return {};
        return JSON.parse(otherDetails);
      }
      if (typeof otherDetails === "object" && otherDetails !== null) {
        return otherDetails;
      }
      return {};
    } catch (error) {
      console.error("Error parsing otherDetails:", error);
      return {};
    }
  };

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<StudentUpdateFormData>({
    resolver: zodResolver(studentUpdateSchema),
    defaultValues: {
      phone: "",
      email: "",
      fullName: "",
      gender: undefined,
      birthday: "",
      location: "",
      passport: "",
      telegram: "",
      instagram: "",
      password: "",
    },
  });

  // Load student data when modal opens
  useEffect(() => {
    if (student && open) {
      // Set basic information
      setValue("phone", formatPhoneForDisplay(student.phone || ""));
      setValue("email", student.email || "");
      setValue("fullName", student.fullname || "");
      setValue("gender", student.gender?.toLowerCase() as "male" | "female");

      // Format birthday date (remove time part if exists)
      const birthday = student.birthdate ? student.birthdate.split("T")[0] : "";
      setValue("birthday", birthday);

      // Parse and set otherDetails
      const otherDetails = parseOtherDetails(student.otherDetails);

      // Reset active socials and vasiy list
      const newActiveSocials: string[] = [];

      // Set location if exists
      if (otherDetails.location) {
        setValue("location", otherDetails.location);
        newActiveSocials.push("location");
      }

      // Set passport if exists (handle both uppercase and lowercase keys)
      const passportValue = otherDetails.passport || otherDetails.Passport;
      if (passportValue) {
        setValue("passport", passportValue);
        newActiveSocials.push("passport");
      }

      // Set telegram if exists (handle both uppercase and lowercase keys)
      const telegramValue = otherDetails.telegram || otherDetails.Telegram;
      if (telegramValue) {
        setValue("telegram", telegramValue);
        newActiveSocials.push("telegram");
      }

      // Set instagram if exists
      if (otherDetails.instagram) {
        setValue("instagram", otherDetails.instagram);
        newActiveSocials.push("instagram");
      }

      // Set vasiy list if exists
      if (otherDetails.Vasiy && Array.isArray(otherDetails.Vasiy)) {
        setVasiyList(otherDetails.Vasiy);
        newActiveSocials.push("vasiy");
      }

      setActiveSocials(newActiveSocials);

      // Set groups
      setSelectedGroups(student.groups || []);

      // Set image preview
      if (student.photo) {
        setImagePreview(`${BASE_URL_FILE}/${student.photo}`);
      } else {
        setImagePreview("");
      }
    }
  }, [student, open, setValue]);

  const handleClose = (): void => {
    setOpen(false);
    reset();
    setImageFile(null);
    setImagePreview("");
    setActiveSocials([]);
    setVasiyList([]);
    setSelectedGroups([]);
    setErrorMessage(null);
    setIsLoading(false);
  };

  const handleRemoveGroup = (id: number) => {
    setSelectedGroups(selectedGroups.filter((group) => group.id !== id));
  };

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
    if (key === "vasiy") {
      if (!activeSocials.includes("vasiy")) {
        setActiveSocials((prev) => [...prev, "vasiy"]);
      }
    } else {
      setActiveSocials((prev) =>
        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
      );

      // Clear the value when hiding a field
      if (!activeSocials.includes(key)) {
        // Field is being added, do nothing
      } else {
        // Field is being removed, clear its value
        if (key === "location") setValue("location", "");
        if (key === "passport") setValue("passport", "");
        if (key === "telegram") setValue("telegram", "");
        if (key === "instagram") setValue("instagram", "");
      }
    }
  };

  const handleVasiyChange = (
    index: number,
    field: keyof VasiyInfo,
    value: string,
  ) => {
    setVasiyList((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeVasiy = (index: number) => {
    setVasiyList((prev) => prev.filter((_, i) => i !== index));

    // Remove vasiy from active socials if no vasiy left
    if (vasiyList.length === 1) {
      setActiveSocials((prev) => prev.filter((k) => k !== "vasiy"));
    }
  };

  const addVasiy = () => {
    setVasiyList((prev) => [
      ...prev,
      { name: "", type: "ota", phone: "", passport: "" },
    ]);
    if (!activeSocials.includes("vasiy")) {
      setActiveSocials((prev) => [...prev, "vasiy"]);
    }
  };

  const formatPhoneNumber = (phone: string): string => {
    const digits = phone.replace(/\D/g, "");
    if (!digits.startsWith("998")) {
      const lastNineDigits = digits.slice(-9);
      return "998" + lastNineDigits;
    }
    return digits;
  };

  const onSubmit = async (data: StudentUpdateFormData): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage(null);

      // Agar rasm bor bo'lsa FormData, yo'q bo'lsa JSON
      if (imageFile) {
        const formData = new FormData();
        formData.append("phone", formatPhoneNumber(data.phone));
        if (data.email) {
          formData.append("email", data.email);
        }
        
        const { first_name, last_name } = splitFullName(data.fullName);
        formData.append("first_name", first_name);
        formData.append("last_name", last_name);

        formData.append("gender", data.gender.toUpperCase());
        formData.append("birthdate", data.birthday);
        formData.append("status", student?.status || "ACTIVE");
        formData.append("branchId", "1");

        if (data.password) {
          formData.append("password", data.password);
        }

        // Add groups - append each ID separately (not as JSON array)
        if (selectedGroups?.length) {
          selectedGroups.forEach((group) => {
            formData.append("group", String(group.id));
          });
        }

        formData.append("photo", imageFile);

        // Prepare otherData
        const otherData: any = {};
        if (activeSocials.includes("location") && data.location) {
          otherData.location = data.location;
        }
        if (activeSocials.includes("passport") && data.passport) {
          otherData.passport = data.passport;
        }
        if (activeSocials.includes("telegram") && data.telegram) {
          otherData.telegram = data.telegram;
        }
        if (activeSocials.includes("instagram") && data.instagram) {
          otherData.instagram = data.instagram;
        }
        if (activeSocials.includes("vasiy") && vasiyList.length > 0) {
          const validVasiy = vasiyList.filter(
            (v) => v.name.trim() || v.phone.trim() || v.passport.trim(),
          );
          if (validVasiy.length > 0) {
            otherData.Vasiy = validVasiy;
          }
        }

        if (Object.keys(otherData).length > 0) {
          formData.append("otherData", JSON.stringify(otherData));
        }

        await updateStudent({
          id: parseInt(student.id),
          body: formData as any,
        }).unwrap();
      } else {
        // JSON format
        const otherData: any = {};
        if (activeSocials.includes("location") && data.location) {
          otherData.location = data.location;
        }
        if (activeSocials.includes("passport") && data.passport) {
          otherData.passport = data.passport;
        }
        if (activeSocials.includes("telegram") && data.telegram) {
          otherData.telegram = data.telegram;
        }
        if (activeSocials.includes("instagram") && data.instagram) {
          otherData.instagram = data.instagram;
        }
        if (activeSocials.includes("vasiy") && vasiyList.length > 0) {
          const validVasiy = vasiyList.filter(
            (v) => v.name.trim() || v.phone.trim() || v.passport.trim(),
          );
          if (validVasiy.length > 0) {
            otherData.Vasiy = validVasiy;
          }
        }

        const { first_name, last_name } = splitFullName(data.fullName);

        const jsonData = {
          phone: formatPhoneNumber(data.phone),
          email: data.email || undefined,
          first_name,
          last_name,
          gender: data.gender.toUpperCase(),
          birthdate: data.birthday,
          status: student?.status || "ACTIVE",
          branchId: "1",
          password: data.password || undefined,
          group: selectedGroups?.length
            ? selectedGroups
              .map((group) => Number(group.id))
              .filter((id) => !isNaN(id))
            : undefined,
          otherData: Object.keys(otherData).length > 0 ? otherData : undefined,
        };

        await updateStudent({
          id: parseInt(student.id),
          body: jsonData as any,
        }).unwrap();
      }

      toast.success("Talaba ma'lumotlari muvaffaqiyatli yangilandi");
      if (onSuccess) {
        onSuccess();
      }
      handleClose();
    } catch (error: any) {
      console.error("Xato:", error);
      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";
      toast.error(message);
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  const socialButtons = [
    {
      key: "location",
      icon: <StudentLocation />,
      label: "Manzil",
      placeholder: "Manzil kiriting",
    },
    {
      key: "vasiy",
      icon: <Peoples />,
      label: "Vasiy",
      placeholder: "Vasiy ma'lumotlari",
    },
    {
      key: "passport",
      icon: <Passport />,
      label: "Passport",
      placeholder: "Passport seriya va raqami",
    },
    {
      key: "telegram",
      icon: <Telegram />,
      label: "Telegram",
      placeholder: "@username",
    },
    {
      key: "instagram",
      icon: <Instagram />,
      label: "Instagram",
      placeholder: "@username",
    },
  ];

  return (
    <>
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[370px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${open ? "right-0" : "-right-[370px]"
          }`}
      >
        <form
          autoComplete="new-password"
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col overflow-auto"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Talabani tahrirlash
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Bu yerda siz talaba ma'lumotlarini tahrirlashingiz mumkin.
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

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Telefon */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Telefon raqam
              </label>
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <PatternFormat
                    {...field}
                    format="+998 ## ### ## ##"
                    mask="_"
                    value={field.value}
                    onValueChange={(values) => {
                      field.onChange(values.formattedValue);
                    }}
                    customInput={Input}
                    type="text"
                    placeholder="+998 ## ### ## ##"
                    className={errors.phone ? "border-red-500" : ""}
                  />
                )}
              />
              {errors.phone && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Email */}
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
                      autoComplete="off"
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

            {/* Full Name */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Talaba FIO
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

            {/* Birthday */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Tug'ilgan sana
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

            {/* Gender */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                Jinsi
              </Label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="flex items-center gap-6 bg-[#F9FAFB] rounded-[10px] py-[16px] px-[24px] w-[200px]"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="male" id="male-update" />
                      <Label htmlFor="male-update" className="cursor-pointer">
                        Erkak
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="female" id="female-update" />
                      <Label htmlFor="female-update" className="cursor-pointer">
                        Ayol
                      </Label>
                    </div>
                  </RadioGroup>
                )}
              />
              {errors.gender && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.gender.message}
                </p>
              )}
            </div>

            {/* Groups */}
            <div>
              <h2 className="text-sm font-medium text-gray-700 block mb-2">
                Guruhlar
              </h2>
              {selectedGroups?.length > 0 && (
                <ul className="p-2 shadow-sm rounded-md flex flex-wrap gap-2 mb-2">
                  {selectedGroups.map((group) => (
                    <li key={group.id} className="relative group">
                      <span className="bg-white p-1 shadow-sm rounded-md text-sm">
                        {group.name}
                      </span>
                      <div
                        onClick={() => handleRemoveGroup(group.id)}
                        className="absolute -top-1.5 -right-1 bg-yellow-500 h-3 w-3 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                      >
                        <X className="h-2" />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <AttachToGroupModal
                setSelectedGroups={setSelectedGroups}
                selectedGroups={selectedGroups}
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Parol (Yangilash uchun)
              </label>
              {/* Brauzer autofillni oldini olish uchun yashirin maydonlar */}
              <input type="text" style={{ display: "none" }} />
              <input type="password" style={{ display: "none" }} />
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <div className="relative">
                    <Input
                      {...field}
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Yangi parol kiriting (ixtiyoriy)"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                  </div>
                )}
              />
              <p className="text-xs text-gray-500 mt-1">
                Faqat parolni yangilash uchun kiriting. Boʻsh qoldirilsa, parol
                oʻzgarmaydi.
              </p>
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Image Upload */}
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

            {/* Social Links */}
            <div>
              {/* Social Buttons */}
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
                    <span className="text-xl">{social.icon}</span>
                  </button>
                ))}
              </div>

              {/* Active Social Fields */}
              {activeSocials.length > 0 && (
                <div className="space-y-3">
                  {activeSocials.map((socialKey) => {
                    if (socialKey === "vasiy") {
                      return (
                        <div key="vasiy" className="space-y-3">
                          {vasiyList.map((vasiy, index) => (
                            <div
                              key={index}
                              className="space-y-2 p-3 border rounded-lg mb-[20px] relative"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex-1">
                                  <Select
                                    value={vasiy.type}
                                    onValueChange={(val) =>
                                      handleVasiyChange(index, "type", val)
                                    }
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Vasiy turi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="ota">Ota</SelectItem>
                                      <SelectItem value="ona">Ona</SelectItem>
                                      <SelectItem value="aka">Aka</SelectItem>
                                      <SelectItem value="opa">Opa</SelectItem>
                                      <SelectItem value="boshqa">
                                        Boshqa
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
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
                                    e.target.value,
                                  )
                                }
                              />
                              <Input
                                placeholder="Telefon raqami"
                                value={vasiy.phone}
                                onChange={(e) =>
                                  handleVasiyChange(
                                    index,
                                    "phone",
                                    e.target.value,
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
                                    e.target.value,
                                  )
                                }
                              />
                            </div>
                          ))}
                          <Button
                            type="button"
                            onClick={addVasiy}
                            variant="outline"
                            className="w-full"
                          >
                            + Vasiy qo'shish
                          </Button>
                        </div>
                      );
                    } else {
                      const social = socialButtons.find(
                        (s) => s.key === socialKey,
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
                            name={socialKey as keyof StudentUpdateFormData}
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

              {errorMessage && (
                <div className="bg-red-50 border border-red-400 text-red-600 text-sm rounded-lg p-3 flex items-start gap-2 mt-2">
                  <AlertCircle size={16} className="mt-[2px]" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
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
