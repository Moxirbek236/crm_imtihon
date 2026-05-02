import CommonHeader from "../components/common/CommonHeader";
import Navbar from "../components/common/Navbar";
import { ChevronUp, ChevronDown } from "lucide-react";

import { useState } from "react";
import { group, mac } from "@/assets";
export default function Support() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const features = [
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M6.09436 11.2288C6.03221 10.8282 5.99996 10.4179 5.99996 10C5.99996 5.58172 9.60525 2 14.0526 2C18.4999 2 22.1052 5.58172 22.1052 10C22.1052 10.9981 21.9213 11.9535 21.5852 12.8345C21.5154 13.0175 21.4804 13.109 21.4646 13.1804C21.4489 13.2512 21.4428 13.301 21.4411 13.3735C21.4394 13.4466 21.4493 13.5272 21.4692 13.6883L21.8717 16.9585C21.9153 17.3125 21.9371 17.4895 21.8782 17.6182C21.8266 17.731 21.735 17.8205 21.6211 17.8695C21.4911 17.9254 21.3146 17.8995 20.9617 17.8478L17.7765 17.3809C17.6101 17.3565 17.527 17.3443 17.4512 17.3448C17.3763 17.3452 17.3245 17.3507 17.2511 17.3661C17.177 17.3817 17.0823 17.4172 16.893 17.4881C16.0097 17.819 15.0524 18 14.0526 18C13.6344 18 13.2237 17.9683 12.8227 17.9073M7.63158 22C10.5965 22 13 19.5376 13 16.5C13 13.4624 10.5965 11 7.63158 11C4.66668 11 2.26316 13.4624 2.26316 16.5C2.26316 17.1106 2.36028 17.6979 2.53955 18.2467C2.61533 18.4787 2.65322 18.5947 2.66566 18.6739C2.67864 18.7567 2.68091 18.8031 2.67608 18.8867C2.67145 18.9668 2.65141 19.0573 2.61134 19.2383L2 22L4.9948 21.591C5.15827 21.5687 5.24 21.5575 5.31137 21.558C5.38652 21.5585 5.42641 21.5626 5.50011 21.5773C5.5701 21.5912 5.67416 21.6279 5.88227 21.7014C6.43059 21.8949 7.01911 22 7.63158 22Z"
            stroke="#344054"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "Share team inboxes",
      desc: "Whether you have a team of 2 or 200, our shared team inboxes keep everyone on the same page and in the loop.",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="19"
          height="22"
          viewBox="0 0 19 22"
          fill="none"
        >
          <path
            d="M10.4999 1L1.59332 11.6879C1.24451 12.1064 1.07011 12.3157 1.06744 12.4925C1.06512 12.6461 1.13359 12.7923 1.25312 12.8889C1.39061 13 1.66304 13 2.2079 13H9.49986L8.49986 21L17.4064 10.3121C17.7552 9.89358 17.9296 9.68429 17.9323 9.50754C17.9346 9.35388 17.8661 9.2077 17.7466 9.11111C17.6091 9 17.3367 9 16.7918 9H9.49986L10.4999 1Z"
            stroke="#344054"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "Deliver instant answers",
      desc: "An all-in-one customer service platform that helps you balance everything your customers need to be happy.",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="21"
          height="21"
          viewBox="0 0 21 21"
          fill="none"
        >
          <path
            d="M9 2H5.8C4.11984 2 3.27976 2 2.63803 2.32698C2.07354 2.6146 1.6146 3.07354 1.32698 3.63803C1 4.27976 1 5.11984 1 6.8V15.2C1 16.8802 1 17.7202 1.32698 18.362C1.6146 18.9265 2.07354 19.3854 2.63803 19.673C3.27976 20 4.11984 20 5.8 20H14.2C15.8802 20 16.7202 20 17.362 19.673C17.9265 19.3854 18.3854 18.9265 18.673 18.362C19 17.7202 19 16.8802 19 15.2V12M10 7H14V11M13.5 2.5V1M17.4393 3.56066L18.5 2.5M18.5103 7.5H20.0103M1 12.3471C1.65194 12.4478 2.31987 12.5 3 12.5C7.38636 12.5 11.2653 10.3276 13.6197 7"
            stroke="#344054"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "Manage your team with reports",
      desc: "Measure what matters with our easy-to-use reports. Filter, export, and drill down on the data in a couple clicks.",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="19"
          viewBox="0 0 22 19"
          fill="none"
        >
          <path
            d="M8.49962 12C8.49962 12 9.81213 13.5 11.9996 13.5C14.1871 13.5 15.4996 12 15.4996 12M14.7496 7H14.7596M9.24962 7H9.25962M11.9996 18C16.694 18 20.4996 14.1944 20.4996 9.5C20.4996 4.80558 16.694 1 11.9996 1C7.3052 1 3.49962 4.80558 3.49962 9.5C3.49962 10.45 3.65547 11.3636 3.943 12.2166C4.05119 12.5376 4.10529 12.6981 4.11505 12.8214C4.12469 12.9432 4.1174 13.0286 4.08728 13.1469C4.05677 13.2668 3.98942 13.3915 3.85472 13.6408L2.21906 16.6684C1.98575 17.1002 1.86909 17.3161 1.8952 17.4828C1.91794 17.6279 2.00337 17.7557 2.1288 17.8322C2.2728 17.9201 2.51692 17.8948 3.00517 17.8444L8.12619 17.315C8.28127 17.299 8.35881 17.291 8.42949 17.2937C8.499 17.2963 8.54807 17.3029 8.61586 17.3185C8.68478 17.3344 8.77145 17.3678 8.94478 17.4345C9.89283 17.7998 10.9228 18 11.9996 18ZM15.2496 7C15.2496 7.27614 15.0258 7.5 14.7496 7.5C14.4735 7.5 14.2496 7.27614 14.2496 7C14.2496 6.72386 14.4735 6.5 14.7496 6.5C15.0258 6.5 15.2496 6.72386 15.2496 7ZM9.74962 7C9.74962 7.27614 9.52577 7.5 9.24962 7.5C8.97348 7.5 8.74962 7.27614 8.74962 7C8.74962 6.72386 8.97348 6.5 9.24962 6.5C9.52577 6.5 9.74962 6.72386 9.74962 7Z"
            stroke="#344054"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "Connect with customers",
      desc: "Solve a problem or close a sale in real-time with chat. If no one is available, customers are routed to email.",
    },
  ];

  const faqs = [
    {
      question: "Is there a free trial available?",
      answer:
        "Yes, you can try us for free for 30 days. If you want, we’ll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible.",
    },
    {
      question: "Can I change my plan later?",
      answer:
        "Yes, you can upgrade or downgrade your plan at any time from your account settings.",
    },
    {
      question: "What is your cancellation policy?",
      answer:
        "You can cancel your subscription at any time, and your account will remain active until the end of the billing period.",
    },
    {
      question: "Can other info be added to an invoice?",
      answer:
        "Yes, you can add custom billing information, such as VAT numbers or company names, from the billing settings page.",
    },
    {
      question: "How does billing work?",
      answer:
        "Billing is processed automatically on a monthly or yearly basis, depending on the plan you choose.",
    },
    {
      question: "How do I change my account email?",
      answer:
        "You can change your account email address from your profile settings at any time.",
    },
  ];
  return (
    <div className="p-6 min-vh-100">
      <CommonHeader
        title={"Support"}
        desc={
          "Powerful, self-serve product and growth analytics to help you convert, engage, and retain more users."
        }
      />

      <section className="w-full  py-24">
        <div className=" mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center justfy-between">
          <div className="space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              {features.map((item, i) => (
                <div
                  key={i}
                  className="
    flex flex-col items-start 
    min-w-[240px] 
    gap-[20px] 
    flex-1
  "
                >
                  <div
                    className="
    flex 
    items-center 
    justify-center 
    w-12 
    h-12 
    p-3 
    rounded-[10px] 
    border 
    border-[#EAECF0] 
    shadow-[0_1px_2px_0_rgba(16,24,40,0.05)]
  "
                  >
                    {item.icon}
                  </div>

                  <h3 className="text-[20px] font-semibold leading-[30px] text-[#101828] font-[Nunito]">
                    {item.title}
                  </h3>

                  <p className="text-[#475467] text-[16px] font-normal leading-[24px] font-[Nunito]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="">
            <img src={mac} alt="Dashboard preview" />
          </div>
        </div>
      </section>

      <section className="w-full bg-white rounded-[16px] flex flex-col items-center gap-8 px-8 py-10">
        <div className="w-full  mx-auto">
          <div className="w-full space-y-4">
            {faqs.map((item, index) => (
              <div
                key={index}
                className={`w-full flex flex-col items-start rounded-[16px] bg-[#F9FAFB] px-8 transition-all ${
                  openIndex === index
                    ? "border border-gray-200"
                    : "border border-gray-200"
                }`}
              >
                <button
                  onClick={() =>
                    setOpenIndex(openIndex === index ? null : index)
                  }
                  className="w-full flex items-center justify-between py-5 text-left"
                >
                  <div className="flex items-center gap-[12px]">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="22"
                      height="22"
                      viewBox="0 0 22 22"
                      fill="none"
                    >
                      <path
                        d="M7 11H15M21 11C21 16.5228 16.5228 21 11 21C5.47715 21 1 16.5228 1 11C1 5.47715 5.47715 1 11 1C16.5228 1 21 5.47715 21 11Z"
                        stroke="#98A2B3"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="w-full text-[18px] font-medium leading-[28px] text-[#101828] font-[Nunito]">
                      {item.question}
                    </span>
                  </div>

                  {openIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>

                {openIndex === index && (
                  <div className="w-full pb-6 text-[16px] font-normal leading-[24px] text-[#475467] font-[Nunito]">
                    {item.answer}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-16 w-full flex flex-col md:flex-row items-center justify-between bg-[#F9FAFB] rounded-2xl px-8 py-8 gap-6">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="flex -space-x-2">
                <img
                  src={group}
                  alt=""
                  className="w-10 h-10 rounded-full border-2 border-white"
                />
              </div>
              <div>
                <h4 className="text-[18px] font-semibold text-[#101828] font-[Nunito]">
                  Hali ham savollar bormi?
                </h4>
                <p className="text-[#475467] text-[16px] font-normal leading-[24px] font-[Nunito]">
                  Kerakli javobni topa olmadingizmi? Iltimos, do'stona jamoamiz
                  bilan suhbatlashing.
                </p>
              </div>
            </div>

            <a
              href="#"
              className="
    flex items-center justify-center gap-3
    px-4 py-[10px]
    rounded-[8px]
    bg-black 
    text-white text-[16px] font-semibold leading-[24px] font-[Nunito]
    shadow-sm transition
    hover:bg-[#111]
  "
            >
              <svg
                className="relative"
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
              >
                <circle
                  cx="11"
                  cy="11"
                  r="10.5"
                  fill="url(#paint0_linear_26080_41369)"
                />
                <defs>
                  <linearGradient
                    id="paint0_linear_26080_41369"
                    x1="11"
                    y1="0.5"
                    x2="11"
                    y2="21.5"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stop-color="#37BBFE" />
                    <stop offset="1" stop-color="#007DBB" />
                  </linearGradient>
                </defs>
              </svg>
              <svg
                className="ml-[-30px] z-99"
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="12"
                viewBox="0 0 13 12"
                fill="none"
              >
                <path
                  d="M12.2399 1.65659C12.3334 1.05249 11.7591 0.575665 11.2219 0.811497L0.523613 5.50863C0.138421 5.67775 0.166597 6.26119 0.5661 6.38842L2.77236 7.09101C3.19344 7.2251 3.64939 7.15577 4.01709 6.90173L8.99123 3.4652C9.14123 3.36157 9.30472 3.57485 9.17657 3.70697L5.59608 7.39849C5.24876 7.75658 5.3177 8.36337 5.73548 8.62536L9.74422 11.1392C10.1938 11.4212 10.7723 11.1379 10.8564 10.5946L12.2399 1.65659Z"
                  fill="white"
                />
              </svg>
              Biz bilan bog‘laning
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
