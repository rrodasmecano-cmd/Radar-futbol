exports.handler = async (event) => {
  const token = process.env.FOOTBALL_DATA_TOKEN;
  if (!token) {
    return { statusCode: 500, body: JSON.stringify({ error: "Falta token" }) };
  }
  const { competition, dateFrom, dateTo } = event.queryStringParameters || {};
  const url = new URL(`https://api.football-data.org/v4/competitions/${encodeURIComponent(competition || "PD")}/matches`);
  if (dateFrom) url.searchParams.set("dateFrom", dateFrom);
  if (dateTo) url.searchParams.set("dateTo", dateTo);
  try {
    const res = await fetch(url.toString(), { headers: { "X-Auth-Token": token } });
    return { statusCode: res.status, body: await res.text() };
  } catch (err) {
    return { statusCode: 502, body: JSON.stringify({ error: "Error" }) };
  }
};
