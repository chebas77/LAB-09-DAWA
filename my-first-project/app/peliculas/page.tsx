import PeliculasClient from "./PeliculasClient";

type Item = { imdbID: string; Title: string; Year: string; Poster: string; Type: string };

async function fetchInitial(): Promise<Item[]> {
    const key = process.env.OMDB_KEY!;
    const url = new URL("https://www.omdbapi.com/");
    url.searchParams.set("apikey", key);
    url.searchParams.set("s", "marvel"); // listado inicial "popular"
    const res = await fetch(url.toString(), { cache: "no-store" });
    const data = await res.json();
    return data?.Search ?? [];
}

// evita cacheos agresivos (Vercel)
export const dynamic = "force-dynamic";

export default async function Page() {
    const initialItems = await fetchInitial();
    const apiKey = process.env.OMDB_KEY!; // se pasa al CSR

    return (
        <main className="mx-auto max-w-7xl px-6 pb-10">
            <header className="mb-4">
                <div className="flex items-center gap-3">
                    <div className="h-7 w-7 rounded-md bg-[color:var(--brand)]" />
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                        Galería de Películas y Series de Chebastiño Dodiguez
                    </h1>
                </div>
                <p className="mt-1 text-slate-600">
                    Explora y busca títulos al instante.
                </p>
            </header>

            <PeliculasClient initialItems={initialItems} apiKey={apiKey} />
        </main>

    );
}
