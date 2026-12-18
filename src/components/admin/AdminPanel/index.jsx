// src/components/admin/AdminPanel/index.jsx
// Container for one block of the admin report: title, optional note and actions.

const AdminPanel = ({ title, note, actions, children, className = '' }) => (
  <section className={`rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 sm:p-5 ${className}`}>
    {(title || actions) && (
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          {title && <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>}
          {note && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{note}</p>}
        </div>
        {actions}
      </div>
    )}
    {children}
  </section>
);

export default AdminPanel;
