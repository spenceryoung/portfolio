import { useEffect, useState } from "react";

const radarUrl = "https://radar.weather.gov/ridge/standard/SOUTHEAST_loop.gif";
const refreshInterval = 5 * 60 * 1000;

export default function Radar() {
  const [loadedAt, setLoadedAt] = useState(() => Date.now());
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setLoadedAt(Date.now());
      setFailed(false);
    }, refreshInterval);

    return () => clearInterval(timer);
  }, []);

  return (
    <section>
      {failed ? (
        <p className="mt-6 text-zinc-400">Couldn't load the radar. View it at <a href="https://radar.weather.gov" className="text-sky-400 hover:underline">radar.weather.gov</a>.</p>
      ) : (
        <img src={`${radarUrl}?t=${loadedAt}`} onError={() => setFailed(true)} alt="Animated National Weather Service radar loop showing recent precipitation over the Southeast" className="mt-6 h-auto w-full max-w-lg rounded-xl mx-auto" />
      )}
    </section>
  );
}