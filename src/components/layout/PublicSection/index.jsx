// src/components/layout/PublicSection/index.jsx
// One block of a long public page (88 days, FAQ): a white card with an anchor
// id (the side index links to it), its heading and an optional intro line.

const PublicSection = ({ id, title, subtitle, children }) => (
  <section id={id} className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{title}</h2>
    {subtitle && <p className="mt-2 text-slate-600 leading-relaxed">{subtitle}</p>}
    <div className="mt-6">{children}</div>
  </section>
);

export default PublicSection;
