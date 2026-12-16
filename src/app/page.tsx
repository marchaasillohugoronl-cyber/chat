"use client";

import { useEffect, useRef, useState } from "react";

export default function Home() {
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("Conectando...");
  const editing = useRef(false);
  const loaded = useRef(false);

  // Obtener y sincronizar el texto
  useEffect(() => {
    async function loadNote() {
      try {
        const response = await fetch("/api/note", {
          cache: "no-store",
        });

        if (!response.ok) throw new Error();

        const data = await response.json();
        setContent(data.content ?? "");
        setStatus("Conectado");
        loaded.current = true;
      } catch {
        setStatus("Error de conexión");
      }
    }

    loadNote();

    const interval = setInterval(async () => {
      if (editing.current || !loaded.current) return;

      try {
        const response = await fetch("/api/note", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();
        setContent(data.content ?? "");
        setStatus("Sincronizado");
      } catch {
        setStatus("Sin conexión");
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Guardar automáticamente
  useEffect(() => {
    if (!loaded.current) return;

    const timer = setTimeout(async () => {
      setStatus("Guardando...");

      try {
        const response = await fetch("/api/note", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ content }),
        });

        if (!response.ok) throw new Error();

        setStatus("Guardado");
      } catch {
        setStatus("Error al guardar");
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [content]);

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-6">
      <div className="max-w-3xl mx-auto pt-10">

        <h1 className="text-3xl font-bold mb-2">
          Bloc compartido
        </h1>

        <p className="text-zinc-400 mb-6">
          Escribe aquí y visualiza el contenido
          desde otros dispositivos.
        </p>

        <div className="flex items-center gap-2 mb-3">
          <span className="h-2 w-2 rounded-full bg-green-500"></span>
          <span className="text-sm text-zinc-400">
            {status}
          </span>
        </div>

        <textarea
          value={content}
          onChange={(e) => {
            editing.current = true;
            setContent(e.target.value);
          }}
          onFocus={() => {
            editing.current = true;
          }}
          onBlur={() => {
            editing.current = false;
          }}
          placeholder="Escribe algo aquí..."
          className="w-full min-h-[450px] rounded-xl
          border border-zinc-800 bg-zinc-900
          p-5 text-white outline-none resize-y
          focus:border-blue-500"
        />

        <p className="text-xs text-zinc-500 mt-3">
          Los cambios se guardan automáticamente.
        </p>

      </div>
    </main>
 
 );
}
