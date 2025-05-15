import { Button } from "@/components/Button"
import Background from "@/components/vanta.background"

export const Hero = () => {
    return (
        <Background className="py-[300px] px-[120px]">
            <div className="w-full flex items-center justify-start">
                <div className="flex flex-col gap-y-[32px] items-start">
                    <h1 className="text-white font-[700] text-[60px]"> <span className="text-[#A3E635]">Веб-разработка</span> <br /> без лишнего</h1>
                    <p className="text-[28px] font-[400] text-[#ffffff]">Создаём современные, быстрые и минималистичные сайты и веб-приложения под ключ. От идеи до продакшена.</p>
                    <Button title="Хочу сайт!"/>
                </div>
            </div>
        </Background>
    )
}