import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ALLOWED_SEARCH_BOTS = [
  "googlebot",
  "bingbot",
  "slurp",
  "duckduckbot",
  "baiduspider",
  "yandexbot",
  "coccocbot",
];

const BLOCKED_BOTS = [
  "ahrefsbot",
  "semrushbot",
  "mj12bot",
  "dotbot",
  "petalbot",
  "bytespider",
  "claudebot",
  "gptbot",
  "ccbot",
  "amazonbot",
  "dataforseobot",
  "barkrowler",
  "blexbot",
  "seekportbot",
  "serpstatbot",
  "seznambot",
  "megaindex",
  "scrapy",
  "python-requests",
  "go-http-client",
  "wget",
  "curl",
];

function includesAny(value: string, needles: string[]) {
  return needles.some((needle) => value.includes(needle));
}

// Chỉ cần đổi true/false ở đây để bật hoặc tắt từng trang bảo trì.
// Bảo trì vĩnh viễn được ưu tiên nếu cả hai cùng bật.
// Local `npm run dev` không hiển thị bảo trì để bạn vẫn kiểm tra web được.
const ENABLE_PERMANENT_MAINTENANCE = false;
const ENABLE_DAILY_MAINTENANCE = true;

function permanentMaintenanceResponse(request: NextRequest) {
  const headers = { "Cache-Control": "no-store, max-age=0" };
  const fallbackUrls = [
    "https://tienhiep.vercel.app/",
    "https://tienhieplau.vercel.app/",
    "https://tienhieplauvn.vercel.app/",
    "https://lautienhiepvn.vercel.app/",
    "https://tienhiepvn.vercel.app/",
    "https://lautienhiep.vercel.app/",
  ];

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json(
      {
        error: "Website hiện đang được bảo trì. Vui lòng đọc truyện tại web dự phòng.",
        fallbackUrls,
      },
      { status: 503, headers },
    );
  }

  return new NextResponse(
    `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Đang bảo trì | Tiên Hiệp Lâu</title>
    <style>
      * { box-sizing: border-box; }
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #f7f4ed; color: #2c2825; font-family: system-ui, sans-serif; }
      main { width: min(100%, 520px); padding: 36px 28px; text-align: center; border: 1px solid #d8cdbb; border-radius: 12px; background: #fffdf8; box-shadow: 0 12px 36px rgba(66, 52, 35, .08); }
      h1 { margin: 0 0 12px; font-family: Georgia, serif; font-size: 28px; }
      p { margin: 0; color: #6b6357; font-size: 15px; line-height: 1.7; }
      a { color: #1769aa; font-weight: 600; text-underline-offset: 3px; }
      .fallback-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 20px 0 0; padding: 0; list-style: none; text-align: left; }
      .fallback-list li:last-child:nth-child(odd) { grid-column: 1 / -1; }
      .fallback-list a { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 68px; padding: 12px 14px; border: 1px solid #e5d7c2; border-radius: 10px; background: #fff; color: #111; text-decoration: none; box-shadow: 0 2px 8px rgba(66, 52, 35, .04); transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .fallback-list a:hover, .fallback-list a:focus-visible { transform: translateY(-2px); border-color: #b68d5a; box-shadow: 0 8px 20px rgba(66, 52, 35, .12); }
      .fallback-list a:focus-visible { outline: 2px solid #1769aa; outline-offset: 2px; }
      .fallback-list strong { display: block; font-size: 15px; font-weight: 800; line-height: 1.35; }
      .fallback-list small { display: block; margin-top: 3px; color: #111; font-size: 12px; font-weight: 700; overflow-wrap: anywhere; }
      .fallback-note { margin: 18px 0 0; color: #111; font-size: 14px; font-weight: 700; line-height: 1.5; }
      .fallback-list .arrow { flex: none; color: #a0703f; font-size: 20px; line-height: 1; }
      @media (max-width: 520px) { .fallback-list { grid-template-columns: 1fr; } }
      @media (prefers-reduced-motion: reduce) { .fallback-list a { transition: none; } }
      .ad { margin: 24px auto 0; width: 300px; max-width: 100%; }
      .ad-label { display: block; margin-bottom: 4px; color: #A09688; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; }
      .ad-slot { width: 300px; height: 250px; max-width: 100%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: rgba(244,239,230,.5); border: 1px solid rgba(230,216,189,.5); border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
      .native-ad { display: none; width: 100%; margin: 24px auto 0; }
      .native-ad.is-ready { display: block; }
      .native-ad-slot { min-height: 100px; padding: 12px; border: 1px solid #e5d7c2; border-radius: 10px; background: #fffdf8; }
    </style>
  </head>
  <body>
    <main>
      <h1>Tiên Hiệp Lâu đang bảo trì</h1>
      <p>Website hiện đang được bảo trì. Vui lòng đọc truyện tại một trong các trang dự phòng:</p>
      <ul class="fallback-list">
        <li><a href="https://tienhiep.vercel.app/" rel="noopener noreferrer"><span><strong>Trang dự phòng 1</strong><small>tienhiep.vercel.app</small></span><span class="arrow" aria-hidden="true">&#8599;</span></a></li>
        <li><a href="https://tienhieplau.vercel.app/" rel="noopener noreferrer"><span><strong>Trang dự phòng 2</strong><small>tienhieplau.vercel.app</small></span><span class="arrow" aria-hidden="true">&#8599;</span></a></li>
        <li><a href="https://tienhieplauvn.vercel.app/" rel="noopener noreferrer"><span><strong>Trang dự phòng 3</strong><small>tienhieplauvn.vercel.app</small></span><span class="arrow" aria-hidden="true">&#8599;</span></a></li>
        <li><a href="https://lautienhiepvn.vercel.app/" rel="noopener noreferrer"><span><strong>Trang dự phòng 4</strong><small>lautienhiepvn.vercel.app</small></span><span class="arrow" aria-hidden="true">&#8599;</span></a></li>
        <li><a href="https://tienhiepvn.vercel.app/" rel="noopener noreferrer"><span><strong>Trang dự phòng 5</strong><small>tienhiepvn.vercel.app</small></span><span class="arrow" aria-hidden="true">&#8599;</span></a></li>
        <li><a href="https://lautienhiep.vercel.app/" rel="noopener noreferrer"><span><strong>Trang dự phòng 6</strong><small>lautienhiep.vercel.app</small></span><span class="arrow" aria-hidden="true">&#8599;</span></a></li>
      </ul>
      <p class="fallback-note">Nếu một trang không truy cập được,<br>vui lòng thử trang dự phòng khác.</p>
      <div class="ad">
        <span class="ad-label">Quảng cáo</span>
        <div id="maintenance-ad-slot" class="ad-slot"></div>
      </div>
      <div id="maintenance-native-ad" class="native-ad">
        <span class="ad-label">Gợi ý tài trợ</span>
        <div id="maintenance-native-slot" class="native-ad-slot">
          <div id="container-bd9f7fbaa50e6920e2a26ccc8509de3b"></div>
        </div>
      </div>
    </main>
    <script>
      window.addEventListener("load", function () {
        var slot = document.getElementById("maintenance-ad-slot");
        if (!slot) return;
        window.atOptions = {
          key: "7e0c3d059c2e2a6efdb2dcbf740c0940",
          format: "iframe",
          height: 250,
          width: 300,
          params: {}
        };
        var script = document.createElement("script");
        script.src = "https://www.highrevenueformat.com/7e0c3d059c2e2a6efdb2dcbf740c0940/invoke.js";
        script.async = true;
        var nativeLoaded = false;
        var loadNativeAd = function () {
          if (nativeLoaded) return;
          nativeLoaded = true;
          var nativeAd = document.getElementById("maintenance-native-ad");
          var nativeSlot = document.getElementById("maintenance-native-slot");
          if (!nativeAd || !nativeSlot) return;
          nativeAd.classList.add("is-ready");
          var nativeScript = document.createElement("script");
          nativeScript.src = "https://bicea.org/21/bd9f7fbaa50e6920e2a26ccc8509de3b";
          nativeScript.async = true;
          nativeScript.setAttribute("data-cfasync", "false");
          nativeSlot.appendChild(nativeScript);
        };
        script.onload = loadNativeAd;
        script.onerror = loadNativeAd;
        slot.appendChild(script);
      }, { once: true });
    </script>
  </body>
</html>`,
    {
      status: 503,
      headers: {
        ...headers,
        "Content-Type": "text/html; charset=utf-8",
      },
    },
  );
}

