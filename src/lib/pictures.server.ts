// The assistant marks where a picture belongs with [[image: what to show]]; the marker is
// swapped for a real picture found on Wikipedia, or removed when none is found.
const MARKER = /\[\[image:\s*([^\]\n]{1,120})\]\]/gi;
const LOOKUP_TIMEOUT_MS = 4_000;

type WikiResponse = {
  query?: { pages?: Record<string, { index?: number; thumbnail?: { source?: string } }> };
};

export async function findPicture(subject: string): Promise<string | null> {
  const url =
    "https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=3" +
    "&prop=pageimages&piprop=thumbnail&pithumbsize=640&gsrsearch=" +
    encodeURIComponent(subject);
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "EmptyCanvas/1.0 (chat assistant)" },
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const json = (await response.json()) as WikiResponse;
    const pages = Object.values(json.query?.pages ?? {}).sort(
      (a, b) => (a.index ?? 0) - (b.index ?? 0),
    );
    return pages.find((page) => page.thumbnail?.source)?.thumbnail?.source ?? null;
  } catch (error) {
    console.error("Picture lookup failed", subject, error);
    return null;
  }
}

export async function addPictures(
  text: string,
  find: (subject: string) => Promise<string | null> = findPicture,
): Promise<string> {
  const subjects = [...new Set([...text.matchAll(MARKER)].map((match) => (match[1] ?? "").trim()))];
  if (subjects.length === 0) return text;
  const found = new Map<string, string | null>();
  await Promise.all(subjects.map(async (subject) => found.set(subject, await find(subject))));
  return text
    .replace(MARKER, (_marker, raw: string) => {
      const subject = raw.trim();
      const source = found.get(subject);
      if (!source) return "";
      const safeUrl = source.replace(/\(/g, "%28").replace(/\)/g, "%29");
      return `![${subject.replace(/[[\]]/g, "")}](${safeUrl})`;
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
