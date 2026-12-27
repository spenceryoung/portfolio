import WeatherAlerts from "../components/WeatherAlerts";


export default function Weather() {
  return (
    <>
      <header>
        <h1 className="mt-2 text-4xl font-bold">Alabama Weather</h1>
        <p className="mt-4 text-zinc-400">I'm a trained SKYWARN storm spotter in central Alabama, so I built this page to follow active weather across the state. It shows current watches, warnings, and advisories from the National Weather Service and refreshes every two minutes. Select an alert for details.</p>
      </header>

      <div className="mt-16">
        <WeatherAlerts />
      </div>      
    </>
  )
}