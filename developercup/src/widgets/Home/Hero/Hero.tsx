import { Button } from "@/components/Button"
import Background from "@/components/vanta.background"
import Image from "next/image"
import FirstImage from "@/assets/images/uwD2RTfN.jpg"
import SecondImage from "@/assets/images/7jr3YyEb.jpg"
import Icon from "@/assets/images/Frame.svg"

export const Hero = () => {
    return (
        <Background className="py-[100px] px-3 sm:px-12 lg:px-[120px]">
            <div className="">
                <div className="flex flex-row ">
                    <p className="text-[40px] lg:text-[75px] xl:text-[100px] font-bold text-[#fff]">Креативная</p>
                </div>
                <div className="flex flex-row items-center gap-x-[24px]">
                    <Image alt="" src={FirstImage} className="rounded-full hidden sm:block object-cover w-full h-[75px] lg:h-[100px] bg-[#606060] ml-[-25%] max-w-1/2"></Image>                
                    <p className="text-[40px] lg:text-[75px] xl:text-[100px] font-bold text-[#6E29E8]">Студия</p>
                </div>
                <div className="flex flex-row items-center gap-x-[24px]">
                    <p className="text-[40px] lg:text-[75px] xl:text-[100px] font-bold text-[#fff]">Разработки</p>
                    <div className="relative w-full hidden sm:block">
                        <Image alt="" src={SecondImage} className=" rounded-full object-cover w-full h-[75px] lg:h-[100px] bg-[#606060]"></Image>                
                        <div className="absolute mt-[5px] ml-[5px] top-0 left-0 h-[65px] w-[65px] lg:h-[90px] lg:w-[90px] rounded-full bg-white flex items-center justify-center">
                            <Image src={Icon} alt="" className="w-7 h-7 lg:w-14 lg:h-14"/>
                        </div>
                    </div>
                </div>
            </div>
        </Background>
    )
}