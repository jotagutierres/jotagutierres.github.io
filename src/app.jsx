/* global React, ReactDOM, SiteNav, SiteFooter, Hero, Work, About, Experience, Clients, Contact, useHeroReveal */

function App() {
  useHeroReveal();
  const locale = SiteI18n.useLocale();

  React.useEffect(() => {
    const pt = locale === "pt";
    document.title = "Carlos Gutierres — Product Engineer | Design Engineer & Full-Stack Developer";
    document.querySelector('meta[name="description"]')?.setAttribute("content", pt
      ? "Carlos Gutierres é product engineer em São Paulo, design engineer e desenvolvedor full-stack. Desenha e constrói produtos digitais de ponta a ponta. Atualmente, designer sênior de produto na VML Brasil."
      : "Carlos Gutierres is a product engineer in São Paulo, working as a design engineer and full-stack developer. He designs and builds digital products end to end. Currently Senior Product Designer at VML Brazil.");
  }, [locale]);

  React.useEffect(() => {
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

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
