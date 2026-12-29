export async function handler(event) {
  const token = process.env.FOOTBALL_DATA_TOKEN;

  if (!token) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Falta FOOTBALL_DATA_TOKEN en Netlify" }),
    };
  }

  const params = event.queryStringParameters || {};
  const dateFrom = params.dateFrom || "";
  const dateTo = params.dateTo || "";
  const competitions = params.competitions || "";

  const url = new URL("https://api.football-data.org/v4/matches");
  if (dateFrom) url.searchParams.set("dateFrom", dateFrom);
  if (dateTo) url.searchParams.set("dateTo", dateTo);
  if (competitions) url.searchParams.set("competitions", competitions);

  try {
    const res = await fetch(url.toString(), {
      headers: { "X-Auth-Token": token },
    });

    const text = await res.text();

    return {
      statusCode: res.status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: text,
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Error conectando con Football-Data.org" }),
    };
  }
}
