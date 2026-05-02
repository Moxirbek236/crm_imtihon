import { BASE_URL_FILE } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { eduCoin } from "@/assets";
import { Package, Tag, Coins, Box, FileText, Calendar } from "lucide-react";
import { formatDate } from "@/lib/helpers/ui";

interface GiftsInfoStudentProps {
  giftData: any;
  isLoading?: boolean;
}

export default function GiftsInfoStudent({ giftData, isLoading }: GiftsInfoStudentProps) {
  if (isLoading) {
    return (
      <div className="mt-6">
        <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <Skeleton className="h-[400px] w-full" />
            <div className="p-8 space-y-6">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!giftData) {
    return (
      <div className="mt-6">
        <div className="bg-white border rounded-2xl shadow-sm p-12 text-center">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Sovg'a ma'lumotlari topilmadi</p>
        </div>
      </div>
    );
  }

  const imageSrc = giftData.img
    ? `${BASE_URL_FILE}/${giftData.img}`
    : "https://placehold.co/600x400";

  const categoryName =
    giftData.productDetails?.[0]?.ProductCategory?.name_uz || "Noma'lum";

  const infoItems = [
    {
      icon: Tag,
      label: "Kategoriya",
      value: categoryName,
      color: "text-purple-500",
      bgColor: "bg-purple-50",
    },
    {
      icon: Coins,
      label: "Narxi",
      value: `${giftData.price} Coin`,
      color: "text-amber-500",
      bgColor: "bg-amber-50",
      isCoin: true,
    },
    {
      icon: Box,
      label: "Mavjud soni",
      value: `${giftData.amount} dona`,
      color: "text-blue-500",
      bgColor: "bg-blue-50",
    },
    {
      icon: Calendar,
      label: "Qo'shilgan sana",
      value: giftData.createdAt ? formatDate(giftData.createdAt) : "-",
      color: "text-green-500",
      bgColor: "bg-green-50",
    },
  ];

  return (
    <div className="mt-6">
      <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
          {/* Left - Image Section */}
          <div className="relative bg-gradient-to-br from-gray-50 to-gray-100">
            <img
              src={imageSrc}
              alt={giftData.name_uz}
              className="w-full h-[300px] lg:h-[450px] object-cover"
            />
            {/* Status Badge */}
            <div className="absolute top-4 left-4">
              <span
                className={`px-3 py-1.5 text-xs font-medium rounded-full ${
                  giftData.status === "ACTIVE"
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {giftData.status === "ACTIVE" ? "Mavjud" : "Mavjud emas"}
              </span>
            </div>
            {/* Price Badge */}
            <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg flex items-center gap-2">
              <img src={eduCoin} alt="coin" className="w-6 h-6" />
              <span className="text-xl font-bold text-gray-900">{giftData.price}</span>
            </div>
          </div>

          {/* Right - Info Section */}
          <div className="p-6 lg:p-8 flex flex-col">
            {/* Product Name */}
            <div className="mb-6">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                {giftData.name_uz}
              </h2>
              <p className="text-gray-500 text-sm">
                Ushbu sovg'ani sotib olish uchun coinlaringizdan foydalaning
              </p>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {infoItems.map((item, index) => (
                <div
                  key={index}
                  className={`${item.bgColor} rounded-xl p-4 transition-all hover:scale-[1.02]`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <item.icon className={`h-4 w-4 ${item.color}`} />
                    <span className="text-xs text-gray-500">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {item.isCoin && (
                      <img src={eduCoin} alt="coin" className="w-4 h-4" />
                    )}
                    <span className="font-semibold text-gray-900">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            {giftData.description_uz && (
              <div className="flex-1 bg-gray-50 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">Tavsif</span>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {giftData.description_uz}
                </p>
              </div>
            )}

            {/* Roles if available */}
            {giftData.roles && giftData.roles.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <span className="text-xs text-gray-500">Kim sotib olishi mumkin:</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {giftData.roles.map((role: string) => (
                    <span
                      key={role}
                      className="px-2.5 py-1 bg-purple-50 text-purple-600 text-xs font-medium rounded-md"
                    >
                      {role === "TEACHER" ? "O'qituvchi" : role === "STUDENT" ? "O'quvchi" : role}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
