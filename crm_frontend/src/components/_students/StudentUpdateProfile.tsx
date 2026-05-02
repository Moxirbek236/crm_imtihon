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
import { X, Mail, Upload, Pencil, AlertCircle, Plus } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";
import {
  useUpdateStudentMutation,
  type StudentProps,
} from "@/features/student/studentApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { toast } from "sonner";
import AttachToGroupModal from "../_groups/AttachToGroupModal";
import { PatternFormat } from "react-number-format";
import Key from "../svg/Key";
import Peoples from "../svg/Peoples";
import StudentLocation from "../svg/StudentLocation";
import Passport from "../svg/Passport";
import Telegram from "../svg/Telegram";
import Instagram from "../svg/Instagram";

interface StudentUpdateProps {
  student: StudentProps;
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
      "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak"
    ),
  email: z.string().email("Noto'g'ri email format"),
  fullName: z.string().min(3, "Kamida 3 ta belgi kiriting"),
  gender: z.enum(["male", "female"], "Jinsni tanlang"),
  birthday: z.string().min(1, "Tug'ilgan sanani kiriting"),
  location: z.string().optional(),
  Passport: z.string().optional(),
  Telegram: z.string().optional(),
  instagram: z.string().optional(),
});

type StudentUpdateFormData = z.infer<typeof studentUpdateSchema>;

