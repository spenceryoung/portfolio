import { Link } from "react-router";

type LoadErrorProps = {
  message: string;
  backTo: string;
  backLabel: string;
};

export default function LoadError({ message, backTo, backLabel }: LoadErrorProps) {
  return (
    <section className="flex flex-col items-center">
      <p className="w-full mb-6 rounded border border-red-900 bg-red-950 p-3 text-red-300">{message}</p>
      <Link to={backTo} className="rounded border border-zinc-700 px-4 py-2 hover:bg-zinc-800">{backLabel}</Link>
    </section>
  );
}