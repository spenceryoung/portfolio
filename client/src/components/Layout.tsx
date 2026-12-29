import { Outlet, useLocation } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import ScrollToTop  from "./ScrollToTop";
import ErrorBoundary from "./ErrorBoundary";

export default function Layout() {
  const { pathname } = useLocation();
  
	return (
		<div className="min-h-screen flex flex-col">
      <ScrollToTop />
			<Header />
			<main className="flex-1 w-full mx-auto max-w-7xl safe-area-x py-16">
				<ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
			</main>
      <Footer />
		</div>
	);
}