export default function StudentUpdateProfile({ student }: StudentUpdateProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [activeSocials, setActiveSocials] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<any[]>([]);
  const [vasiyList, setVasiyList] = useState<VasiyInfo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [updateStudent, { isLoading }] = useUpdateStudentMutation();

  const formatPhoneNumber = (phone: string): string => {
    const digits = phone.replace(/\D/g, "");
    if (!digits.startsWith("998")) {
      const lastNineDigits = digits.slice(-9);
      return "998" + lastNineDigits;
    }
    return digits;
  };

  const formatPhoneForDisplay = (phone: string): string => {
    const digits = phone.replace(/\D/g, "");
    if (digits.startsWith("998")) {
      const local = digits.slice(3);
      return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(
        5,
        7
      )} ${local.slice(7, 9)}`;
    }
    return phone;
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
      Passport: "",
      Telegram: "",
      instagram: "",
    },
  });

  // Ma'lumotlarni yuklash
  useEffect(() => {
    if (student && open) {
      // Telefon raqamni formatlash
      const formattedPhone = student.phone
        ? formatPhoneForDisplay(student.phone)
        : "";

      setValue("phone", formattedPhone);
      setValue("email", student.email || "");
      setValue("fullName", student.fullname || "");
      setValue("gender", student.gender?.toLowerCase() as "male" | "female");
      setValue("birthday", student.birthdate?.split("T")[0] || "");

      // OtherDetails dan ma'lumotlarni olish
      if (student.otherDetails) {
        setValue("location", student.otherDetails.location || "");
        setValue("Passport", student.otherDetails.Passport || "");
        setValue("Telegram", student.otherDetails.Telegram || "");
        setValue("instagram", student.otherDetails.instagram || "");

        // Active socialsni sozlash
        const socials: string[] = [];
        if (student.otherDetails.location) socials.push("location");
        if (student.otherDetails.Passport) socials.push("Passport");
        if (student.otherDetails.Telegram) socials.push("Telegram");
        if (student.otherDetails.instagram) socials.push("instagram");
        if (student.otherDetails.Vasiy) {
          socials.push("Vasiy");
          setVasiyList(student.otherDetails.Vasiy);
        }
        setActiveSocials(socials);
      }

      // Guruhlarni yuklash
      setSelectedGroups(student.groups || []);

      // Rasmni yuklash
      if (student.photo) {
        setImagePreview(`${BASE_URL_FILE}${student.photo}`);
      }
    }
  }, [student, open, setValue]);

  const handleOpen = (): void => setOpen(true);

  const handleClose = (): void => {
    setOpen(false);
    reset();
    setImageFile(null);
    setImagePreview("");
    setActiveSocials([]);
    setVasiyList([]);
    setSelectedGroups([]);
    setErrorMessage(null);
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
    setVasiyList((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: StudentUpdateFormData): Promise<void> => {
    try {
      setErrorMessage(null);
      const formData = new FormData();

      formData.append("phone", formatPhoneNumber(data.phone));
      formData.append("email", data.email);
      formData.append("fullname", data.fullName);
      formData.append("gender", data.gender.toUpperCase());
      formData.append("birthdate", data.birthday);
      formData.append("status", student.status || "ACTIVE");
      formData.append("branchId", student.branchId?.toString() || "1");

      // Guruhlarni qo'shish
      if (selectedGroups?.length) {
        selectedGroups.forEach((group) => {
          formData.append("group", group.id);
        });
      }

      // Rasmni qo'shish
      if (imageFile) {
        formData.append("photo", imageFile);
      }

      // OtherData yaratish
      const otherData: any = {};
      if (data.location) otherData.location = data.location;
      if (data.Passport) otherData.Passport = data.Passport;
      if (data.Telegram) otherData.Telegram = data.Telegram;
      if (data.instagram) otherData.instagram = data.instagram;
      if (vasiyList.length > 0) otherData.Vasiy = vasiyList;

      formData.append("otherData", JSON.stringify(otherData));

      if (student.id) {
        const studentId = parseInt(student.id);
        await updateStudent({
          id: isNaN(studentId) ? 0 : studentId,
          body: formData as any,
        }).unwrap();

        toast.success("Talaba ma'lumotlari muvaffaqiyatli yangilandi");
        handleClose();
      }
    } catch (error) {
      console.error("Xato:", error);
      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";
      toast.error(message);
      setErrorMessage(message);
    }
  };

  const socialButtons = [
    {
      key: "location",
      icon: <StudentLocation />,
      label: "Location",
      placeholder: "Manzil",
    },
    {
      key: "Vasiy",
      icon: <Peoples />,
      label: "Vasiy",
      placeholder: "Vasiy ma'lumotlari",
    },
    {
      key: "Passport",
      icon: <Passport />,
      label: "Passport",
      placeholder: "Passport seriya va raqami",
    },
    {
      key: "Telegram",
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
      <Button
        onClick={handleOpen}
        className="flex items-center gap-2 bg-gray-100 text-gray-800 hover:bg-gray-200 rounded-lg px-4 py-2">
        <Pencil size={18} /> Edit
      </Button>

      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[400px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[448px]"
        }`}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col overflow-auto">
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
                className="text-gray-400 hover:text-gray-600 transition-colors">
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

            {/* Groups */}
            <div>
              <h2 className="text-sm font-medium text-gray-700 block mb-2">
                Guruhlar
              </h2>
              {selectedGroups?.length > 0 && (
                <ul className="p-2 shadow-sm rounded-md flex flex-wrap gap-2 mb-2">
                  {selectedGroups?.map((group) => (
                    <li key={group.id} className="relative group">
                      <span className="bg-white p-1 shadow-sm rounded-md text-sm">
                        {group.name}
                      </span>
                      <div
                        onClick={() => handleRemoveGroup(group.id)}
                        className="absolute -top-1.5 -right-1 bg-yellow-500 h-3 w-3 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer">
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
                    className="flex items-center gap-6 bg-[#F9FAFB] rounded-[10px] py-[16px] px-[24px] w-[200px]">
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
                      className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100">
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
              {activeSocials.length > 0 && (
                <div className="space-y-3">
                  {activeSocials.map((socialKey) => {
                    if (socialKey === "Vasiy") {
                      return (
                        <div key="Vasiy" className="space-y-3">
                          {vasiyList.map((vasiy, index) => (
                            <div
                              key={index}
                              className="space-y-2 p-3 border rounded-lg mb-[20px] relative">
                              <div className="flex items-center justify-between gap-2">
                                <Select
                                  value={vasiy.type}
                                  onValueChange={(val) =>
                                    handleVasiyChange(index, "type", val)
                                  }>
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
                                  onClick={() => removeVasiy(index)}>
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
                          className="animate-in slide-in-from-top-2 duration-200 mb-[20px]">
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

              <div className="flex items-center justify-around gap-2 flex-wrap mb-3">
                {socialButtons.map((social) => (
                  <button
                    key={social.key}
                    type="button"
                    onClick={() => toggleSocialInput(social.key)}
                    className={`w-[40px] h-[40px] rounded-[10px] bg-white border ${
                      activeSocials.includes(social.key)
                        ? "border-purple-500"
                        : "border-gray-300"
                    } hover:border-gray-400 flex items-center justify-center transition-colors`}>
                    <span className="text-xl">{social.icon}</span>
                  </button>
                ))}
              </div>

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
              className="px-4 py-2.5 text-sm font-semibold text-gray-700 border-gray-300 hover:bg-gray-50">
              Bekor qilish
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white">
              {isLoading ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
