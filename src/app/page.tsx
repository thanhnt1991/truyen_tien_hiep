import { Suspense } from "react";
import BookSearchSection from "@/components/BookSearchSection";
import RecentReading from "@/components/RecentReading";
import DailyBookPicks from "@/components/DailyBookPicks";
import AdsterraBanner4 from "@/components/AdsterraBanner4";
import FacebookRequestNotice from "@/components/FacebookRequestNotice";
import { queryD1 } from "@/lib/d1";
import { formatCompactNumber } from "@/lib/format";
import { getSiteUrl, SITE_NAME } from "@/lib/seo";
import { redirect } from "next/navigation";

export const revalidate = 1800;
const BOOKS_PER_PAGE = 60;
const SITE_DESCRIPTION = "Đọc truyện tiên hiệp, huyền huyễn, kiếm hiệp và tu tiên dịch full tiếng Việt miễn phí, cập nhật chương mới mỗi ngày.";
const DEFAULT_COVER_URL = "https://images.unsplash.com/photo-1541963463532-d68292c34b19?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80";

interface SupabaseBook {
  id: number;
  title: string;
  author: string;
  chapter_count: number;
  rating: number;
  status: 'Đang ra' | 'Hoàn thành';
  cover_url: string;
  description?: string | null;
  genres?: string | null;
  source_type?: string | null;
  view_count?: number | null;
  ranking?: number | null;
}

interface BookItem {
  id: number | string;
  title: string;
  author: string;
  chapterCount: number;
  rating: number;
  status: 'Đang ra' | 'Hoàn thành';
  coverUrl: string;
  description: string;
  genres: string;
  sourceType: string;
  viewCount: number;
  ranking: number | null;
}

interface D1Book {
  id: number;
  public_id?: string | null;
  title: string;
  author: string;
  chapter_count: number;
  rating: number;
  status: 'Đang ra' | 'Hoàn thành';
  cover_url: string;
  description?: string | null;
  genres?: string | null;
  source_type?: string | null;
  view_count?: number | null;
  ranking?: number | null;
}

function mapBook(b: SupabaseBook): BookItem {
  return {
    id: b.id,
    title: b.title,
    author: b.author || "Chưa rõ",
    chapterCount: b.chapter_count || 0,
    rating: b.rating || 8.0,
    status: (b.status || "Đang ra") as 'Đang ra' | 'Hoàn thành',
    coverUrl: b.cover_url || DEFAULT_COVER_URL,
    description: b.description || "",
    genres: b.genres || "",
    sourceType: b.source_type || "",
    viewCount: b.view_count || 0,
    ranking: b.ranking ?? null,
  };
}

function mapD1Book(b: D1Book): BookItem {
  return {
    id: b.public_id || `new-${b.id}`,
    title: b.title,
    author: b.author || "Chưa rõ",
    chapterCount: b.chapter_count || 0,
    rating: b.rating || 8.0,
    status: (b.status || "Đang ra") as 'Đang ra' | 'Hoàn thành',
    coverUrl: b.cover_url || DEFAULT_COVER_URL,
    description: b.description || "",
    genres: b.genres || "",
    sourceType: b.source_type || "",
    viewCount: b.view_count || 0,
    ranking: b.ranking ?? null,
  };
}

function sortBooks(a: BookItem, b: BookItem) {
  const rankA = a.ranking ?? Number.POSITIVE_INFINITY;
  const rankB = b.ranking ?? Number.POSITIVE_INFINITY;
  if (rankA !== rankB) return rankA - rankB;
  return String(a.id).localeCompare(String(b.id), "vi");
}

