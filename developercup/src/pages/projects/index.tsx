import * as React from 'react';
import { motion } from "framer-motion";
import Image from 'next/image';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Project {
  id: number;
  title: string;
  description: string;
  tags: string[];
  image: string | null;
  slug: string | null;
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      const data = await response.json();
      setProjects(data);
    } catch (error) {
      console.error('Ошибка при загрузке проектов:', error);
    } finally {
      setLoading(false);
    }
  };
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  const hoverEffect = {
    scale: 1.03,
    boxShadow: "0 10px 25px -5px rgba(168, 85, 247, 0.4)",
    transition: { duration: 0.3 }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white min-h-screen py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center"
      >
        <div className="text-2xl">Загрузка проектов...</div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#581c87] text-white min-h-screen py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl py-28 mx-auto">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-300">
            Наши проекты
          </h2>
          <p className="text-lg text-purple-200 max-w-2xl mx-auto">
            Исследуйте наши последние работы, сочетающие инновации и элегантный дизайн
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {projects.map((project) => (
            <motion.div
              key={project.id}
              variants={item}
              whileHover={hoverEffect}
              className="bg-[#1e1b4b]/70 backdrop-blur-sm rounded-2xl overflow-hidden border border-purple-900/30 shadow-lg"
            >
              <div className="p-6">
                {project.image ? (
                  <div className="rounded-xl overflow-hidden mb-6 aspect-video bg-gradient-to-br from-purple-900/50 to-pink-800/50 flex items-center justify-center relative">
                    <Image 
                      alt={project.title} 
                      src={project.image} 
                      fill
                      className="object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                ) : (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="rounded-xl overflow-hidden mb-6 aspect-video bg-gradient-to-br from-purple-900/50 to-pink-800/50 flex items-center justify-center"
                  >
                    <div className="text-5xl">📊</div>
                  </motion.div>
                )}
                
                <h3 className="text-2xl font-semibold mb-2">{project.title}</h3>
                <p className="text-purple-100 mb-4">{project.description}</p>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.tags.map((tag, index) => (
                    <motion.span
                      key={index}
                      initial={{ scale: 0.9, opacity: 0.7 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className="text-xs bg-purple-900/50 text-purple-200 px-3 py-1 rounded-full"
                    >
                      {tag}
                    </motion.span>
                  ))}
                </div>
                
                <Link href={project.slug ? `/projects/${project.slug}` : `/projects#project-${project.id}`}>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ backgroundColor: "#7e22ce" }}
                    className="w-full cursor-pointer bg-purple-800 hover:bg-purple-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                  >
                    Подробнее
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-16"
        >
          <button className="relative cursor-pointer inline-flex items-center justify-center px-6 py-3 overflow-hidden font-medium text-white transition duration-300 ease-out rounded-full shadow-lg group bg-gradient-to-br from-purple-600 to-blue-500 hover:from-purple-600 hover:to-blue-500">
            <span className="absolute inset-0 flex items-center justify-center w-full h-full text-white duration-300 -translate-x-full bg-purple-900/30 group-hover:translate-x-0 ease">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
              </svg>
            </span>
            <span className="absolute flex items-center justify-center w-full h-full text-white transition-all duration-300 transform group-hover:translate-x-full ease">
              Все проекты
            </span>
            <span className="relative invisible">Все проекты</span>
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}