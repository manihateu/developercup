export type StackItem = {
  name: string;
  role: string;
  icon: string;
};

export type StackGroup = {
  title: string;
  items: StackItem[];
};

export const STACK_GROUPS: StackGroup[] = [
  {
    title: "Фронтенд",
    items: [
      { name: "React", role: "UI", icon: "/icons/react.svg" },
      { name: "Next.js", role: "SSR", icon: "/icons/next.svg" },
      { name: "TypeScript", role: "types", icon: "/icons/typescript.svg" },
      { name: "Tailwind CSS", role: "CSS", icon: "/icons/tailwind.svg" },
    ],
  },
  {
    title: "Мобильные приложения",
    items: [
      { name: "React Native", role: "iOS + Android", icon: "/icons/react-native.svg" },
    ],
  },
  {
    title: "Дизайн",
    items: [
      { name: "Figma", role: "макеты", icon: "/icons/figma.svg" },
      { name: "Photoshop", role: "графика", icon: "/icons/photoshop.svg" },
    ],
  },
  {
    title: "Состояние и анимация",
    items: [
      { name: "Effector", role: "state", icon: "/icons/effector.svg" },
      { name: "Redux", role: "state", icon: "/icons/redux.svg" },
      { name: "Motion", role: "motion", icon: "/icons/motion.svg" },
    ],
  },
  {
    title: "Бэкенд",
    items: [
      { name: "NestJS", role: "API", icon: "/icons/nestjs.svg" },
      { name: "PostgreSQL", role: "DB", icon: "/icons/pg.svg" },
    ],
  },
];

export const STACK_COUNT = STACK_GROUPS.reduce(
  (total, group) => total + group.items.length,
  0
);