// 02:00 <= giờ Việt Nam < 07:00, tức trang mở lại đúng 07:00.
function isDailyMaintenanceWindow() {
  const hour = Number(new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    hourCycle: "h23",
  }).format(new Date()));
  return hour >= 2 && hour < 7;
}

function dailyMaintenanceResponse(request: NextRequest) {
  const headers = { "Cache-Control": "no-store, max-age=0" };
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json(
      {
        error: "Website đang bảo trì từ 02:00 đến 07:00 giờ Việt Nam. Vui lòng quay lại sau 07:00.",
      },
      { status: 503, headers },
    );
  }

  return new NextResponse(
    `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Đang bảo trì | Tiên Hiệp Lâu</title>
    <style>
      * { box-sizing: border-box; }
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #f7f4ed; color: #2c2825; font-family: system-ui, sans-serif; }
      main { width: min(100%, 520px); padding: 36px 28px; text-align: center; border: 1px solid #d8cdbb; border-radius: 12px; background: #fffdf8; box-shadow: 0 12px 36px rgba(66, 52, 35, .08); }
      h1 { margin: 0 0 12px; font-family: Georgia, serif; font-size: 28px; }
      p { margin: 0; color: #6b6357; font-size: 15px; line-height: 1.7; }
      .ad { margin: 24px auto 0; width: 300px; max-width: 100%; }
      .ad-label { display: block; margin-bottom: 4px; color: #A09688; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; }
      .ad-slot { width: 300px; height: 250px; max-width: 100%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: rgba(244,239,230,.5); border: 1px solid rgba(230,216,189,.5); border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
      .native-ad { display: none; width: 100%; margin: 24px auto 0; }
      .native-ad.is-ready { display: block; }
      .native-ad-slot { min-height: 100px; padding: 12px; border: 1px solid #e5d7c2; border-radius: 10px; background: #fffdf8; }
    </style>
  </head>
  <body>
    <main>
      <h1>Tiên Hiệp Lâu đang bảo trì</h1>
      <p>Website bảo trì hằng ngày từ 02:00 đến 07:00 giờ Việt Nam.<br>Vui lòng quay lại đọc truyện sau 07:00 sáng.</p>
      <div class="ad">
        <span class="ad-label">Quảng cáo</span>
        <div id="maintenance-ad-slot" class="ad-slot"></div>
      </div>
      <div id="maintenance-native-ad" class="native-ad">
        <span class="ad-label">Gợi ý tài trợ</span>
        <div id="maintenance-native-slot" class="native-ad-slot">
          <div id="container-bd9f7fbaa50e6920e2a26ccc8509de3b"></div>
        </div>
      </div>
    </main>
    <script>
      window.addEventListener("load", function () {
        var slot = document.getElementById("maintenance-ad-slot");
        if (!slot) return;
        window.atOptions = {
          key: "7e0c3d059c2e2a6efdb2dcbf740c0940",
          format: "iframe",
          height: 250,
          width: 300,
          params: {}
        };
        var script = document.createElement("script");
        script.src = "https://www.highrevenueformat.com/7e0c3d059c2e2a6efdb2dcbf740c0940/invoke.js";
        script.async = true;
        var nativeLoaded = false;
        var loadNativeAd = function () {
          if (nativeLoaded) return;
          nativeLoaded = true;
          var nativeAd = document.getElementById("maintenance-native-ad");
          var nativeSlot = document.getElementById("maintenance-native-slot");
          if (!nativeAd || !nativeSlot) return;
          nativeAd.classList.add("is-ready");
          var nativeScript = document.createElement("script");
          nativeScript.src = "https://bicea.org/21/bd9f7fbaa50e6920e2a26ccc8509de3b";
          nativeScript.async = true;
          nativeScript.setAttribute("data-cfasync", "false");
          nativeSlot.appendChild(nativeScript);
        };
        script.onload = loadNativeAd;
        script.onerror = loadNativeAd;
        slot.appendChild(script);
      }, { once: true });
    </script>
  </body>
</html>`,
    {
      status: 503,
      headers: {
        ...headers,
        "Content-Type": "text/html; charset=utf-8",
      },
    },
  );
}

function getMaintenanceResponse(request: NextRequest) {
  if (process.env.NODE_ENV === "development") return null;
  if (ENABLE_PERMANENT_MAINTENANCE) return permanentMaintenanceResponse(request);
  if (ENABLE_DAILY_MAINTENANCE && isDailyMaintenanceWindow()) return dailyMaintenanceResponse(request);
  return null;
}

export function middleware(request: NextRequest) {
  const maintenance = getMaintenanceResponse(request);
  if (maintenance) return maintenance;

  const userAgent = (request.headers.get("user-agent") || "").toLowerCase();

  if (includesAny(userAgent, ALLOWED_SEARCH_BOTS)) {
    return NextResponse.next();
  }

  if (includesAny(userAgent, BLOCKED_BOTS)) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/books/:path*",
    "/api/:path*",
    "/sitemap.xml",
  ],
};
