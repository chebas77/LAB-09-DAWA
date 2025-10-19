"use client";
import { useEffect, useMemo, useState } from "react";

type Item = { imdbID: string; Title: string; Year: string; Poster: string; Type: string };

export default function PeliculasClient({
  initialItems,
  apiKey,
}: {
  initialItems: Item[];
  apiKey: string;
}) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const debouncedQ = useMemo(() => q, [q]);

  useEffect(() => {
    const t = setTimeout(async () => {
      if (!debouncedQ.trim()) return;
      setLoading(true);
      setError(null);
      try {
        const url = new URL("https://www.omdbapi.com/");
        url.searchParams.set("apikey", apiKey);
        url.searchParams.set("s", debouncedQ.trim());
        const res = await fetch(url.toString());
        const data = await res.json();
        if (data?.Response === "False") {
          setItems([]);
          setError(data?.Error || "Sin resultados");
        } else {
          setItems(data?.Search ?? []);
        }
      } catch {
        setError("No se pudo buscar. Intenta de nuevo.");
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [debouncedQ, apiKey]);

  useEffect(() => {
    if (!openId) return;
    (async () => {
      setDetail(null);
      try {
        const url = new URL("https://www.omdbapi.com/");
        url.searchParams.set("apikey", apiKey);
        url.searchParams.set("i", openId);
        const res = await fetch(url.toString());
        const data = await res.json();
        setDetail(data);
      } catch {
        setDetail({ Error: "No se pudo cargar el detalle." });
      }
    })();
  }, [openId, apiKey]);

  return (
    <section className="space-y-5">
      {/* Barra de búsqueda estilo Crunchyroll */}
      <div className="flex gap-3">
        <input
          placeholder="Buscar títulos… (ej. naruto, one piece, avengers)"
          className="cr-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {loading && <p className="cr-muted">Buscando…</p>}
      {error && <p className="text-brand text-sm font-medium">{error}</p>}
      {items.length === 0 && !loading && !q && (
        <p className="cr-muted">No hay elementos iniciales.</p>
      )}
      {items.length === 0 && !loading && q && (
        <p className="cr-muted">Sin resultados para “{q}”.</p>
      )}

      {/* GRID claro con acentos naranjas */}
      <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-6">
        {items.map((m) => (
          <li
            key={m.imdbID}
            className="cr-card group"
            onClick={() => setOpenId(m.imdbID)}
            title="Ver detalle"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={m.Poster !== "N/A" ? m.Poster : "/placeholder.png"}
              alt={m.Title}
              className="cr-poster group-hover:scale-105"
            />
            <div className="p-3">
              <p className="cr-title line-clamp-2">{m.Title}</p>
              <p className="cr-meta">{m.Year} • {m.Type}</p>
            </div>
            <span className="cr-chip">Ver detalle</span>
          </li>
        ))}
      </ul>

      {/* MODAL claro, compacto, con acento naranja */}
      {openId && (
        <div className="cr-modal-backdrop" onClick={() => setOpenId(null)}>
          <div className="cr-modal-panel" onClick={(e) => e.stopPropagation()}>
            <button className="cr-btn-close" onClick={() => setOpenId(null)} aria-label="Cerrar">✕</button>

            {!detail ? (
              <p className="text-slate-600">Cargando…</p>
            ) : detail?.Error ? (
              <p className="text-brand">{detail.Error}</p>
            ) : (
              <div className="grid md:grid-cols-[36%_1fr] gap-6 items-start">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={detail.Poster !== "N/A" ? detail.Poster : "/placeholder.png"}
                  alt={detail.Title}
                  className="w-full h-[420px] object-cover rounded-xl shadow-md"
                />
                <div className="space-y-3">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                    {detail.Title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    {detail.Year && <span className="cr-badge">{detail.Year}</span>}
                    {detail.Rated && <span className="cr-badge">{detail.Rated}</span>}
                    {detail.Runtime && <span className="cr-badge">{detail.Runtime}</span>}
                    {detail.Type && <span className="cr-badge capitalize">{detail.Type}</span>}
                  </div>

                  {detail.Genre && (
                    <p className="cr-row"><span className="cr-label">Género:</span> {detail.Genre}</p>
                  )}
                  {detail.Director && (
                    <p className="cr-row"><span className="cr-label">Director:</span> {detail.Director}</p>
                  )}
                  {detail.Actors && (
                    <p className="cr-row"><span className="cr-label">Actores:</span> {detail.Actors}</p>
                  )}
                  {detail.imdbRating && (
                    <p className="cr-row"><span className="cr-label">IMDb:</span> {detail.imdbRating}</p>
                  )}

                  {detail.Plot && (
                    <p className="text-[15px] leading-6 text-slate-700">{detail.Plot}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