const GENRE_GROUPS: Record<string, string[]> = {
  "Tiên Hiệp": ["tiên hiệp", "truyện tiên hiệp", "tiên đạo", "thần tiên", "tiên nhân"],
  "Tu Tiên": ["tu tiên", "truyện tu tiên", "tu luyện", "truyện tu luyện", "tu chân", "truyện tu chân", "tu sĩ", "tu hành", "tu vi", "tông môn", "phi thăng", "trường sinh", "đạo sĩ", "đạo học"],
  "Huyền Huyễn": ["huyền huyễn", "truyện huyền huyễn", "huyền ảo", "huyền thoại", "kỳ ảo", "giả tưởng", "thần thoại", "truyền thuyết", "thần linh", "thần thánh", "phép thuật", "dị năng", "siêu nhiên"],
  "Kiếm Hiệp": ["kiếm hiệp", "truyện kiếm hiệp", "võ hiệp", "truyện võ", "truyện kiếm", "giang hồ", "võ đạo", "võ lâm", "kiếm thuật", "thần công", "đạo hiệp"],
  "Đô Thị": ["đô thị", "hiện đại", "đời sống", "cuộc sống"],
  "Tình Cảm": ["tình cảm", "tình yêu", "truyện tình", "ngôn tình", "gia đình", "lãng mạn", "hôn nhân"],
  "Lịch Sử": ["lịch sử", "cổ đại", "dã sử"],
  "Khoa Huyễn": ["khoa huyễn", "khoa học", "viễn tưởng", "khoa học viễn tưởng", "công nghệ", "vũ trụ"],
  "Hệ Thống": ["hệ thống"],
  "Xuyên Không": ["xuyên không", "xuyên nhanh", "xuyên việt"],
  "Trọng Sinh": ["trọng sinh", "trùng sinh"],
  "Dị Giới": ["dị giới"],
  "Mạt Thế": ["mạt thế", "tận thế"],
  "Hài Hước": ["hài hước", "hài", "truyện hài"],
  "Phiêu Lưu": ["phiêu lưu", "hành động", "hành trình", "thám hiểm"],
  "Quân Sự": ["quân sự", "chiến tranh", "chiến trận"],
  "Linh Dị": ["linh dị", "kinh dị", "kinh hoàng", "huyền bí", "bí ẩn", "âm dương", "quỷ dị"],
  "Trinh Thám": ["trinh thám", "điều tra", "truyện trinh thám"],
  "Võng Du": ["võng du", "game", "trò chơi"],
};

function normalizeGenre(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();
}

const GENRE_ALIASES = new Map(
  Object.entries(GENRE_GROUPS).flatMap(([group, aliases]) => aliases.map(alias => [normalizeGenre(alias), group] as const))
);

function bookGenres(value: string): string[] {
  const groups = value.split(/[,;|]/).map(tag => GENRE_ALIASES.get(normalizeGenre(tag))).filter((group): group is string => !!group);
  return groups.length ? Array.from(new Set(groups)) : ["Khác"];
}

function sortBooksById(a: BookItem, b: BookItem) {
  const aId = Number(String(a.id).replace(/^new-/, ""));
  const bId = Number(String(b.id).replace(/^new-/, ""));
  return aId - bId || (typeof a.id === "number" ? -1 : 1) - (typeof b.id === "number" ? -1 : 1);
}

function recommendationBookId(id: number | string): number | null {
  const match = String(id).match(/^(?:new-)?(\d+)$/);
  return match ? Number(match[1]) : null;
}

