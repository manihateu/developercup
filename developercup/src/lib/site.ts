export type StackItem = {
  name: string;
  role: string;
  icon?: string;
  mark?: string;
};

export type StackGroup = {
  title: string;
  service: string;
  items: StackItem[];
};

export const STACK_GROUPS: StackGroup[] = [
  {
    title: "Фронтенд",
    service: "web-development",
    items: [
      { name: "React", role: "UI", icon: "/icons/react.svg" },
      { name: "Next.js", role: "SSR", icon: "/icons/next.svg" },
      { name: "TypeScript", role: "types", icon: "/icons/typescript.svg" },
      { name: "Tailwind CSS", role: "CSS", icon: "/icons/tailwind.svg" },
      { name: "Zustand", role: "state", mark: "Zs" },
      { name: "TanStack Query", role: "data", mark: "TQ" },
    ],
  },
  {
    title: "Мобильные приложения",
    service: "mobile-development",
    items: [
      { name: "React Native", role: "iOS + Android", icon: "/icons/react-native.svg" },
      { name: "Expo", role: "toolchain", icon: "/icons/expo.svg" },
      { name: "Reanimated", role: "motion", mark: "RA" },
      { name: "MMKV", role: "storage", mark: "MM" },
    ],
  },
  {
    title: "Бэкенд",
    service: "web-development",
    items: [
      { name: "Node.js", role: "runtime", icon: "/icons/nodejs.svg" },
      { name: "NestJS", role: "API", icon: "/icons/nestjs.svg" },
      { name: "PostgreSQL", role: "DB", icon: "/icons/pg.svg" },
      { name: "Redis", role: "cache", icon: "/icons/redis.svg" },
      { name: "Prisma", role: "ORM", icon: "/icons/prisma.svg" },
    ],
  },
  {
    title: "Инфраструктура",
    service: "ci-cd",
    items: [
      { name: "Docker", role: "containers", icon: "/icons/docker.svg" },
      { name: "Kubernetes", role: "orchestration", icon: "/icons/kubernetes.svg" },
      { name: "Terraform", role: "infra as code", icon: "/icons/terraform.svg" },
      { name: "Ansible", role: "config", icon: "/icons/ansible.svg" },
      { name: "Helm", role: "releases", icon: "/icons/helm.svg" },
      { name: "GitHub Actions", role: "CI/CD", icon: "/icons/github-actions.svg" },
      { name: "Nginx", role: "proxy", icon: "/icons/nginx.svg" },
      { name: "Linux", role: "servers", icon: "/icons/linux.svg" },
    ],
  },
  {
    title: "Дизайн",
    service: "design",
    items: [
      { name: "Figma", role: "макеты", icon: "/icons/figma.svg" },
      { name: "Photoshop", role: "графика", icon: "/icons/photoshop.svg" },
      { name: "Storybook", role: "компоненты", icon: "/icons/storybook.svg" },
      { name: "Design tokens", role: "система", mark: "DT" },
    ],
  },
  {
    title: "Качество",
    service: "web-development",
    items: [
      { name: "Playwright", role: "e2e", icon: "/icons/playwright.svg" },
      { name: "Vitest", role: "unit", icon: "/icons/vitest.svg" },
      { name: "ESLint", role: "lint", mark: "ES" },
    ],
  },
];

export const STACK_COUNT = STACK_GROUPS.reduce(
  (total, group) => total + group.items.length,
  0
);
