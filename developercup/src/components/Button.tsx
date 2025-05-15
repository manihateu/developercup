import Link from "next/link"
import React from "react"

export const Button = ({title, action_type, to, className, ...rest}: { title: string, action_type?: "link" | "button", to?: string } & React.ComponentPropsWithoutRef<"button">) => {
    if (action_type === "link") {
        return (
            <Link href={to as string} className={"px-[44px] py-[21px] bg-[#A3E635] font-[400] text-[20px] cursor-pointer"}>{title}</Link>
        )
    }
    else { 
        return (
            <button className={"px-[44px] py-[21px] bg-[#A3E635] font-[400] text-[20px] cursor-pointer"} {...rest}>{title}</button>
        )
    }
}