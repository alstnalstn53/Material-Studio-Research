// api/news.js
// 예: /api/news?symbol=NVDA
// Finnhub company-news 사용

const FINNHUB_KEY = process.env.FINNHUB_KEY;

module.exports = async (req, res) => {
  if (!FINNHUB_KEY) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "FINNHUB_KEY is not configured" }));
    return;
  }

  try {
    const url = new URL(req.url, "http://localhost");
    const symbol = (url.searchParams.get("symbol") || "NVDA").toUpperCase();

    const today = new Date();
    const to = today.toISOString().slice(0, 10);
    const fromDate = new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const apiUrl =
      "https://finnhub.io/api/v1/company-news?" +
      `symbol=${encodeURIComponent(symbol)}` +
      `&from=${fromDate}&to=${to}` +
      `&token=${encodeURIComponent(FINNHUB_KEY)}`;

    const resp = await fetch(apiUrl);

    if (!resp.ok) {
      const txt = await resp.text();
      res.statusCode = 502;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          error: "finnhub error",
          status: resp.status,
          body: txt,
        })
      );
      return;
    }

    const json = await resp.json();

    const out =
      (json || [])
        .filter((n) => n.headline && n.url)
        .map((n) => ({
          headline: n.headline,
          url: n.url,
          source: n.source,
          datetime: n.datetime, // unix(sec)
        })) || [];

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    res.end(JSON.stringify(out));
  } catch (err) {
    console.error("news error", err);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        error: "internal error",
        detail: String(err && err.message),
      })
    );
  }
};
