export type DevOpsStep = {
  label: string;
  start: number;
  end: number;
};

export const DEVOPS_STEPS: DevOpsStep[] = [
  { label: "Коммит в Git", start: 0, end: 3.4 },
  { label: "Триггер CI/CD", start: 3.4, end: 5.4 },
  { label: "Build → Test → Docker Build", start: 5.4, end: 11.4 },
  { label: "Docker-образы", start: 11.4, end: 14.4 },
  { label: "Деплой на серверы", start: 14.4, end: 18.4 },
  { label: "Kubernetes-балансировка", start: 18.4, end: 22.4 },
  { label: "База, Redis, очереди", start: 22.4, end: 26.4 },
  { label: "Мониторинг", start: 26.4, end: 31 },
  { label: "Единый организм", start: 31, end: 36 },
];

export const DEVOPS_DURATION = DEVOPS_STEPS[DEVOPS_STEPS.length - 1].end;

export const DEVOPS_TIMELINE = {
  developerIn: [0.15, 1.15],
  commitSend: [1.2, 2.9],
  gitOn: [2.2, 3.2],
  gitToPipeline: [3.5, 5.2],
  build: [5.5, 7.3],
  test: [7.3, 9.1],
  dockerBuild: [9.1, 11.3],
  containersSpawn: [11.5, 14.1],
  deploy: [14.5, 18.2],
  kubernetes: [18.5, 22.1],
  database: [22.5, 23.5],
  redis: [23.7, 24.8],
  queue: [25.0, 26.2],
  monitoring: [26.5, 30.8],
  organism: [31.0, 36.0],
} as const;

export function stepIndexFor(elapsed: number) {
  for (let i = DEVOPS_STEPS.length - 1; i >= 0; i -= 1) {
    if (elapsed >= DEVOPS_STEPS[i].start) return i;
  }
  return 0;
}
