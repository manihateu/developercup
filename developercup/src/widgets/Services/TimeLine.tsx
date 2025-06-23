import { motion } from "motion/react";

export const TimeLine = () => {
  return (
    <div className="px-10">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold mb-16 text-fuchsia-200">
          Как мы работаем
        </h2>
        <ol className="relative border-s border-gray-200">
          {[
            "Бриф и цели",
            "Прототип и дизайн",
            "Разработка и тесты",
            "Запуск и поддержка",
          ].map((step, index) => (
            <motion.li
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.2 }}
              viewport={{ once: true }}
              className="ms-6"
            >
              <div className="ms-6">
                <span className="absolute flex text-black items-center justify-center w-6 h-6 bg-blue-100 rounded-full -start-3 ring-8 ring-white">
                  {index + 1}
                </span>
                <h3 className="flex items-center mb-1 text-lg font-semibold text-white">
                  {step}
                </h3>
                <time className="block mb-2 text-sm font-normal leading-none text-gray-400">
                  1
                </time>
                <p className="mb-4 text-base font-normal text-gray-500">2</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
};
