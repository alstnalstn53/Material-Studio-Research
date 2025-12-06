// api/crypto.js
// 시총 상위 15개 코인: 가격, 24h 변동률, 거래량

module.exports = async (req, res) => {
  try {
    const url =
      "https://api.coingecko.com/api/v3/coins/markets" +
      "?vs_currency=usd&order=market_cap_desc&per_page=15&page=1&sparkline=false";

    const resp = await fetch(url, {
      headers: {
        "User-Agent": "MaterialStudio-Portfolio/1.0",
      },
    });

    if (!resp.ok) {
      const txt = await resp.text();
      res.statusCode = 502;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          error: "coingecko error",
          status: resp.status,
          body: txt,
        })
      );
      return;
    }

    const json = await resp.json();

    const out = json.map((c) => ({
      id: c.id,
      symbol: c.symbol,
      name: c.name,
      priceUsd: c.current_price,
      change24h: c.price_change_percentage_24h,
      volume24h: c.total_volume,
      marketCap: c.market_cap,
    }));

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");
    res.end(JSON.stringify(out));
  } catch (err) {
    console.error("crypto error", err);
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
