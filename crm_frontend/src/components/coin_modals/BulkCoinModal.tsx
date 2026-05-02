import { useTranslation } from "react-i18next";
import { useState, useEffect, useMemo, memo, useCallback } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Plus, Minus, Loader2, RefreshCw } from "lucide-react";
import { BASE_URL_FILE } from "@/lib/constants";
import { useGetPlusReasonsQuery, useGetMinusReasonsQuery } from "@/features/coin-category/coinReasonApi";
import { useAuth } from "@/contexts/AuthContext";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Student {
    id: number;
    studentId?: number;
    fullname: string;
    photo?: string;
    status?: string;
    isPresent?: boolean; // Davomat holati
}

interface Lesson {
    lessonStart: number;
    name: string;
}

interface BulkCoinModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    students: Student[];
    todayLessons?: Lesson[];
    type: "plus" | "minus"; // Coin qo'shish yoki ayirish
    onSubmit: (data: { studentId: number; reasonId: number; count: number; lessonStart?: number }[]) => void;
    isLoading?: boolean;
}

const EMPTY_ARRAY: any[] = [];

const BulkCoinModal = memo(function BulkCoinModal({
    open,
    onOpenChange,
    students,
    todayLessons = EMPTY_ARRAY,
    type,
    onSubmit,
    isLoading = false,
}: BulkCoinModalProps) {
    const { branchId, user } = useAuth();
    const { t } = useTranslation();
    const userRole = user?.role || "";
    const [selectedReasonIds, setSelectedReasonIds] = useState<Map<string, number>>(new Map()); // key: lessonStart
    const [coinValues, setCoinValues] = useState<Map<string, number>>(new Map()); // key: `${lessonStart}-${studentId}`
    const [activeTab, setActiveTab] = useState<string>("");

    // Plus yoki Minus sabablari
    const { data: plusReasonsData, isLoading: plusLoading } = useGetPlusReasonsQuery(Number(branchId), {
        skip: type !== "plus" || !branchId || !open,
    });

    const { data: minusReasonsData, isLoading: minusLoading } = useGetMinusReasonsQuery(Number(branchId), {
        skip: type !== "minus" || !branchId || !open,
    });

    const isReasonsLoading = type === "plus" ? plusLoading : minusLoading;

    const reasons = useMemo(() => {
        const data = type === "plus" ? plusReasonsData?.data : minusReasonsData?.data;
        // role massiv sifatida keladi, shuning uchun includes ishlatamiz
        return data?.filter((r) => Array.isArray(r.role) ? r.role.includes("TEACHER") : r.role === "TEACHER") || [];
    }, [type, plusReasonsData, minusReasonsData]);

    // Tanlangan sababning max_coin qiymati (current tab uchun)
    const currentLessonStartStr = activeTab || (todayLessons.length > 0 ? todayLessons[0].lessonStart.toString() : "1");
    const currentReasonId = selectedReasonIds.get(currentLessonStartStr) || null;

    const currentSelectedReason = useMemo(() => {
        return reasons.find((r) => r.id === currentReasonId);
    }, [reasons, currentReasonId]);

    const maxCoin = currentSelectedReason?.max_coin || 0;

    // Filtrlangan talabalar
    const filteredStudents = useMemo(() => {
        // Avval faqat ACTIVE va FREEZ o'quvchilarni olish
        const validStudents = students.filter((s) =>
            s.status === "ACTIVE" || s.status === "FREEZ" || !s.status
        );

        // Plus uchun faqat kelganlar, Minus uchun barcha yaroqli o'quvchilar
        if (type === "plus") {
            return validStudents.filter((s) => s.isPresent === true);
        }
        return validStudents;
    }, [students, type]);

    // Modal ochilganda reset va birinchi tabni tanlash
    // Dependency listdan todayLessons va activeStudents ni chiqardik, faqat 'open' va todayLessons array o'zgargandagina ishlaydi
    useEffect(() => {
        if (open) {
            setSelectedReasonIds(new Map());
            setCoinValues(new Map());
            if (todayLessons && todayLessons.length > 0) {
                setActiveTab(todayLessons[0].lessonStart.toString());
            } else {
                setActiveTab(""); // activeTab "" bo'lsa currentLessonStartStr "1" ga o'tadi
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    // Faqat joriy tabdagi sabab o'zgarganida o'sha tabdagi o'quvchilarni to'ldirish
    const handleReasonChange = (reasonId: number) => {
        const lessonStartStr = currentLessonStartStr;
        const selectedReason = reasons.find(r => r.id === reasonId);
        const reasonMaxCoin = selectedReason?.max_coin || 0;

        setSelectedReasonIds(prev => {
            const newMap = new Map(prev);
            newMap.set(lessonStartStr, reasonId);
            return newMap;
        });

        if (reasonMaxCoin > 0) {
            setCoinValues(prev => {
                const newMap = new Map(prev);
                filteredStudents.forEach(student => {
                    const studentId = student.studentId || student.id;
                    const key = `${lessonStartStr}-${studentId}`;
                    newMap.set(key, reasonMaxCoin);
                });
                return newMap;
            });
        }
    };

    // Coin qiymatini o'zgartirish
    const handleCoinChange = useCallback((studentId: number, lessonStartStr: string, delta: number) => {
        setCoinValues((prev) => {
            const newMap = new Map(prev);
            const key = `${lessonStartStr}-${studentId}`;
            const currentValue = newMap.get(key) || 0;
            const newValue = Math.max(0, Math.min(maxCoin, currentValue + delta));
            newMap.set(key, newValue);
            return newMap;
        });
    }, [maxCoin]);

    // Yuborish
    const handleSubmit = useCallback(() => {
        const data: { studentId: number; reasonId: number; count: number; lessonStart: number }[] = [];
        const lessonsToLoop = todayLessons.length > 0 ? todayLessons : [{ lessonStart: 1, name: "" }];

        lessonsToLoop.forEach((lesson) => {
            const lessonStartStr = lesson.lessonStart.toString();
            const reasonId = selectedReasonIds.get(lessonStartStr);

            if (reasonId) {
                filteredStudents.forEach((student) => {
                    const studentId = student.studentId || student.id;
                    const key = `${lessonStartStr}-${studentId}`;
                    const count = coinValues.get(key) || 0;

                    if (count > 0) {
                        data.push({
                            studentId,
                            reasonId,
                            count,
                            lessonStart: lesson.lessonStart
                        });
                    }
                });
            }
        });

        onSubmit(data);
    }, [selectedReasonIds, filteredStudents, coinValues, todayLessons, onSubmit]);

    // Statistika - current tab uchun
    const currentTabCoinsSum = filteredStudents.reduce((sum, student) => {
        const studentId = student.studentId || student.id;
        return sum + (coinValues.get(`${currentLessonStartStr}-${studentId}`) || 0);
    }, 0);
    const currentTabStudentsWithCoins = filteredStudents.filter(student => (coinValues.get(`${currentLessonStartStr}-${(student.studentId || student.id)}`) || 0) > 0).length;

    // Jami statistika (barcha tablar bo'yicha) ustida ishlash uchun ham saqlasak bo'ladi
    const totalCoinsSum = Array.from(coinValues.values()).reduce((sum, v) => sum + v, 0);

    // Sana ko'rsatish
    const formattedDate = useMemo(() => {
        let dateObj = new Date();
        // @ts-ignore
        if (todayLessons && todayLessons.length > 0 && todayLessons[0].date) {
            // @ts-ignore
            dateObj = new Date(todayLessons[0].date);
        }

        const day = String(dateObj.getDate()).padStart(2, "0");
        const month = String(dateObj.getMonth() + 1).padStart(2, "0");
        const year = dateObj.getFullYear();
        return `${day}.${month}.${year}`;
    }, [todayLessons]);

    // Faqat TEACHER rolidagi uchun (school context) ko'rsatamiz tablarni. Aslida userRole ni tekshirish shart emas, chunki bugungi darslar `todayLessons` da keladi. Qolaversa 1 tadan ko'p bo'lsa.
    const showTabs = todayLessons && todayLessons.length > 1;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col p-0 overflow-hidden">
                <div className="p-4 pb-2">
                    <DialogHeader>
                        <div className="flex items-center justify-between w-full">
                            <div>
                                <DialogTitle className="text-lg">
                                    {type === "plus" ? t("CenterTeacher_Dashboard_Coin qo'shish") : t("CenterTeacher_Dashboard_Coin ayirish")}
                                </DialogTitle>
                                <DialogDescription className="text-sm text-muted-foreground mt-1 mb-2">
                                    {formattedDate} • {filteredStudents.length} {t("CenterTeacher_Dashboard_ta o'quvchi")}
                                </DialogDescription>
                            </div>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 mr-6 rounded-full"
                                onClick={() => {
                                    setCoinValues(new Map());
                                    setSelectedReasonIds(new Map());
                                }}
                                title={t("CenterTeacher_Dashboard_Tozalash / Yangilash")}
                            >
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                        </div>
                    </DialogHeader>

                    {showTabs && (
                        <div className="mb-4">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className="w-full grid" style={{ gridTemplateColumns: `repeat(${todayLessons.length}, minmax(0, 1fr))` }}>
                                    {todayLessons.map((lesson) => (
                                        <TabsTrigger
                                            key={lesson.lessonStart}
                                            value={lesson.lessonStart.toString()}
                                            className="text-xs sm:text-sm"
                                        >
                                            {lesson.lessonStart}-{t("CenterTeacher_Dashboard_dars")}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </Tabs>
                        </div>
                    )}

                    {/* Sabab tanlash */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            {t("CenterTeacher_Dashboard_Sabab tanlang")} {showTabs ? `(${currentLessonStartStr}-${t("CenterTeacher_Dashboard_dars uchun")})` : ""}
                        </label>
                        <Select
                            value={currentReasonId?.toString() || ""}
                            onValueChange={(value) => handleReasonChange(Number(value))}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder={t("CenterTeacher_Dashboard_Sababni tanlang...")} />
                            </SelectTrigger>
                            <SelectContent>
                                {reasons.map((reason) => (
                                    <SelectItem key={reason.id} value={reason.id.toString()}>
                                        <div className="flex items-center justify-between w-full gap-4">
                                            <span>{reason.reason_uz}</span>
                                            <span className="text-xs text-muted-foreground">
                                                (max: {reason.max_coin} coin)
                                            </span>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Statistika */}
                    {currentReasonId && (
                        <div className="flex flex-col gap-1.5 p-2.5 bg-gray-50 rounded-lg mb-3">
                            <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">
                                {showTabs ? `${currentLessonStartStr}-${t("CenterTeacher_Dashboard_dars bo'yicha statistika")}` : t("CenterTeacher_Dashboard_Statistika")}
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-sm text-gray-600">{t("CenterTeacher_Dashboard_Jami coin")}:</span>
                                    <span className={`text-lg font-bold ${type === "plus" ? "text-green-600" : "text-red-600"}`}>
                                        {type === "plus" ? "+" : "-"}{currentTabCoinsSum}
                                    </span>
                                </div>
                                <div className="h-4 w-px bg-gray-300" />
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-600">{t("CenterTeacher_Dashboard_O'quvchilar")}:</span>
                                    <span className="text-sm font-medium">{currentTabStudentsWithCoins}/{filteredStudents.length}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="overflow-y-auto max-h-[50vh] min-h-0 mx-3 sm:mx-6 mb-2 border rounded-lg">
                    {isReasonsLoading ? (
                        <div className="flex items-center justify-center h-40 text-gray-500 text-sm gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            {t("CenterTeacher_Dashboard_Yuklanmoqda...")}
                        </div>
                    ) : !currentReasonId ? (
                        <div className="flex items-center justify-center h-40 text-gray-500 text-sm text-center px-4">
                            {t("CenterTeacher_Dashboard_Ushbu dars uchun avval sababni tanlang")}
                        </div>
                    ) : filteredStudents.length === 0 ? (
                        <div className="flex items-center justify-center h-40 text-gray-500 text-sm text-center px-4">
                            {type === "plus" ? t("CenterTeacher_Dashboard_O'quvchilarning hech biri qatnashmagan") : t("CenterTeacher_Dashboard_O'quvchilar topilmadi")}
                        </div>
                    ) : (
                        <div className="divide-y">
                            {filteredStudents.map((student) => {
                                const studentId = student.studentId || student.id;
                                const coinValue = coinValues.get(`${currentLessonStartStr}-${studentId}`) || 0;

                                return (
                                    <div
                                        key={studentId}
                                        className="flex items-center justify-between px-2 sm:px-4 py-1.5 sm:py-2 hover:bg-gray-50 transition-colors gap-2"
                                    >
                                        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                                            <Avatar className="h-7 w-7 sm:h-9 sm:w-9 flex-shrink-0">
                                                {student.photo ? (
                                                    <AvatarImage
                                                        src={`${BASE_URL_FILE}/${student.photo}`}
                                                        alt={student.fullname}
                                                    />
                                                ) : null}
                                                <AvatarFallback className="text-xs sm:text-sm">
                                                    {student.fullname.charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-xs sm:text-sm font-medium text-gray-900 truncate max-w-[120px] sm:max-w-none">
                                                    {student.fullname}
                                                </span>
                                                <span className="text-[10px] sm:text-xs text-gray-500">
                                                    Max: {maxCoin} coin
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleCoinChange(studentId, currentLessonStartStr, -1)}
                                                disabled={coinValue <= 0}
                                                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600" />
                                            </button>

                                            <span className={`w-8 sm:w-10 text-center text-base sm:text-lg font-bold ${coinValue > 0
                                                ? type === "plus" ? "text-green-600" : "text-red-600"
                                                : "text-gray-400"
                                                }`}>
                                                {coinValue}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => handleCoinChange(studentId, currentLessonStartStr, 1)}
                                                disabled={coinValue >= maxCoin}
                                                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="p-4 sm:p-5 pt-2 border-t bg-background">
                    {totalCoinsSum > 0 && showTabs && (
                        <div className="flex items-center justify-between w-full p-3 bg-indigo-50/50 rounded-lg mb-3 border border-indigo-100/50">
                            <span className="text-sm font-medium text-indigo-900">{t("CenterTeacher_Dashboard_Barcha darslar bo'yicha jami")}:</span>
                            <span className={`text-base font-bold ${type === "plus" ? "text-green-600" : "text-red-600"}`}>
                                {type === "plus" ? "+" : "-"}{totalCoinsSum} {t("CenterTeacher_Dashboard_coin")}
                            </span>
                        </div>
                    )}
                    <DialogFooter className="gap-3">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                        >
                            {t("CenterTeacher_Dashboard_Bekor qilish")}
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={selectedReasonIds.size === 0 || totalCoinsSum === 0 || isLoading}
                            className={type === "plus" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
                        >
                            {isLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                            {type === "plus" ? t("CenterTeacher_Dashboard_Coin qo'shish yuborish") : t("CenterTeacher_Dashboard_Coin ayirish yuborish")}
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
});

export default BulkCoinModal;
