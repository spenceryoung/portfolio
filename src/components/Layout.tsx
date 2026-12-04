import { Outlet } from "react-router";
import Header from "./Header";

export default function Layout() {
	return (
		<>
			<Header />
			<main className="mx-auto max-w-5xl px-6 py-16">
				<Outlet />
			</main>
		</>
	);
}