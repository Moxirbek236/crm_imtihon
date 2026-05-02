import { useGetProfileQuery } from "@/features/user/userApi";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BASE_URL_FILE } from "@/lib/constants";
import { Calendar, User } from "lucide-react";
import Phone from "@/components/svg/Phone";
import { BiMessage } from "react-icons/bi";
import { chevronr, eduCoin, homepng } from "@/assets";
import { Link } from "react-router-dom";
import { formatDate } from "@/lib/helpers/ui";
import { useTranslation } from "react-i18next";


export default function StudentDetailSchool() {
    const { t } = useTranslation();
    const { data: profile, isLoading, error } = useGetProfileQuery();

    if (isLoading) return <div>{t("Yuklanmoqda...")}</div>;
    if (error)
        return <div style={{ color: "red" }}>{t("Xatolik")}: {JSON.stringify(error)}</div>;
    if (!profile) return <div>{t("Talaba topilmadi")}</div>;


    return (
        <div className="px-4 md:px-6">
            {/* HEADER WITH BACKGROUND IMAGE */}
            <div className="w-full mt-[20px] rounded-2xl overflow-hidden">
                <div className="relative w-full h-48 bg-cover bg-center bg-image"></div>

                <div className="relative flex items-start justify-between max-w-[800px] mx-auto md:px-8 py-6">
                    <Avatar className="absolute hidden md:block -top-18 left-[-130px] w-[160px] h-[160px] border-4 border-white shadow-lg bg-white">
                        <AvatarImage
                            src={
                                profile.photo
                                    ? `${BASE_URL_FILE}/${profile.photo}`
                                    : `${eduCoin}`
                            }
                            alt={profile?.fullname}
                            className="object-cover"
                        />
                        <AvatarFallback className="bg-gray-200 text-gray-700 text-4xl">
                            {profile?.fullname?.[0]?.toUpperCase() ?? "?"}
                        </AvatarFallback>
                    </Avatar>

                    {/* Breadcrumb */}
                    <div className="flex md:flex-row flex-col items-center text-sm text-gray-500 mb-2">
                        <span className="flex items-center gap-[8px]">
                            <Link to="/" className="text-lg">
                                <img src={homepng} alt="" />
                            </Link>
                        </span>
                        <span className="mx-2">
                            <img src={chevronr} alt="" />
                        </span>
                        <div className="flex justify-center items-center max-w-[280px] px-2 py-1 rounded-md bg-[#F9FAFB] text-gray-700 font-medium">
                            {profile?.fullname}
                        </div>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 md:gap-6 mb-10 mt-10">
                {/* LEFT SIDE - Ma'lumotlari and Coin TABS */}
                <div className="lg:col-span-2 bg-white p-4 md:p-6 rounded-xl shadow-sm">
                    <Tabs defaultValue="info" className="w-full">
                        <TabsList className="grid w-full max-w-[280px] grid-cols-2 bg-gray-100 rounded-lg">
                            <TabsTrigger value="info" className="text-xs md:text-sm">
                                {t("Ma'lumotlari")}
                            </TabsTrigger>
                            <TabsTrigger value="coin" className="text-xs md:text-sm">
                                {t("Coin")}
                            </TabsTrigger>
                        </TabsList>


                        <TabsContent value="info" className="mt-4">
                            <div className="flex items-center w-full flex-col gap-[20px]">
                                {/* Talaba Info Card */}
                                <div className="bg-[#F9FAFB] p-[20px] w-full rounded-[10px]">
                                    <h2 className="text-[14px] font-medium capitalize">{t("Talaba")}</h2>

                                    <div className="w-full h-[1px] bg-[#EAECF0] my-[12px]" />

                                    <div className="w-full flex items-center gap-[6px] text-[14px] text-[#475467] mb-[12px]">
                                        <Phone color="#98A2B3" />
                                        <span className="text-[#475467]">{profile.phone}</span>
                                    </div>

                                    {profile.email && (
                                        <div className="w-full flex items-center gap-[6px] text-[14px] text-[#475467] mb-[12px]">
                                            <BiMessage color="#98A2B3" />
                                            <span className="text-[#475467]">{profile.email}</span>
                                        </div>
                                    )}

                                    {profile.birthDay && (
                                        <div className="w-full flex items-center gap-[6px] text-[14px] text-[#475467] mb-[12px]">
                                            <Calendar size={12} color="#98A2B3" />
                                            <span className="text-[#475467]">
                                                {formatDate(profile.birthDay)}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Class Info Card */}
                                {profile.class && (
                                    <div className="bg-[#F9FAFB] p-[20px] w-full rounded-[10px]">
                                        <h2 className="text-[14px] font-medium capitalize">{t("Sinf")}</h2>

                                        <div className="w-full h-[1px] bg-[#EAECF0] my-[12px]" />

                                        <div className="w-full flex items-center gap-[6px] text-[14px] text-[#475467] mb-[12px]">
                                            <User size={12} color="#98A2B3" />
                                            <span className="text-[#475467]">
                                                {profile.class.classNumber}-{profile.class.classLatter}{" "}
                                                {t("sinf")}
                                            </span>
                                        </div>

                                    </div>
                                )}

                                {/* Class Teacher Card */}
                                {profile.classTeacher && (
                                    <div className="bg-[#F9FAFB] p-[20px] w-full rounded-[10px]">
                                        <h2 className="text-[14px] font-medium capitalize">
                                            {t("Sinf rahbari")}
                                        </h2>

                                        <div className="w-full h-[1px] bg-[#EAECF0] my-[12px]" />

                                        <div className="flex items-center gap-3 mb-3">
                                            <Avatar className="w-10 h-10">
                                                <AvatarImage
                                                    src={
                                                        profile.classTeacher.photo
                                                            ? `${BASE_URL_FILE}/${profile.classTeacher.photo}`
                                                            : undefined
                                                    }
                                                />
                                                <AvatarFallback className="bg-purple-100 text-purple-700">
                                                    {profile.classTeacher.fullname
                                                        ?.charAt(0)
                                                        ?.toUpperCase() || "U"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="text-[14px] font-medium text-[#475467]">
                                                    {profile.classTeacher.fullname}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="w-full flex items-center gap-[6px] text-[14px] text-[#475467] mb-[12px]">
                                            <Phone color="#98A2B3" />
                                            <span className="text-[#475467]">
                                                {profile.classTeacher.phone}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="coin" className="mt-4">
                            <div className="bg-[#F9FAFB] p-[20px] w-full rounded-[10px]">
                                <h2 className="text-[14px] font-medium">{t("Jami coinlar")}</h2>

                                <div className="w-full h-[1px] bg-[#EAECF0] my-[12px]" />
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                                        <img src={eduCoin} alt="Coin" className="w-8 h-8 object-contain" />
                                    </div>
                                    <div className="text-3xl font-extrabold text-[#EAB308]">
                                        {profile.totalCoin ?? 0}
                                    </div>
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>

                {/* RIGHT SIDE - Xaridlar tarixi */}
                <div className="lg:col-span-5 w-full">
                    <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm">
                        <h2 className="text-lg font-semibold mb-4">{t("Xaridlar tarixi")}</h2>
                        <div className="text-center py-12 text-gray-400">
                            {t("Xaridlar tarixi bo'sh")}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
