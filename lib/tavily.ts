// Tavily Search API wrapper
// https://docs.tavily.com/documentation/api-reference/endpoint/search

const TAVILY_API_KEY = process.env.TAVILY_API_KEY || '';
const TAVILY_BASE_URL = 'https://api.tavily.com';

export interface TavilySearchResult {
  title: string;
  url: string;
  content: string; // snippet
  score: number;
}

export async function tavilySearch(query: string): Promise<TavilySearchResult[]> {
  if (!TAVILY_API_KEY) {
    throw new Error('TAVILY_API_KEY is not configured');
  }

  const response = await fetch(`${TAVILY_BASE_URL}/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      api_key: TAVILY_API_KEY,
      query,
      search_depth: 'advanced',
      max_results: 5,
      include_answer: false,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Tavily API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const results: TavilySearchResult[] = (data.results ?? []).map(
    (r: {
      title: string;
      url: string;
      content: string;
      score?: number;
    }) => ({
      title: r.title,
      url: r.url,
      content: r.content,
      score: r.score ?? 0,
    })
  );

  return results;
}
