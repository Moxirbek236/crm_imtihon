import { useGetSchoolStudentByIdQuery } from "@/features/student/studentApi";
import { Calendar, Mail, User, MapPin } from "lucide-react";
import { BiMessage } from "react-icons/bi";
import { RiPassportFill } from "react-icons/ri";
import { FaTelegram, FaInstagram } from "react-icons/fa";
import { formatDate } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useParams } from "react-router-dom";
import Phone from "@/components/svg/Phone";

export default function StudentLeftContentInfoSchl() {
    const { userId, branchId, role } = useAuth();
    let { studentId } = useParams();
    if (role == "STUDENT") {
        studentId = userId.toString();
    }
    const {
        data: student,
        isLoading,
        isError,
    } = useGetSchoolStudentByIdQuery(Number(studentId), { skip: !studentId });

    if (isLoading) return <p>Yuklanmoqda...</p>;
    if (isError) return <p>Xatolik yuz berdi</p>;
    if (!student) return <p>Ma'lumot topilmadi</p>;

    // Parse otherDetails
    let otherDetails: any = {};
    try {
        if (typeof student?.otherDetails === "string") {
            otherDetails = JSON.parse(student.otherDetails);
        } else if (typeof student?.otherDetails === "object" && student?.otherDetails !== null) {
            otherDetails = student.otherDetails;
        }
    } catch (e) {
        console.warn("otherDetails parse error:", e);
        otherDetails = {};
    }

    const vasiyList = Array.isArray(otherDetails?.Vasiy)
        ? otherDetails.Vasiy
        : [];

    return (
        <div className="flex items-center w-full flex-col gap-[20px]">
            {/* ================== TALABA MA'LUMOTLARI ================== */}
            <InfoCard title="Talaba ma'lumotlari">
                <InfoRow
                    icon={<User size={12} color="#98A2B3" />}
                    text={student?.fullname}
                />

                <InfoRow
                    icon={<Calendar size={12} color="#98A2B3" />}
                    text={student?.birthday ? formatDate(student.birthday) : ""}
                />

                <InfoRow
                    icon={<Phone color="#98A2B3" />}
                    text={student?.phone}
                />

                <InfoRow
                    icon={<Mail size={12} color="#98A2B3" />}
                    text={student?.email}
                />

                <InfoRow
                    icon={<MapPin size={12} color="#98A2B3" />}
                    text={student?.class ? `Sinf: ${student.class}` : ""}
                />
            </InfoCard>

            {/* ================== QOSHIMCHA MA'LUMOTLAR ================== */}
            {(otherDetails?.Passport || otherDetails?.Telegram || otherDetails?.instagram || otherDetails?.location) && (
                <InfoCard title="Qo'shimcha ma'lumotlar">
                    {otherDetails?.Passport && (
                        <InfoRow
                            icon={<RiPassportFill size={12} color="#98A2B3" />}
                            text={otherDetails.Passport}
                        />
                    )}

                    {otherDetails?.location && (
                        <InfoRow
                            icon={<MapPin size={12} color="#98A2B3" />}
                            text={otherDetails.location}
                        />
                    )}

                    {otherDetails?.Telegram && (
                        <InfoRow
                            icon={<FaTelegram size={12} color="#98A2B3" />}
                            text={otherDetails.Telegram}
                        />
                    )}

                    {otherDetails?.instagram && (
                        <InfoRow
                            icon={<FaInstagram size={12} color="#98A2B3" />}
                            text={otherDetails.instagram}
                        />
                    )}
                </InfoCard>
            )}

            {/* ================== VASIYLAR BLOKI ================== */}
            {vasiyList.length > 0 &&
                vasiyList.map((vasiy: any, index: number) => {
                    // Vasiy type ni formatlash
                    const vasiyTitle = vasiy.type
                        ? vasiy.type.toLowerCase() === 'ota'
                            ? 'Ota'
                            : vasiy.type.toLowerCase() === 'ona'
                                ? 'Ona'
                                : vasiy.type.charAt(0).toUpperCase() + vasiy.type.slice(1).toLowerCase()
                        : `Vasiy ${index + 1}`;

                    return (
                        <InfoCard key={index} title={vasiyTitle}>
                            {vasiy.name && (
                                <InfoRow
                                    icon={<User size={12} color="#98A2B3" />}
                                    text={vasiy.name}
                                />
                            )}

                            {vasiy.phone && (
                                <InfoRow
                                    icon={<Phone color="#98A2B3" />}
                                    text={vasiy.phone}
                                />
                            )}

                            {vasiy.email && (
                                <InfoRow
                                    icon={<BiMessage color="#98A2B3" />}
                                    text={vasiy.email}
                                />
                            )}

                            {vasiy.passport && (
                                <InfoRow
                                    icon={<RiPassportFill size={12} color="#98A2B3" />}
                                    text={vasiy.passport}
                                />
                            )}

                            {vasiy.location && (
                                <InfoRow
                                    icon={<MapPin size={12} color="#98A2B3" />}
                                    text={vasiy.location}
                                />
                            )}
                        </InfoCard>
                    );
                })}
        </div>
    );
}

// --- Har bir info kartasi uchun ---
function InfoCard({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-[#F9FAFB] p-[20px] w-full rounded-[10px]">
            <h2 className="text-[14px] font-medium capitalize">{title}</h2>
            <div className="w-full h-[1px] bg-[#EAECF0] my-[12px]" />
            {children}
        </div>
    );
}

// --- Har bir info qatori uchun ---
function InfoRow({ icon, text }: { icon: React.ReactNode; text?: string | null }) {
    if (!text) return null;
    return (
        <div className="w-full flex items-center gap-[6px] text-[14px] text-[#475467] mb-[12px] last:mb-0">
            {icon}
            <span className="text-[#475467]">{text}</span>
        </div>
    );
}