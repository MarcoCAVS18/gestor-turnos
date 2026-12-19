// src/components/layout/TocLayout/index.jsx
// Long public pages: the content on the left and, on desktop, a sticky
// "On this page" index beside it (hidden on mobile and when there is a single
// section). `asideClassName` lets a page pull the index up over its hero,
// `asideExtra` adds something under the index (a call to action, say).

import TableOfContents from '../../ui/TableOfContents';

const TocLayout = ({ toc = [], title, asideClassName = '', asideExtra = null, children }) => {
  const showAside = toc.length > 1 || asideExtra;
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-14">
      <div className="min-w-0">{children}</div>
      {showAside && (
        <aside className={`hidden lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pb-4 space-y-4 ${asideClassName}`}>
          {toc.length > 1 && (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
              <TableOfContents items={toc} title={title} />
            </div>
          )}
          {asideExtra}
        </aside>
      )}
    </div>
  );
};

export default TocLayout;
