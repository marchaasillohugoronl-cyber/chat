
"use client";

import { useEffect, useRef, useState } from "react";

const LOCAL_NOTE_KEY = "bloc-compartido-content";
const LOCAL_NOTE_PENDING_KEY = "bloc-compartido-pending";

export default function Home() {
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("Conectando...");
  const [loaded, setLoaded] = useState(false);
  const hasEditedRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadNote() {
      try {
        const response = await fetch("/api/note", { cache: "no-store" });
        if (!response.ok) throw new Error();

        const data = await response.json();

        if (active) {
          const serverContent = typeof data.content === "string" ? data.content : "";
          const localContent = window.localStorage.getItem(LOCAL_NOTE_KEY);
          const hasPendingLocalContent =
            window.localStorage.getItem(LOCAL_NOTE_PENDING_KEY) === "true";

          if (!hasEditedRef.current) {
            if (hasPendingLocalContent && localContent !== null) {
              setContent(localContent);
            } else {
              setContent(serverContent);
              window.localStorage.setItem(LOCAL_NOTE_KEY, serverContent);
            }
          }
          setStatus("Conectado");
          setLoaded(true);
        }
      } catch {
        if (active) {
          const localContent = window.localStorage.getItem(LOCAL_NOTE_KEY);
          if (!hasEditedRef.current && localContent !== null) {
            setContent(localContent);
          }
          setStatus("Guardado localmente");
          setLoaded(true);
        }
      }
    }

    loadNote();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;

    window.localStorage.setItem(LOCAL_NOTE_KEY, content);
    window.localStorage.setItem(LOCAL_NOTE_PENDING_KEY, "true");
    const timeout = setTimeout(async () => {
      setStatus("Guardando...");

      try {
        const response = await fetch("/api/note", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        });

        if (!response.ok) throw new Error();
        window.localStorage.removeItem(LOCAL_NOTE_PENDING_KEY);
        setStatus("Guardado");
      } catch {
        setStatus("Guardado localmente");
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [content, loaded]);

  function handleContentChange(nextContent: string) {
    hasEditedRef.current = true;
    setContent(nextContent);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <section className="mx-auto max-w-3xl pt-16">



        <textarea
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
          placeholder="Escribe aquí..."
          className="w-full min-h-96 rounded-xl border border-slate-700 bg-slate-900 p-5 text-white outline-none focus:border-cyan-400"
        />

        <p className="mt-3 text-sm text-cyan-400">
          Estado: {status}
        </p>
      </section>
    </main>
  );
}
