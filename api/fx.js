// api/fx.js
// KRW 기준 주요 통화 환율 (ExchangeRate.host 무료 API)

module.exports = async (req, res) => {
  try {
    const apiUrl =
      "https://api.exchangerate.host/latest?base=KRW&symbols=USD,EUR,CHF,JPY,CNY";

    const resp = await fetch(apiUrl);

    if (!resp.ok) {
      const txt = await resp.text();
      res.statusCode = 502;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          error: "fx provider error",
          status: resp.status,
          body: txt,
        })
      );
      return;
    }

    const json = await resp.json();

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=1200");
    res.end(
      JSON.stringify({
        base: json.base,
        date: json.date,
        rates: json.rates,
      })
    );
  } catch (err) {
    console.error("fx error", err);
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
