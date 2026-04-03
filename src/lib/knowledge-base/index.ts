import { KBArticle, AgentRole } from '@/types';
import { getKBArticles } from '@/lib/orchestrator/store';

let articles: KBArticle[] = [];

function init() {
  if (articles.length === 0) {
    articles = getKBArticles();
  }
}

function makeId(): string {
  const existing = articles.map((a) => a.id);
  let n = existing.length + 1;
  while (existing.includes(`KB-${String(n).padStart(3, '0')}`)) n++;
  return `KB-${String(n).padStart(3, '0')}`;
}

export function createArticle(
  title: string,
  category: KBArticle['category'],
  content: string,
  createdBy: AgentRole,
  refs: string[] = []
): KBArticle {
  init();
  const article: KBArticle = {
    id: makeId(),
    title,
    category,
    content,
    refs,
    createdBy,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  articles.push(article);
  return article;
}

export function getArticle(id: string): KBArticle | undefined {
  init();
  return articles.find((a) => a.id === id);
}

export function searchArticles(query: string): KBArticle[] {
  init();
  const q = query.toLowerCase();
  return articles.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q)
  );
}

export function getAllArticles(): KBArticle[] {
  init();
  return articles;
}
