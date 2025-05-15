import { Montserrat } from "next/font/google";

export const montserrat = Montserrat({
    subsets: ["cyrillic", "latin"],
    style: ["italic", "normal"],
    weight: ["400", "500", "600", "700", "800", "900", "100", "200", "300"]
})