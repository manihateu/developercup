import { Button } from "@/components/Button";
import Background from "@/components/vanta.background";
import Image from "next/image";
import FirstImage from "@/assets/images/uwD2RTfN.jpg";
import SecondImage from "@/assets/images/7jr3YyEb.jpg";
import Icon from "@/assets/images/Frame.svg";

export const Hero = () => {
  return (
    <Background className="py-[100px] px-3 sm:px-12 lg:px-[120px]">
      <div className="flex flex-col items-start gap-y-3">
        <div className="rounded-xl bg-[#101342] p-3">
          <p className="text-white">Кто мы?</p>
        </div>
        <div className="flex flex-col leading-none uppercase ">
          <p className="text-[40px] lg:text-[75px] xl:text-[100px] font-bold text-[#fff]">
            Креативная
          </p>
          <p className="text-[40px] lg:text-[75px] xl:text-[100px] font-bold text-[#fff]">
            Студия
          </p>
          <p className="text-[40px] lg:text-[75px] xl:text-[100px] font-bold text-[#fff]">
            Разработки
          </p>
        </div>
      </div>
    </Background>
  );
};
