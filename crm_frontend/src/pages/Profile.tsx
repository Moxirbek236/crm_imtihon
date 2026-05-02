import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CommonHeader from "../components/common/CommonHeader";
import { AtSign, EyeOff, Mail, Upload, User } from "lucide-react";
import Eye from "../components/svg/Eye";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUpdateStudentProfileMutation,
  useUpdateTeacherProfileMutation,
  useUpdateSchoolStudentProfileMutation,
} from "@/features/user/userApi";
import { eduCoin } from "@/assets";
import { BASE_URL_FILE } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/helpers/ui";

interface ProfileFormData {
  name: string;
  phone: string;
  email: string;
  role: string;
  birthDay: string;
  oldPassword: string;
  newPassword: string;
  photo: File | null;
}

export default function Profile() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>(
    user?.photo ? `${BASE_URL_FILE}${user?.photo}` : eduCoin,
    // `${user?.photo && BASE_URL_FILE}${user?.photo}` || eduCoin
  );
  const { data: ProfileInfo } = useGetProfileQuery();

  const [updateProfile, { isLoading: isProfileLoading }] =
    useUpdateProfileMutation();
  const [updateStudentProfile, { isLoading: isStudentLoading }] =
    useUpdateStudentProfileMutation();
  const [updateTeacherProfile, { isLoading: isTeacherLoading }] =
    useUpdateTeacherProfileMutation();
  const [updateSchoolStudentProfile, { isLoading: isSchoolStudentLoading }] =
    useUpdateSchoolStudentProfileMutation();

  const isLoading = isProfileLoading || isStudentLoading || isTeacherLoading || isSchoolStudentLoading;

  const [profileData, setProfileData] = useState<ProfileFormData>({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    role: user?.role || "",
    birthDay: ProfileInfo?.birthDay || "",
    oldPassword: "",
    newPassword: "",
    photo: null,
  });

  const handleProfileChange = (field: keyof ProfileFormData, value: string) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileData((prev) => ({ ...prev, photo: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileCancel = () => {
    setProfileData({
      name: user?.name || "",
      phone: user?.phone || "",
      email: user?.email || "",
      role: user?.role || "",
      birthDay: user?.birthDay || "",
      oldPassword: "",
      newPassword: "",
      photo: null,
    });
    setImagePreview(`${BASE_URL_FILE}${user?.photo}` || eduCoin);
    toast.info(t("O'zgarishlar bekor qilindi"));
  };

  const handleProfileSave = async () => {
    try {
      const formData = new FormData();

      // Faqat o'zgartirilishi mumkin bo'lgan maydonlarni yuborish
      if (profileData.oldPassword) {
        formData.append("oldPassword", profileData.oldPassword);
      }
      if (profileData.newPassword) {
        formData.append("newPassword", profileData.newPassword);
      }
      if (profileData.photo) {
        formData.append("photo", profileData.photo);
      }

      // Rol asosida tegishli API ishlatish
      if (user?.role === "STUDENT") {
        await updateStudentProfile(formData).unwrap();
      } else if (user?.role === "SCHOOL_STUDENT") {
        await updateSchoolStudentProfile(formData).unwrap();
      } else if (user?.role === "TEACHER") {
        await updateTeacherProfile(formData).unwrap();
      } else {
        await updateProfile(formData).unwrap();
      }

      toast.success(t("Profil muvaffaqiyatli yangilandi"));
      navigate("/");
    } catch (error) {
      toast.error(t("Profilni yangilashda xato"));
    }
  };

  return (
    <div className="px-6 min-h-screen">
      <CommonHeader title={t("Profil")} />

      <div className="p-6 max-[500px]:p-0 max-[500px]:mt-2">
        <div className="max-w-3xl mx-auto">
          {/* Profile Settings Card */}
          <div className="bg-white rounded-lg shadow-sm p-8 max-[500px]:p-4 max-[500px]:text-[13px]">
            <h2 className="text-xl font-semibold mb-6">{t("Profil sozlamalari")}</h2>
            <div className="space-y-6 max-[500px]:space-y-3">
              <div className="flex items-center gap-3 w-full">
                <div className="w-full">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("Ism va Familiya")}
                  </label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) =>
                      handleProfileChange("name", e.target.value)
                    }
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 cursor-not-allowed"
                  />
                </div>

                <div className="w-full">
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    {t("Telefon raqam")}
                  </label>
                  <Input
                    type="text"
                    placeholder="+998"
                    value={profileData.phone}
                    onChange={(e) =>
                      handleProfileChange("phone", e.target.value)
                    }
                    disabled
                    className="bg-gray-50 cursor-not-allowed"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  {t("Tug'ilgan kuni")}
                </label>
                <Input
                  value={formatDate(profileData?.birthDay)}
                  // onChange={(e) => handleProfileChange("phone", e.target.value)}
                  disabled
                  className="bg-gray-50 cursor-not-allowed"
                />
              </div>

              <div className="flex gap-6 items-start">
                <img
                  src={imagePreview}
                  alt="Profile"
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div className="flex-1">
                  <label className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-400 transition-colors cursor-pointer block">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <div className="flex w-10 h-10 p-[10px] justify-center mx-auto mb-2 items-center rounded-md border border-[#EAECF0] shadow-sm">
                      <Upload className="w-5 h-5 text-gray-600" />
                    </div>
                    <p className="text-sm text-gray-600">
                      <span className="text-purple-600 font-medium">
                        {t("Click to upload")}
                      </span>{" "}
                      {t("yoki torting")}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {t("Rasm_format_hint")}
                    </p>
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full">
                <div className="w-full">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("Mail")}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) =>
                        handleProfileChange("email", e.target.value)
                      }
                      disabled
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="w-full">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("Role")}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={profileData.role ? t(profileData.role) : ""}
                      onChange={(e) =>
                        handleProfileChange("email", e.target.value)
                      }
                      disabled
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>
              {/* Old Password Field */}
              <div className="w-full flex items-center gap-3">
                <div className="w-full">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("Joriy Parol")}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={profileData.oldPassword}
                      onChange={(e) =>
                        handleProfileChange("oldPassword", e.target.value)
                      }
                      placeholder={t("Joriy parolingizni kiriting")}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye />}
                    </button>
                  </div>
                </div>

                {/* New Password Field */}
                <div className="w-full">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("Yangi Parol")}
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={profileData.newPassword}
                      onChange={(e) =>
                        handleProfileChange("newPassword", e.target.value)
                      }
                      placeholder={t("Yangi parol kiriting")}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showNewPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={handleProfileCancel}
                className="px-5 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                {t("Bekor qilish")}
              </button>
              <button
                onClick={handleProfileSave}
                disabled={isLoading}
                className={`px-5 py-2 bg-[#7F56D9] text-white rounded-lg font-medium hover:bg-purple-700 transition-colors ${isLoading ? "opacity-50 cursor-not-allowed" : ""
                  }`}>
                {isLoading ? t("Saqlanmoqda...") : t("Saqlash")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
