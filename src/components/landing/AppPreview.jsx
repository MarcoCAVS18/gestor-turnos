// src/components/landing/AppPreview.jsx
// The app's page background with one dashboard-style card on it, for the
// landing examples. `accent` is the app colour, `dark` shows the dark theme
// (wraps the card in Tailwind's `dark` class so the real components switch).

import Card from '../ui/Card';

export const APP_PINK = '#EC4899'; // the app's default colour, as users see it

const AppPreview = ({ icon: Icon, title, aside, accent = APP_PINK, dark = false, children }) => (
  <div className={dark ? 'dark' : ''} aria-hidden="true">
    <div className={`rounded-2xl p-3 sm:p-4 transition-colors duration-300 ${dark ? 'bg-slate-950' : 'bg-gray-100'}`}>
      <Card className="flex flex-col gap-3 transition-colors duration-300">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center text-base font-semibold text-gray-800 dark:text-gray-100">
            <Icon size={18} style={{ color: accent }} className="mr-2 transition-colors duration-300" />
            {title}
          </p>
          {aside && <span className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">{aside}</span>}
        </div>
        {children}
      </Card>
    </div>
  </div>
);

export default AppPreview;
