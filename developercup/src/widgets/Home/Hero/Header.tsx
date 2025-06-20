import Image from "next/image"
import Logo from "@/assets/images/Logo.svg"
import { montserrat } from "@/styles/fonts"
import Link from "next/link"

export const Header = () => {
    return (
        <div className={montserrat.className + " w-full flex flex-row items-center px-3 sm:px-12 lg:px-[120px] justify-between absolute z-2 py-2"}>
            {/* <Image 
                src={Logo}
                priority
                alt="Logo"
                className="h-[60px] w-[120px]"
            /> */}
            <h2 className="text-white text-[26px]">Developercup</h2>
            <div className="flex-row items-center gap-x-[80px] hidden md:flex">
                <Link href={"/services"} className="font-[400] text-[16px] text-white">Услуги</Link>
                <Link href={"/projects"} className="font-[400] text-[16px] text-white">Проекты</Link>
                <Link href={"/reviews"} className="font-[400] text-[16px] text-white">Отзывы</Link>
            </div>
        </div>
    )
}