import db from "./db";

export type Project = {
  id: number;
  title: string;
  description: string;
  tags: string[];
  image: string | null;
  slug: string | null;
  content: string | null;
  technologies: string[] | null;
  demo_url: string | null;
  github_url: string | null;
  client: string | null;
  year: number | null;
};

export type Review = {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar: string | null;
};

export type TrustedBy = {
  id: number;
  name: string;
  logo: string;
  order: number;
};

type ProjectRow = Omit<Project, "tags" | "technologies"> & {
  tags: string | null;
  technologies: string | null;
};

function parseList(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function mapProject(row: ProjectRow): Project {
  return {
    ...row,
    tags: parseList(row.tags),
    technologies: row.technologies ? parseList(row.technologies) : null,
  };
}

export function getProjects(): Project[] {
  const rows = db.prepare("SELECT * FROM projects ORDER BY id ASC").all() as ProjectRow[];
  return rows.map(mapProject);
}

export function getProjectBySlug(slug: string): Project | null {
  const row = db.prepare("SELECT * FROM projects WHERE slug = ?").get(slug) as
    | ProjectRow
    | undefined;
  return row ? mapProject(row) : null;
}

export function getReviews(): Review[] {
  return db
    .prepare("SELECT id, name, role, content, rating, avatar FROM reviews ORDER BY id ASC")
    .all() as Review[];
}

export function getTrustedBy(): TrustedBy[] {
  return db
    .prepare('SELECT id, name, logo, "order" FROM trusted_by ORDER BY "order" ASC, id ASC')
    .all() as TrustedBy[];
}
