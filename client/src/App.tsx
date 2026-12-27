import { Routes, Route } from "react-router";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import Experience from "./pages/Experience";
import Weather from "./pages/Weather";
import NotFound from "./pages/NotFound";
import ProjectDetail from "./pages/ProjectDetail";

export default function App() {
	return (
		<Routes>
			<Route element={<Layout />}>
				<Route index element={<Home />} />
				<Route path="about" element={<About />} />
				<Route path="projects" element={<Projects />} />
        <Route path="projects/:slug" element={<ProjectDetail />} />
				<Route path="experience" element={<Experience />} />
        <Route path="weather" element={<Weather />} />
				<Route path="*" element={<NotFound />} />
			</Route>
		</Routes>
	);
}