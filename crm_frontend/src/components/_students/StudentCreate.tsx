import { useState } from "react";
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
import { X, Mail, Upload, Plus, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useCreateStudentMutation } from "@/features/student/studentApi";
import Key from "../svg/Key";
import Peoples from "../svg/Peoples";
import StudentLocation from "../svg/StudentLocation";
import Passport from "../svg/Passport";
import Telegram from "../svg/Telegram";
import Instagram from "../svg/Instagram";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import AttachToGroupModal from "../_groups/AttachToGroupModal";
import { toast } from "sonner";
import PhoneInput, { cleanPhoneNumber } from "../customUI/PhoneInput";
import { useTranslation } from "react-i18next";
import { splitFullName } from "@/lib/utils";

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
      "Telefon raqam formati: +998 ## ### ## ## bo'lishi kerak",
    ),
  email: z
    .string()
    .trim()
    .email("Email formati noto'g'ri"),
  fullName: z.string().min(3, "Kamida 3 ta belgi kiriting"),
  gender: z.enum(["male", "female"], "Jinsni tanlang"),
  birthday: z.string().min(1, "Tug'ilgan sanani kiriting"),
  password: z.string().min(6, "Kamida 6 ta belgi bo'lishi kerak"),
  location: z.string().optional(),
  Passport: z.string().optional(),
  Telegram: z.string().optional(),
  instagram: z.string().optional(),
});

type StudentFormData = z.infer<typeof studentSchema>;

export default function StudentCreate({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { t } = useTranslation();
  // const [open, setOpen] = useState<boolean>(false);
  const [formKey, setFormKey] = useState(0);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [passwordVisible, setPasswordVisible] = useState<boolean>(false);
  const [activeSocials, setActiveSocials] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<any[]>([]);
  const [paymentStartDate, setPaymentStartDate] = useState<string>("");
  const [vasiyList, setVasiyList] = useState<VasiyInfo[]>([]);
  const [createStudent, { isLoading }] = useCreateStudentMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    },
  });

  const handleRemoveGroup = (id: number) => {
    const filteredGroups = selectedGroups.filter((group) => group.id !== id);
    setSelectedGroups(filteredGroups);
  };

  // const handleOpen = (): void => {
  //   setOpen(true);
  //   setValue("password", "88888888");
  //   setValue("birthday", new Date().toISOString().split("T")[0]);
  // };

  const handleClose = (): void => {
    setOpen(false);
    setFormKey((prev) => prev + 1);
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
    setPaymentStartDate("");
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
        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
      );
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

      const { first_name, last_name } = splitFullName(data.fullName);
      formData.append("first_name", first_name);
      formData.append("last_name", last_name);

      formData.append("birth_date", data.birthday);
      formData.append("address", data.location?.trim() || "");
      formData.append("password", data.password);
      formData.append("email", data.email);

      if (imageFile) {
        formData.append("photo", imageFile);
      }
      await createStudent(formData as any).unwrap();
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
      {/* <Button
        onClick={}
        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 h-10 rounded-lg">
        <Plus size={16} />
        Talaba qo'shish
      </Button> */}

      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[400px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[448px]"
        }`}
      >
        <form
          key={formKey}
          autoComplete="off"
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col"
        >
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {t("StudentCreateTalabaQoshish")}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {t("StudentCreateBuYerdagiMaqsad")}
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
              label={t("StudentCreateTelefonRaqam")}
              required
              error={errors.phone}
            />

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                {t("StudentCreateMail")}
              </label>
              <div className="relative">
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="email"
                      placeholder={t("StudentCreateElektronPochtaKiriting")}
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
                {t("StudentCreateTalabaFIO")}
              </label>
              <Controller
                name="fullName"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type="text"
                    placeholder={t("StudentCreateMa'lumotniKiriting")}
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
                {t("StudentCreateTugilganSana")}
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
                {t("StudentCreateGuruhlar")}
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
                paymentStartDate={paymentStartDate}
                setPaymentStartDate={setPaymentStartDate}
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                {t("StudentCreateJinsi")}
              </Label>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="flex items-center gap-6 bg-[#F9FAFB] rounded-[10px] py-[16px] px-[24px] w-[250px]"
                  >
                    <div className="flex items-center space-x-2">
                      <Label className="cursor-pointer flex items-center space-x-2">
                        <RadioGroupItem value="male" />
                        <span>{t("StudentCreateErkak")}</span>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Label className="cursor-pointer flex items-center space-x-2">
                        <RadioGroupItem value="female" />
                        <span>{t("StudentCreateAyol")}</span>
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

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                {t("StudentCreateSurati")}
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
                        {t("StudentCreateClickToUpload")}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/jpg"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      <span className="text-gray-600">
                        {t("StudentCreateOdatdagiYuklash")}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {t("StudentCreateJPGOrPNG")}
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
                                    e.target.value,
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
                        </div>
                      );
                    } else {
                      const social = socialButtons.find(
                        (s) => s.key === socialKey,
                      );
                      if (!social) return null;

                      if (socialKey === "password") {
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
                                <div className="relative">
                                  <Input
                                    {...field}
                                    type={passwordVisible ? "text" : "password"}
                                    placeholder={social.placeholder}
                                    className="pr-10"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPasswordVisible((v) => !v)
                                    }
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
                                  >
                                    {passwordVisible ? (
                                      <Eye size={16} />
                                    ) : (
                                      <EyeOff size={16} />
                                    )}
                                  </button>
                                </div>
                              )}
                            />
                          </div>
                        );
                      }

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
                    className={`w-[40px] h-[40px] rounded-[10px] bg-white border ${
                      activeSocials.includes(social.key)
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
              {t("StudentCreateBekorQilish")}
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2.5 text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isLoading
                ? t("StudentCreateSaqlanmoqda")
                : t("StudentCreateSaqlash")}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
