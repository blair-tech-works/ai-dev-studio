// KB-REF: KB-006 — Security Guidelines (no auth required for internal KB reads)
import { KBArticle, AgentRole } from '@/types';
import { getKBArticles, addKBArticle as storeAddKBArticle } from '@/lib/orchestrator/store';

export function createArticle(
  title: string,
  category: KBArticle['category'],
  content: string,
  createdBy: AgentRole,
): KBArticle {
  return storeAddKBArticle({ title, category, content, createdBy });
}

export function getArticle(id: string): KBArticle | undefined {
  return getKBArticles().find((a) => a.id === id);
}

export function searchArticles(query: string): KBArticle[] {
  const q = query.toLowerCase();
  return getKBArticles().filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q),
  );
}

/**
 * Given a file path, returns KB articles that reference it (direct ref match)
 * or whose content is semantically relevant based on path segments.
 * This simulates the KB-REF embedded comment system.
 */
export function getRefsForFile(filePath: string): KBArticle[] {
  const articles = getKBArticles();
  const normalized = filePath.toLowerCase();

  // Direct ref matches: article.refs contains the file path or vice versa
  const directMatches = articles.filter((a) =>
    a.refs.some((ref) => normalized.includes(ref.toLowerCase()) || ref.toLowerCase().includes(normalized)),
  );

  // Keyword matches based on meaningful path segments
  const stopWords = new Set(['src', 'lib', 'app', 'api', 'ts', 'tsx', 'js', 'index', 'route']);
  const keywords = normalized
    .split(/[\/\.\-_]/)
    .filter((p) => p.length > 2 && !stopWords.has(p));

  const keywordMatches = articles.filter(
    (a) =>
      !directMatches.includes(a) &&
      keywords.some(
        (kw) =>
          a.title.toLowerCase().includes(kw) ||
          a.content.toLowerCase().includes(kw),
      ),
  );

  return [...directMatches, ...keywordMatches];
}
