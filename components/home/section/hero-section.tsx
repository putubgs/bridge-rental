"use client";

import Image from "next/image";
import CarSearchForm from "../form/car-search-form";
import useLanguageStore from "@/store/useLanguageStore";

const HERO_IMAGE = "/assets/img/homepage-banner.png";

export default function HeroSection() {
  const language = useLanguageStore((state) => state.language);

  const contentByLanguage = {
    en: {
      mobileTitle: "Car rentals at your doorstep",
      title: "Car Rentals\nAt Your Doorstep",
      subtitle: "Looking for a vehicle in Jordan?",
    },
    ar: {
      mobileTitle: "تأجير السيارات عند عتبة داركم",
      title: "تأجير السيارات\nعند عتبة داركم",
      subtitle: "تبحث عن سيارة في الأردن؟",
    },
  };

  const content = contentByLanguage[language as keyof typeof contentByLanguage];

  return (
    <section
      className={`relative z-0 w-full px-0 pb-5 pt-10 text-white transition-all duration-500 md:h-screen md:max-h-[850px] md:px-20 md:pb-16 ${
        language === "ar" ? "rtl" : "ltr"
      }`}
    >
      <Image
        src={HERO_IMAGE}
        alt="Banner Image"
        fill
        priority
        className={`-z-10 hidden object-cover md:block ${
          language === "ar" ? "scale-x-[-1]" : ""
        }`}
        sizes="100vw"
      />
      <h2
        className={`my-[15px] flex w-full px-4 text-[20px] font-semibold text-[#494949] transition-all duration-500 md:hidden ${
          language === "ar" ? "justify-end text-end" : "justify-start text-start"
        }`}
      >
        {content.mobileTitle}
      </h2>
      <div className="block w-full md:hidden">
        <Image
          src={HERO_IMAGE}
          alt="Banner Image"
          width={1883}
          height={835}
          priority
          className="h-auto w-full transition-transform duration-500"
          style={{
            transform: language === "ar" ? "scaleX(-1)" : "scaleX(1)",
          }}
        />
      </div>
      <div
        className={`mx-auto flex h-full w-full max-w-screen-2xl flex-col justify-end gap-6 transition-all duration-500 ${
          language === "ar" ? "items-end text-right" : "items-start text-left"
        }`}
      >
        <h2 className="hidden whitespace-pre-line px-4 font-poppins text-[64px] font-semibold leading-none md:flex md:px-0">
          {content.title}
        </h2>
        <p className="hidden px-4 text-[28px] font-medium text-primary md:flex md:px-0">
          {content.subtitle}
        </p>
        <div className="w-full px-4 md:px-0">
          <CarSearchForm />
        </div>
      </div>
    </section>
  );
}
