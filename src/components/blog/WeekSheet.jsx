// src/components/blog/WeekSheet.jsx
// A week's timesheet and what each day is worth for the visa. The reader picks
// a kind of week (full time, six days, long days, two jobs on one date…) and
// the sheet is counted with the tracker's own function, so the article can't
// drift from the app. Interactive piece of the "how to track your days" post.

import { useState } from 'react';
import { getVisaDaysForWeek } from '../../services/australia88Service';
import Paper, { Desk } from './evidence/Paper';
import DeskOptions from './evidence/DeskOptions';

// Hours of each shift, Monday first. `role`: a job whose full-time week isn't
// the usual five days of 7.6 h.
const WEEKS = {
  full: { days: [[7.6], [7.6], [7.6], [7.6], [7.6], [], []] },
  six: { days: [[7.6], [7.6], [7.6], [7.6], [7.6], [7.6], []] },
  long: { days: [[10], [10], [10], [10], [], [], []] },
  two: { days: [[7.6], [5, 4], [7.6], [], [], [], []] },
  half: { days: [[3.8], [3.8], [3.8], [3.8], [3.8], [], []] },
  roster: { days: [[12], [12], [12], [], [], [], []], role: { fullTimeDays: 3, standardDayHours: 12 } },
};

const T = {
  en: {
    group: 'Kind of week', sheet: 'Timesheet', day: 'Day', worked: 'Hours worked', counts: 'Counts as', total: 'The week counts as',
    weeks: {
      full: ['Full week', 'Five normal days make a full-time week, so the two days off are included. That’s why each day worked is worth 1.4: seven days divided by five.'],
      six: ['Six days', 'A week has seven days, so it can’t count for more. The sixth day pays more, but it doesn’t get you there sooner.'],
      long: ['Four long days', 'Each date counts once, even if you work ten hours. The extra hours don’t make up for the fifth day.'],
      two: ['Two jobs in one day', 'On Tuesday you worked 5 hours in one job and 4 in another. It’s still one date, so it counts as one day.'],
      half: ['Half days', 'Half of a normal day counts for half. You worked five dates, but they add up to two and a half full days.'],
      roster: ['Three 12-hour shifts', 'If three 12-hour shifts are what a full-time person does in that job, the week is complete. Keep the contract or roster that shows it.'],
    },
  },
  es: {
    group: 'Tipo de semana', sheet: 'Planilla de horas', day: 'Día', worked: 'Horas trabajadas', counts: 'Cuenta como', total: 'La semana cuenta como',
    weeks: {
      full: ['Semana completa', 'Cinco días normales son una semana a tiempo completo, así que los dos días libres entran. Por eso cada día trabajado vale 1,4: siete días dividido cinco.'],
      six: ['Seis días', 'Una semana tiene siete días y no puede contar más que eso. El sexto día te da más dinero, pero no te hace llegar antes.'],
      long: ['Cuatro días largos', 'Cada fecha cuenta una sola vez, aunque trabajes diez horas. Las horas de más no reemplazan al quinto día.'],
      two: ['Dos trabajos en un día', 'El martes trabajaste 5 horas en un lugar y 4 en otro. Sigue siendo una sola fecha, así que cuenta como un día.'],
      half: ['Medias jornadas', 'La mitad de un día normal cuenta la mitad. Trabajaste cinco fechas, pero suman dos días y medio completos.'],
      roster: ['Tres turnos de 12 horas', 'Si tres turnos de 12 horas son lo que hace una persona a tiempo completo en ese puesto, la semana está completa. Guardá el contrato o el roster que lo muestre.'],
    },
  },
  fr: {
    group: 'Type de semaine', sheet: 'Feuille d’heures', day: 'Jour', worked: 'Heures travaillées', counts: 'Compte pour', total: 'La semaine compte pour',
    weeks: {
      full: ['Semaine complète', 'Cinq journées normales font une semaine à temps plein, donc les deux jours de repos sont inclus. C’est pour ça que chaque jour travaillé vaut 1,4 : sept jours divisés par cinq.'],
      six: ['Six jours', 'Une semaine a sept jours et ne peut pas compter pour plus. Le sixième jour te rapporte plus d’argent, mais ne te fait pas arriver plus tôt.'],
      long: ['Quatre longues journées', 'Chaque date compte une seule fois, même si tu travailles dix heures. Les heures en plus ne remplacent pas le cinquième jour.'],
      two: ['Deux emplois le même jour', 'Mardi, tu as travaillé 5 heures à un endroit et 4 à un autre. C’est toujours une seule date, donc un seul jour.'],
      half: ['Demi-journées', 'La moitié d’une journée normale compte pour moitié. Tu as travaillé cinq dates, mais elles font deux journées et demie.'],
      roster: ['Trois services de 12 h', 'Si trois services de 12 heures correspondent au temps plein à ce poste, la semaine est complète. Garde le contrat ou le planning qui le montre.'],
    },
  },
};

// Any Monday: only the names of the days and "same date or not" matter
const DATES = Array.from({ length: 7 }, (_, i) => `2027-01-${String(4 + i).padStart(2, '0')}`);

const WeekSheet = ({ lang = 'en' }) => {
  const c = T[lang] || T.en;
  const [id, setId] = useState('full');
  const { days, role } = WEEKS[id];

  const num = (n) => new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(n);
  const dayName = (date) => new Intl.DateTimeFormat(lang, { weekday: 'long' }).format(new Date(`${date}T12:00:00`));
  const entries = (i) => days[i].map((hours) => ({ date: DATES[i], hours, ...role }));
  const total = getVisaDaysForWeek(days.flatMap((_, i) => entries(i))).visaDays;

  return (
    <Desk>
      <DeskOptions
        label={c.group}
        options={Object.keys(WEEKS).map((key) => [key, c.weeks[key][0]])}
        value={id}
        onChange={setId}
      />
      <div className="mt-4 grid gap-4 sm:grid-cols-[3fr_2fr] sm:gap-6">
        <p className="text-base font-medium leading-snug text-slate-900 sm:order-2 sm:pt-4" aria-live="polite">{c.weeks[id][1]}</p>
        <Paper label={c.sheet}>
          <table className="w-full tabular-nums">
            <thead>
              <tr className="border-b border-slate-300 text-slate-500">
                <th scope="col" className="pb-1.5 text-left font-normal">{c.day}</th>
                <th scope="col" className="pb-1.5 text-right font-normal">{c.worked}</th>
                <th scope="col" className="pb-1.5 text-right font-normal">{c.counts}</th>
              </tr>
            </thead>
            <tbody>
              {days.map((shifts, i) => (
                <tr key={DATES[i]} className="border-b border-slate-100">
                  <th scope="row" className="py-1.5 text-left font-normal first-letter:uppercase">{dayName(DATES[i])}</th>
                  <td className="py-1.5 text-right">{shifts.length ? shifts.map(num).join(' + ') : '–'}</td>
                  <td className="py-1.5 text-right">{shifts.length ? num(getVisaDaysForWeek(entries(i)).visaDays) : '–'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="text-slate-900">
                <th scope="row" colSpan={2} className="pt-3 text-left font-semibold">{c.total}</th>
                <td className="pt-3 text-right text-xl font-bold leading-none">{num(total)}</td>
              </tr>
            </tfoot>
          </table>
        </Paper>
      </div>
    </Desk>
  );
};

export default WeekSheet;
