const alertsUrl = "https://api.weather.gov/alerts/active?area=AL&status=actual";

export type WeatherAlert = {
  id: string;
  event: string;
  severity: string;
  urgency: string;
  areaDesc: string;
  senderName: string;
  expires: string;
  ends: string | null;
  description: string;
  instruction: string | null;
  parameters: Record<string, string[] | undefined>;
};

type AlertsResponse = {
  features: { properties: WeatherAlert }[];
};

const severityOrder = ["Extreme", "Severe", "Moderate", "Minor"];
const urgencyOrder = ["Immediate", "Expected", "Future"];
const damageThreatOrder = ["CATASTROPHIC", "DESTRUCTIVE", "CONSIDERABLE"];

// How damaging NWS expects the hazard to be. Most alerts don't have one.
export function getDamageThreat({ parameters }: WeatherAlert) {
  return parameters.tornadoDamageThreat?.[0] ?? parameters.flashFloodDamageThreat?.[0] ?? parameters.thunderstormDamageThreat?.[0] ?? "";
}

// Position in the list, with anything unlisted (such as "Unknown") last
function rank(order: string[], value: string) {
  const index = order.indexOf(value);
  return index === -1 ? order.length : index;
}

function isCatastrophic(alert: WeatherAlert) {
  return getDamageThreat(alert) === "CATASTROPHIC";
}

// Catastrophic alerts always come first, then most severe. Urgency breaks ties, which puts a tornado warning above a tornado watch, and then damage threat.
function compareAlerts(a: WeatherAlert, b: WeatherAlert) {
  return Number(isCatastrophic(b)) - Number(isCatastrophic(a))
    || rank(severityOrder, a.severity) - rank(severityOrder, b.severity)
    || rank(urgencyOrder, a.urgency) - rank(urgencyOrder, b.urgency)
    || rank(damageThreatOrder, getDamageThreat(a)) - rank(damageThreatOrder, getDamageThreat(b));
}

// Active National Weather Service alerts for all of Alabama, most serious first
export async function getWeatherAlerts(signal?: AbortSignal): Promise<WeatherAlert[]> {
  const response = await fetch(alertsUrl, { signal });

  if (!response.ok) {
    throw new Error(`Weather alerts request failed: ${response.status}`);
  }

  const data: AlertsResponse = await response.json();
  const realAlerts = data.features.map((feature) => feature.properties);

// TEMPORARY: remove before pushing
const testAlerts = [
  { event: "TEST Severe Thunderstorm Warning", severity: "Severe", urgency: "Immediate", parameters: { thunderstormDamageThreat: ["CONSIDERABLE"], tornadoDetection: ["POSSIBLE"] } },
  { event: "TEST Tornado Watch", severity: "Extreme", urgency: "Future", parameters: {} },
  { event: "TEST Severe Thunderstorm Warning", severity: "Severe", urgency: "Immediate", parameters: { thunderstormDamageThreat: ["DESTRUCTIVE"] } },
  { event: "TEST Tornado Warning", severity: "Extreme", urgency: "Immediate", parameters: { tornadoDetection: ["RADAR INDICATED"] } },
  { event: "TEST Flash Flood Warning", severity: "Severe", urgency: "Immediate", parameters: { flashFloodDamageThreat: ["CATASTROPHIC"], flashFloodDetection: ["OBSERVED"] } }
].map((test, i) => ({
  ...test,
  id: `test-${i}`,
  areaDesc: "Elmore, AL",
  senderName: "TEST",
  description: "This is a test alert.",
  instruction: null,
  expires: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  ends: null
}));

return [...realAlerts, ...testAlerts].sort(compareAlerts);
}