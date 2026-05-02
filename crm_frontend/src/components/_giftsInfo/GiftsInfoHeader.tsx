import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useGetProfileQuery } from "@/features/user/userApi";
import { Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function GiftsInfoHeader({ name }) {
  const { t } = useTranslation();
  const { role } = useAuth();
  return (
    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between w-full gap-6">
      <div>
        <div className="flex items-center text-sm text-gray-500 mb-3">
          <Link to="/" className="hover:text-gray-700 cursor-pointer">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
            >
              <path
                d="M5.66667 13.1663H12.3333M8.18141 1.30297L2.52949 5.6989C2.15168 5.99276 1.96278 6.13968 1.82669 6.32368C1.70614 6.48667 1.61633 6.67029 1.56169 6.86551C1.5 7.0859 1.5 7.32521 1.5 7.80384V13.833C1.5 14.7664 1.5 15.2331 1.68166 15.5896C1.84144 15.9032 2.09641 16.1582 2.41002 16.318C2.76654 16.4996 3.23325 16.4996 4.16667 16.4996H13.8333C14.7668 16.4996 15.2335 16.4996 15.59 16.318C15.9036 16.1582 16.1586 15.9032 16.3183 15.5896C16.5 15.2331 16.5 14.7664 16.5 13.833V7.80384C16.5 7.32521 16.5 7.0859 16.4383 6.86551C16.3837 6.67029 16.2939 6.48667 16.1733 6.32368C16.0372 6.13968 15.8483 5.99276 15.4705 5.69891L9.81859 1.30297C9.52582 1.07526 9.37943 0.9614 9.21779 0.917634C9.07516 0.879018 8.92484 0.879018 8.78221 0.917634C8.62057 0.9614 8.47418 1.07526 8.18141 1.30297Z"
                stroke="#667085"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>

          <span className="mx-2 text-gray-400">›</span>
          <Link to="/gifts" className="hover:text-gray-700 cursor-pointer">
            {t("GiftsHeaderSovg‘alar")}
          </Link>
          <span className="mx-2 text-gray-400">›</span>
          <span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded-md">
            {name}
          </span>
        </div>

        <h1 className="text-2xl font-semibold text-gray-900 mb-2">{name}</h1>
        <p className="text-sm text-gray-500 max-w-3xl">
          {t("GiftsheaderTitleslarge")}
        </p>
      </div>

      {role !== "STUDENT" && role !== "SCHOOL_STUDENT" && (
        <div className="flex items-center gap-3 mt-[70px]">
          <Button
            variant="outline"
            className="border-gray-300 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <Pencil size={18} className="mr-2" /> {t("GiftsHeaderEdit")}
          </Button>

          <Button className="bg-red-500 hover:bg-red-600 text-white rounded-lg px-5">
            <Trash2 size={18} className="mr-2" />
            {t("GiftsHeaderDelete")}
          </Button>
        </div>
      )}
    </div>
  );
}
