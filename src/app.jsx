/* global React, ReactDOM, SiteNav, SiteFooter, Hero, Work, About, Experience, Clients, Contact, useHeroReveal */

function App() {
  useHeroReveal();
  const locale = SiteI18n.useLocale();

  React.useEffect(() => {
    const pt = locale === "pt";
    document.title = pt
      ? "Carlos Gutierres — Product Engineer · Design Engineer e Desenvolvedor Full-Stack"
      : "Carlos Gutierres — Product Engineer · Design Engineer & Full-Stack Developer";
    document.querySelector('meta[name="description"]')?.setAttribute("content", pt
      ? "Carlos Gutierres é product engineer em São Paulo: desenha e constrói produtos digitais, do Figma ao deploy. Atualmente, designer sênior de produto na VML Brasil."
      : "Carlos Gutierres is a product engineer in São Paulo who designs and builds digital products, from Figma to production. Currently Senior Product Designer at VML Brazil.");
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
