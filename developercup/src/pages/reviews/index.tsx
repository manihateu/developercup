import * as React from 'react';
import { motion } from "framer-motion";
import { StarIcon } from '@heroicons/react/24/solid';
import ContactForm from '@/widgets/Home/Hero/ContactForm';
import { useState, useEffect } from 'react';

interface Testimonial {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar: string | null;
}

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const response = await fetch('/api/reviews');
      const data = await response.json();
      setTestimonials(data);
    } catch (error) {
      console.error('Ошибка при загрузке отзывов:', error);
    } finally {
      setLoading(false);
    }
  };
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 30 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring" as const, 
        stiffness: 100, 
        damping: 10 
      } 
    }
  };

  const hoverCard = {
    y: -10,
    boxShadow: "0 15px 30px -5px rgba(139, 92, 246, 0.3)",
    transition: { type: "spring" as const, stiffness: 300 }
  };

  const starVariants = {
    hidden: { opacity: 0, scale: 0.5 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: i * 0.1 }
    })
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white min-h-screen py-16 px-4 sm:px-6 lg:px-8 overflow-hidden flex items-center justify-center"
      >
        <div className="text-2xl">Загрузка отзывов...</div>
      </motion.div>
    );
  }

  return (
    <>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white min-h-screen py-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Декоративные элементы */}
      <motion.div 
        animate={{ 
          x: [0, 20, 0],
          y: [0, -20, 0],
          transition: { duration: 15, repeat: Infinity, ease: "linear" } 
        }}
        className="absolute top-20 left-10 w-40 h-40 rounded-full bg-purple-900/20 blur-xl"
      />
      <motion.div 
        animate={{ 
          x: [0, -30, 0],
          y: [0, 30, 0],
          transition: { duration: 20, repeat: Infinity, ease: "linear" } 
        }}
        className="absolute bottom-10 right-10 w-60 h-60 rounded-full bg-pink-800/15 blur-xl"
      />
      
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Заголовок */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 py-24"
        >
          <h2 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-300 to-pink-300">
            Что говорят клиенты
          </h2>
          <p className="text-lg text-purple-200 max-w-2xl mx-auto">
            Наши работы говорят сами за себя, но мнение клиентов - лучшая рекомендация
          </p>
        </motion.div>

        {/* Отзывы */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {testimonials.map((testimonial) => (
            <motion.div
              key={testimonial.id}
              variants={item}
              whileHover={hoverCard}
              className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl p-8 border border-purple-900/30 shadow-lg flex flex-col"
            >
              {/* Рейтинг */}
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    custom={i}
                    initial="hidden"
                    animate="visible"
                    variants={starVariants}
                  >
                    <StarIcon 
                      className={`w-5 h-5 ${i < testimonial.rating ? 'text-yellow-400' : 'text-purple-700'}`} 
                    />
                  </motion.div>
                ))}
              </div>
              
              {/* Текст отзыва */}
              <motion.p 
                whileHover={{ scale: 1.02 }}
                className="text-lg mb-6 flex-grow italic text-purple-100"
              >
                &ldquo;{testimonial.content}&rdquo;
              </motion.p>
              
              {/* Автор */}
              <div className="flex items-center mt-auto">
                {testimonial.avatar ? (
                  <motion.img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    whileHover={{ rotate: 5, scale: 1.1 }}
                    className="w-12 h-12 rounded-full mr-4 object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      const fallback = (e.target as HTMLImageElement).nextElementSibling;
                      if (fallback) {
                        (fallback as HTMLElement).style.display = 'flex';
                      }
                    }}
                  />
                ) : null}
                <motion.div
                  whileHover={{ rotate: 5, scale: 1.1 }}
                  className={`w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mr-4 overflow-hidden ${testimonial.avatar ? 'hidden' : 'flex'} items-center justify-center`}
                >
                  <div className="w-full h-full flex items-center justify-center text-xl">
                    {testimonial.name.charAt(0)}
                  </div>
                </motion.div>
                <div>
                  <h4 className="font-semibold">{testimonial.name}</h4>
                  <p className="text-sm text-purple-300">{testimonial.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
    <ContactForm />
    </>
    
  );
}