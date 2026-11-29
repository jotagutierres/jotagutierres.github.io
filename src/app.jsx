import { useEffect } from "react";
import { SiteNav, SiteFooter, useHeroReveal } from "./primitives.jsx";
import { Hero, Work, About, Experience, Clients, Contact } from "./sections.jsx";

export function App() {
  useHeroReveal();

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant", block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <SiteNav />
      <main id="top">
        <Hero />
        <Work />
        <About />
        <Experience />
        <Clients />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
