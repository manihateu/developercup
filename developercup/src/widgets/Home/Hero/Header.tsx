import Image from "next/image"
import Logo from "@/assets/images/Logo.svg"
import { montserrat } from "@/styles/fonts"

export const Header = () => {
    return (
        <div className={montserrat.className + " w-full flex flex-row items-center px-[120px] justify-between absolute z-2 py-2"}>
            <Image 
                src={Logo}
                priority
                alt="Logo"
                className="h-[60px] w-[120px]"
            />
            <div className="flex flex-row items-center gap-x-[80px]">
                <p className="font-[400] text-[16px] text-white">О нас</p>
                <p className="font-[400] text-[16px] text-white">Услуги</p>
                <p className="font-[400] text-[16px] text-white">Проекты</p>
                <p className="font-[400] text-[16px] text-white">Отзывы</p>
                <p className="font-[400] text-[16px] text-white">Новости</p>
                <p className="font-[400] text-[16px] text-white">Контакты</p>
            </div>
        </div>
    )
}