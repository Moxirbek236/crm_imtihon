import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { eduCoin } from "@/assets";

import { useLoginMutation } from "@/features/auth/authApi";
import { userApi } from "@/features/user/userApi";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/app/store";
import { setCredentials } from "@/features/auth/authSlice";
import { loginSchema, type LoginFormData } from "@/zodSchemas/loginSchema";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { Link, useNavigate } from "react-router-dom";
import Telegram from "@/components/svg/Telegram";

import { clearUser } from "@/features/user/userSlice";
import { clearBranchId } from "@/features/branchs/branchSlice";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { DavomatCard } from "./LoginInformation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { slides } from "@/lib/constants";
import { branchesApi } from "@/features/branchs/branchApi";

export default function LoginPage() {
  const [login, { isLoading, error }] = useLoginMutation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // State for password visibility
  const [showPassword, setShowPassword] = useState(false);

  // ✅ React Hook Form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      // Bo'sh joylar, tire, qavs va boshqa belgilarni tozalash
      let identifier = data.identifier
        .trim()
        .replace(/[\s\-\(\)\u00A0\u200B]/g, "");
      const password = data.password.trim();

      // Telefon raqam formatlarini normalize qilish
      // +998 bilan boshlansa -> 998...
      if (identifier.startsWith("+998")) {
        identifier = "998" + identifier.slice(4);
      } else if (identifier.startsWith("+")) {
        identifier = identifier.slice(1);
      }
      // 998 bilan boshlanmasa va raqam bo'lsa, 998 qo'shish
      if (/^\d{9}$/.test(identifier)) {
        identifier = "998" + identifier;
      }

      const cleanedData = { identifier, password };

      const result = await login(cleanedData).unwrap();

      dispatch(setCredentials(result));
      dispatch(clearUser());
      dispatch(clearBranchId());
      dispatch(userApi.util.resetApiState());
      dispatch(branchesApi.util.resetApiState());
      navigate("/", { replace: true });
    } catch (err) {
      toast.error("Tizimga kirishda Xatolik");
    }
  };

  return (
    <div className="flex min-h-screen lg:h-screen bg-white">
      {/* Chap qism */}
      <div className="lg:w-1/2 w-full min-h-screen bg-white p-4 sm:p-6 md:p-8 flex flex-col">
        {/* Logo */}
        <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
          <img
            src={eduCoin}
            alt="EduCoin"
            width={28}
            height={28}
            className="sm:w-8 sm:h-8"
          />
          <span className="italic font-bold text-lg sm:text-xl text-purple-700">
            EduCoin
          </span>
        </div>

        {/* Form */}
        <div className="flex-1 flex items-center justify-center py-4 sm:py-8">
          <div className="w-full max-w-sm px-2 sm:px-0">
            <h2 className="text-[#101828] text-center lg:text-start font-semibold text-xl sm:text-2xl mb-2 sm:mb-3">
              Kirish
            </h2>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-4 sm:mt-8 space-y-4 sm:space-y-5"
            >
              {/* Identifier */}
              <div>
                <Label htmlFor="identifier" className="text-sm sm:text-base">
                  Telefon nomer yoki email manzil kiriting
                </Label>
                <Input
                  id="identifier"
                  type="text"
                  placeholder="Telefon nomer yoki email"
                  className="mt-1 h-10 sm:h-11 text-sm sm:text-base"
                  {...register("identifier")}
                />
                {errors.identifier && (
                  <p className="text-red-500 text-xs sm:text-sm mt-1">
                    {errors.identifier.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="relative">
                <Label htmlFor="password" className="text-sm sm:text-base">
                  Parol
                </Label>
                <div className="relative mt-1">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Sizga berilgan parolni kiriting"
                    className="pr-10 h-10 sm:h-11 text-sm sm:text-base"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" />
                    ) : (
                      <Eye className="h-4 w-4 sm:h-5 sm:w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs sm:text-sm mt-1">
                    {errors.password.message}
                  </p>
                )}
                {error && (
                  <div className="text-xs sm:text-sm mt-3 sm:mt-4 text-red-500">
                    {(error as any)?.data?.message ||
                      (error as any)?.message ||
                      "An error occurred"}
                  </div>
                )}
                <span className="block mt-1 text-[#475467] text-xs sm:text-sm">
                  Berilgan parol kamida 8 ta bo'lishi kerak.
                </span>
              </div>

              {/* Button */}
              <Button
                type="submit"
                className="bg-[#7F56D9] hover:bg-[#6a3ec9] text-white w-full h-10 sm:h-11 text-sm sm:text-base mt-4 sm:mt-6"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2 sm:gap-3">
                    <h4 className="text-base sm:text-lg">Yuklanmoqda...</h4>{" "}
                    <Spinner />
                  </div>
                ) : (
                  <span>Platformaga Kirish</span>
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <Link
          to={"https://t.me/educoinadmin"}
          className="flex items-center justify-between text-[#475467] text-xs sm:text-sm mt-4"
        >
          <span>© EduCoin 2025</span>
        </Link>
      </div>

      {/* O'ng qism */}
      <div className="w-1/2 h-screen rounded-l-[40px] xl:rounded-l-[80px] bg-gradient-to-t from-[#7028E4] to-[#E5B2CA] hidden lg:flex flex-col items-center justify-center relative px-4 xl:px-8">
        <DavomatCard />
        <Swiper
          modules={[Pagination, Autoplay, Navigation]}
          navigation={{
            nextEl: ".custom-swiper-next",
            prevEl: ".custom-swiper-prev",
          }}
          pagination={{
            clickable: true,
            bulletClass: "swiper-pagination-bullet !bg-white !opacity-50",
            bulletActiveClass: "!bg-white !opacity-100",
          }}
          autoplay={{ delay: 4000 }}
          loop
          className="mt-6 xl:mt-8 w-full h-[100px] xl:h-[120px] max-w-md xl:max-w-lg text-center relative pb-10 xl:pb-14"
        >
          {slides.map((slide, i) => (
            <SwiperSlide key={i}>
              <div className="flex flex-col items-center space-y-2 xl:space-y-4 px-8">
                <h2 className="text-lg xl:text-2xl font-semibold text-white">
                  {slide.title}
                </h2>
                <p className="text-[#E9D7FE] text-sm xl:text-base max-w-[400px] xl:w-[456px] mx-auto">
                  {slide.text}
                </p>
              </div>
            </SwiperSlide>
          ))}
          <button
            className="custom-swiper-prev absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/60 rounded-full p-1.5 xl:p-2"
            type="button"
            aria-label="Previous"
          >
            <svg
              width="20"
              height="20"
              className="xl:w-6 xl:h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            className="custom-swiper-next absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/60 rounded-full p-1.5 xl:p-2"
            type="button"
            aria-label="Next"
          >
            <svg
              width="20"
              height="20"
              className="xl:w-6 xl:h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </Swiper>
      </div>
    </div>
  );
}
