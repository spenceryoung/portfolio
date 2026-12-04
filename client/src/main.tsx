import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./index.css";
import App from "./App.tsx";

const cfToken = import.meta.env.VITE_CF_ANALYTICS_TOKEN;

// Cloudflare Web Analytics
if (import.meta.env.PROD) {
	const script = document.createElement("script");
	script.defer = true;
	script.src = "https://static.cloudflareinsights.com/beacon.min.js";
	script.dataset.cfBeacon = JSON.stringify({ token: cfToken });
	document.body.appendChild(script);
}

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<App />
		</BrowserRouter>
	</StrictMode>
);