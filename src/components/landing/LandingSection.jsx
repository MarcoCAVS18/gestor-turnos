// src/components/landing/LandingSection.jsx
// Shared frame for the sections under the landing hero: same width, spacing
// and heading style, alternating plain/white backgrounds so blocks separate
// without boxes everywhere.

const LandingSection = ({ id, title, subtitle, tone = 'plain', children }) => (
  <section id={id} className={`scroll-mt-4 px-5 py-14 sm:py-20 ${tone === 'white' ? 'bg-white' : 'bg-slate-50'}`}>
    <div className="max-w-5xl mx-auto">
      {title && <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{title}</h2>}
      {subtitle && <p className="mt-2 text-slate-600 max-w-2xl">{subtitle}</p>}
      <div className={title || subtitle ? 'mt-8 sm:mt-10' : ''}>{children}</div>
    </div>
  </section>
);

export default LandingSection;
