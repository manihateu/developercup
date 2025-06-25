"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { montserrat } from "@/styles/fonts";
import { Menu, X } from "lucide-react";
import Logo from "@/assets/images/logo_bg.jpg";
import Image from "next/image";

export const Header = () => {
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  // Закрытие dropdown при клике вне
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  return (
    <header className={montserrat.className + " w-full absolute z-[999]"}>
      <div className="flex justify-between items-center px-4 sm:px-12 lg:px-[120px] py-4">
        <div className="flex gap-x-5 items-center">
          <Image
            src={Logo}
            alt="logo"
            className="w-10 h-10 rounded-xl"
          />
          <Link href="/" className="text-white text-[26px]">
            Developercup
          </Link>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-x-[60px] relative">
          <div
            className="relative"
            onClick={() => setDropdownOpen((open) => !open)}
            ref={dropdownRef}
          >
            <button className="font-[400] text-[16px] text-white cursor-pointer">
              Услуги
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full mt-2 bg-white rounded-lg shadow-lg py-2 px-4"
                >
                  <Link
                    href="/services/web-development"
                    className="block py-1 text-black text-nowrap"
                  >
                    Веб-разработка
                  </Link>
                  <Link
                    href="/services/mobile-development"
                    className="block py-1 text-black text-nowrap"
                  >
                    Мобильное приложение
                  </Link>
                  <Link
                    href="/services/ci-cd"
                    className="block py-1 text-black"
                  >
                    CI/CD
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href="/projects" className="font-[400] text-[16px] text-white">
            Проекты
          </Link>
          <Link href="/reviews" className="font-[400] text-[16px] text-white">
            Отзывы
          </Link>
        </nav>

        {/* Mobile burger */}
        <button
          onClick={() => setDrawerOpen(true)}
          className="md:hidden text-white"
        >
          <Menu size={28} />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
            <div onClick={() => setDrawerOpen(false)} className="backdrop-blur-sm bg-black/30 fixed top-0 right-0 w-full h-full">
                <motion.aside
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "spring", bounce: 0.2 }}
                    className="fixed top-0 right-0 w-3/4 h-full bg-white rounded-l-xl z-20 p-6 flex flex-col gap-6 z-[999]"
                >
                    <div className="flex justify-between items-center mb-6">
                    <h2 className="text-black text-[22px]">Меню</h2>
                    <button onClick={() => setDrawerOpen(false)}>
                        <X size={28} className="text-black" />
                    </button>
                    </div>

                    <div className="flex flex-col gap-5">
                    <div className="group">
                        <div className="cursor-pointer text-black text-[16px]">
                        Услуги
                        </div>
                        <div className="ml-4 mt-2 flex flex-col gap-5 text-sm text-gray-500">
                        <Link href="/services/web-development">Веб-разработка</Link>
                        <Link href="/services/mobile-development">Мобильная разработка</Link>
                        <Link href="/services/ci-cd">CI/CD</Link>
                        </div>
                    </div>

                    <Link href="/projects" className="text-black text-[16px]">
                        Проекты
                    </Link>
                    <Link href="/reviews" className="text-black text-[16px]">
                        Отзывы
                    </Link>
                    </div>
                </motion.aside>
            </div>
        )}
      </AnimatePresence>
    </header>
  );
};
