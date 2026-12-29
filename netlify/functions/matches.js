const RAPIDAPI_HOST = "sportapi7.p.rapidapi.com";

function parseMatchStats(rawStats) {
  const groups = rawStats?.statistics || [];
  const summary = {
    corners: null,
    yellowCards: null,
    redCards: null,
    shotsOnTarget: null,
  };

  for (const group of groups) {
    for (const item of group.statisticsItems || []) {
      const name = (item.name || "").toLowerCase();
      if (name.includes("corner")) {
        summary.corners = { home: item.home, away: item.away };
      } else if (name.includes("yellow")) {
        summary.yellowCards = { home: item.home, away: item.away };
      } else if (name.includes("red")) {
        summary.redCards = { home: item.home, away: item.away };
      } else if (name.includes("shots on target")) {
        summary.shotsOnTarget = { home: item.home, away: item.away };
      }
    }
  }

  return summary;
}

exports.handler = async (event) => {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Falta RAPIDAPI_KEY en Netlify" }),
    };
  }

  const headers = {
    "X-RapidAPI-Key": apiKey,
    "X-RapidAPI-Host": RAPIDAPI_HOST,
  };

  const eventId = event.queryStringParameters?.eventId;
  const date = event.queryStringParameters?.date;

  try {
    if (eventId) {
      const [eventRes, statsRes] = await Promise.all([
        fetch(`https://${RAPIDAPI_HOST}/api/v1/event/${eventId}`, { headers }),
        fetch(`https://${RAPIDAPI_HOST}/api/v1/event/${eventId}/statistics`, { headers }),
      ]);

      const eventJson = await eventRes.json();
      const statsJson = statsRes.ok ? await statsRes.json() : null;
      const ev = eventJson?.event || {};

      const homeScore = ev.homeScore?.current ?? null;
      const awayScore = ev.awayScore?.current ?? null;
      const bothScored =
        homeScore !== null && awayScore !== null ? homeScore > 0 && awayScore > 0 : null;

      return {
        statusCode: eventRes.status,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          homeTeam: ev.homeTeam?.name || "Local",
          awayTeam: ev.awayTeam?.name || "Visitante",
          status: ev.status?.description || "",
          score: { home: homeScore, away: awayScore },
          bothScored,
          stats: parseMatchStats(statsJson),
        }),
      };
    }

    const targetDate = date || new Date().toISOString().slice(0, 10);
    const listRes = await fetch(
      `https://${RAPIDAPI_HOST}/api/v1/sport/football/scheduled-events/${targetDate}`,
      { headers }
    );
    const listJson = await listRes.json();

    const matches = (listJson?.events || []).slice(0, 30).map((ev) => ({
      id: ev.id,
      tournament: ev.tournament?.name || "",
      homeTeam: ev.homeTeam?.name || "Local",
      awayTeam: ev.awayTeam?.name || "Visitante",
      startTimestamp: ev.startTimestamp || null,
      status: ev.status?.description || "",
      homeScore: ev.homeScore?.current ?? null,
      awayScore: ev.awayScore?.current ?? null,
    }));

    return {
      statusCode: listRes.status,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: targetDate, matches }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Error consultando SportAPI" }),
    };
  }
};
