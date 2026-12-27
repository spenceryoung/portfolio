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
};

type AlertsResponse = {
  features: { properties: WeatherAlert }[];
};

const severityOrder = ["Extreme", "Severe", "Moderate", "Minor"];
const urgencyOrder = ["Immediate", "Expected", "Future"];

// Position in the list, with anything unlisted (such as "Unknown") last
function rank(order: string[], value: string) {
  const index = order.indexOf(value);
  return index === -1 ? order.length : index;
}

// Most severe first. Urgency breaks ties, which puts a tornado warning above a tornado watch.
function compareAlerts(a: WeatherAlert, b: WeatherAlert) {
  return rank(severityOrder, a.severity) - rank(severityOrder, b.severity) || rank(urgencyOrder, a.urgency) - rank(urgencyOrder, b.urgency);
}

// Active National Weather Service alerts for all of Alabama, most severe first
export async function getWeatherAlerts(signal?: AbortSignal): Promise<WeatherAlert[]> {
  const response = await fetch(alertsUrl, { signal });

  if (!response.ok) {
    throw new Error(`Weather alerts request failed: ${response.status}`);
  }

  const data: AlertsResponse = await response.json();
  return data.features.map((feature) => feature.properties).sort(compareAlerts);
}