function rotationBookScore(rotation: number, id: string) {
  let hash = 2166136261;
  for (const char of `${rotation}:${id}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

async function getSupabaseBooks() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];

  try {
    const res = await fetch(`${url}/rest/v1/books?select=id,title,author,chapter_count,rating,status,cover_url,description,genres,source_type,view_count,ranking&order=ranking.asc.nullslast,id.asc`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      next: { revalidate: 1800 },
    });
    if (!res.ok) return [];
    return await res.json() as SupabaseBook[];
  } catch {
    return [];
  }
}

async function getD1Books() {
  return queryD1<D1Book>(
    `
    SELECT id, public_id, title, author, chapter_count, rating, status,
           cover_url, description, genres, source_type, view_count, ranking
    FROM books
    ORDER BY ranking ASC, id ASC
    `,
    [],
    1800,
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams?: { page?: string; q?: string; genre?: string };
}) {
  const requestedPage = Math.max(1, Number(searchParams?.page || "1") || 1);
  const [supabaseBooks, d1Books] = await Promise.all([
    getSupabaseBooks(),
    getD1Books(),
  ]);

  const allBooks = [...supabaseBooks.map(mapBook), ...d1Books.map(mapD1Book)].sort(sortBooks);
  const presentGenres = new Set(allBooks.flatMap(book => bookGenres(book.genres)));
  const genres = [
    ...[...Object.keys(GENRE_GROUPS), "Khác"].filter(group => presentGenres.has(group)),
    "Hoàn thành",
    "Đang ra",
  ];
  const selectedGenre = genres.find(group => normalizeGenre(group) === normalizeGenre(searchParams?.genre || "")) || "";
  const searchBooks = selectedGenre
    ? allBooks.filter(book =>
        selectedGenre === "Hoàn thành" || selectedGenre === "Đang ra"
          ? normalizeGenre(book.status) === normalizeGenre(selectedGenre)
          : bookGenres(book.genres).includes(selectedGenre)
      ).sort(sortBooksById)
    : allBooks;
  const totalCount = searchBooks.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / BOOKS_PER_PAGE));
  const currentPage = Math.min(requestedPage, totalPages);
  const offset = (currentPage - 1) * BOOKS_PER_PAGE;
  const books = searchBooks.slice(offset, offset + BOOKS_PER_PAGE);
  const rotation = Math.floor((Date.now() + 7 * 60 * 60 * 1000) / (48 * 60 * 60 * 1000));
  const recommendations = allBooks
    .filter((book) => {
      const id = recommendationBookId(book.id);
      return id !== null && id > 60
        && book.status === "Hoàn thành"
        && book.chapterCount > 200
        && Array.from(book.title.normalize("NFC")).length < 25
        && book.coverUrl !== DEFAULT_COVER_URL
        && Boolean(book.description.trim());
    })
    .map((book) => ({ book, score: rotationBookScore(rotation, String(book.id)) }))
    .sort((a, b) => a.score - b.score || String(a.book.id).localeCompare(String(b.book.id)))
    .slice(0, 5)
    .map(({ book }) => book);
  const totalViewCount = allBooks.reduce((sum, book) => sum + (book.viewCount || 0), 0);

  if (totalCount > 0 && requestedPage > totalPages) {
    const params = new URLSearchParams();
    if (selectedGenre) params.set("genre", selectedGenre);
    if (searchParams?.q?.trim()) params.set("q", searchParams.q.trim());
    if (totalPages > 1) params.set("page", String(totalPages));
    redirect(params.size ? `/?${params}` : "/");
  }

  const siteUrl = getSiteUrl();
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: siteUrl,
    inLanguage: "vi",
    description: SITE_DESCRIPTION,
  };
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: SITE_NAME,
    url: siteUrl,
    inLanguage: "vi",
    description: "Danh sách truyện tiên hiệp, huyền huyễn, kiếm hiệp và tu tiên tiếng Việt.",
    numberOfItems: totalCount,
  };

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([websiteJsonLd, collectionJsonLd]).replace(/</g, "\\u003c"),
        }}
      />

      <section className="text-center pt-1 pb-3 md:pb-4 border-b border-[#DDD5C8]/80">
        <div className="mx-auto mb-2 h-px w-28 soft-divider" />
        <h1 className="font-serif-reading text-3xl md:text-5xl font-bold text-[#26211C] leading-tight">
          Tiên Hiệp Lâu
        </h1>
        <p className="mt-2 text-sm md:text-base text-[#5E5448] font-serif-reading italic leading-relaxed">
          &ldquo;Độc vạn quyển thư, hành vạn lý lộ, phá vạn trùng quan.&rdquo;
        </p>
        <p className="mx-auto mt-2 max-w-2xl text-xs md:text-sm leading-6 text-[#6B6357]">
          {SITE_DESCRIPTION}
        </p>
        <div className="mx-auto mt-3 h-px w-20 soft-divider opacity-70" />
      </section>

      <RecentReading />

      {!selectedGenre && currentPage === 1 && !searchParams?.q?.trim() && recommendations.length > 0 && (
        <DailyBookPicks books={recommendations} />
      )}

      <Suspense fallback={
        <div className="rounded-md border border-[#DDD5C8] bg-[#FBFAF7] px-4 py-8 text-center text-sm text-[#6B6357]">
          Đang tải danh sách truyện...
        </div>
      }>
        <BookSearchSection
          books={books}
          searchBooks={searchBooks.map((book) => ({
            id: book.id,
            title: book.title,
            author: book.author,
            chapterCount: book.chapterCount,
            rating: book.rating,
            status: book.status,
            coverUrl: book.coverUrl,
            genres: book.genres,
            sourceType: book.sourceType,
          }))}
          currentPage={currentPage}
          genres={genres}
          selectedGenre={selectedGenre}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={BOOKS_PER_PAGE}
        />
      </Suspense>

      <div className="my-4 flex w-full justify-center overflow-hidden">
        <div className="flex flex-col items-center gap-2">
          <FacebookRequestNotice compact />
          <AdsterraBanner4 />
        </div>
      </div>

      <div className="self-center rounded border border-[#E8E0D2] px-2.5 py-1 text-[11px] text-[#A09688]">
        Tổng lượt đọc: {formatCompactNumber(totalViewCount)}
      </div>

    </div>
  );
}
