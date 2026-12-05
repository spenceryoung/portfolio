import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import ScrollToTop  from "./ScrollToTop";

export default function Layout() {
	return (
		<div className="min-h-screen flex flex-col">
      <ScrollToTop />
			<Header />
			<main className="flex-1 w-full mx-auto max-w-7xl px-6 py-16">
				<Outlet />
			</main>
      <Footer />
		</div>
	);
}