// api/quotes.js
// 예: /api/quotes?symbols=NVDA,MSFT,AAPL

module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const symbolsParam = url.searchParams.get("symbols");

    if (!symbolsParam) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "symbols query parameter is required" }));
      return;
    }

    const symbols = symbolsParam
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    if (!symbols.length) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "no symbols provided" }));
      return;
    }

    const yahooUrl =
      "https://query1.finance.yahoo.com/v7/finance/quote?symbols=" +
      encodeURIComponent(symbols.join(","));

    const resp = await fetch(yahooUrl);

    if (!resp.ok) {
      const txt = await resp.text();
      res.statusCode = 502;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          error: "yahoo request failed",
          status: resp.status,
          body: txt,
        })
      );
      return;
    }

    const json = await resp.json();
    const results = (json && json.quoteResponse && json.quoteResponse.result) || [];

    const map = {};
    for (const q of results) {
      map[q.symbol] = {
        price: q.regularMarketPrice ?? null,
        change: q.regularMarketChange ?? null,
        changePercent: q.regularMarketChangePercent ?? null,
      };
    }

    // 야후에서 못 찾은 종목들도 기본값 추가
    for (const s of symbols) {
      if (!map[s]) {
        map[s] = { price: null, change: null, changePercent: null };
      }
    }

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "s-maxage=15, stale-while-revalidate=45");
    res.end(JSON.stringify(map));
  } catch (err) {
    console.error("quotes error", err);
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
