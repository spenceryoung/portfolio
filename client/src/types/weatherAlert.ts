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
