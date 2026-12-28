// src/components/blog/evidence/EvidenceMatch.jsx
// The same week of work on four papers. The reader picks a question (who, when,
// how many hours, how much, where) and a highlighter marks the answer wherever
// it appears, so it's plain which paper proves what. Interactive piece of the
// visa evidence article. The papers stay in English: that's how they come.

import { useState } from 'react';
import DeskOptions from './DeskOptions';
import Paper, { Desk } from './Paper';

const T = {
  en: {
    group: 'What do you need to prove?',
    facts: {
      who: ['Who you worked for', 'The business name and ABN on the payslip, the name on the bank deposit and the name on the letter have to be the same business.'],
      when: ['When', 'The pay period has to fall inside the dates on the letter. The deposit arrives a few days later, which is normal.'],
      hours: ['How many hours', 'The hours on the payslip have to add up to the ones you wrote down each day. The letter gives the usual week.'],
      pay: ['That you were paid', 'What reaches your account is the net amount on the payslip, to the cent. That is why a bank transfer beats cash.'],
      where: ['Where', 'A payslip doesn’t have to say where you worked, and the postcode decides whether the work counts. The letter covers that gap.'],
    },
    payslip: 'Payslip', bank: 'Bank statement', letter: 'Employer letter', log: 'Your own record',
    sample: 'Sample documents, with made-up names and amounts.',
  },
  es: {
    group: '¿Qué tenés que demostrar?',
    facts: {
      who: ['Para quién trabajaste', 'El nombre y el ABN del payslip, el nombre del depósito y el de la carta tienen que ser del mismo negocio.'],
      when: ['Cuándo', 'El período de pago tiene que caer dentro de las fechas de la carta. El depósito llega unos días después, y es normal.'],
      hours: ['Cuántas horas', 'Las horas del payslip tienen que sumar lo mismo que anotaste día por día. La carta dice cuál era tu semana habitual.'],
      pay: ['Que te pagaron', 'Lo que entra en tu cuenta es el neto del payslip, exacto. Por eso conviene que te paguen por transferencia y no en efectivo.'],
      where: ['Dónde', 'Un payslip no tiene obligación de decir dónde trabajaste, y del código postal depende que el trabajo cuente. Eso lo cubre la carta.'],
    },
    payslip: 'Payslip', bank: 'Resumen bancario', letter: 'Carta del empleador', log: 'Tu propio registro',
    sample: 'Documentos de ejemplo, con nombres y montos inventados.',
  },
  fr: {
    group: 'Que dois-tu prouver ?',
    facts: {
      who: ['Pour qui tu as travaillé', 'Le nom et l’ABN de la fiche de paie, le nom du virement et celui de la lettre doivent désigner la même entreprise.'],
      when: ['Quand', 'La période de paie doit tomber entre les dates de la lettre. Le virement arrive quelques jours plus tard, c’est normal.'],
      hours: ['Combien d’heures', 'Les heures de la fiche de paie doivent correspondre au total de ce que tu as noté chaque jour. La lettre indique ta semaine habituelle.'],
      pay: ['Que tu as été payé', 'Ce qui arrive sur ton compte, c’est le net de la fiche de paie, au centime près. D’où l’intérêt d’un virement plutôt que des espèces.'],
      where: ['Où', 'Une fiche de paie n’est pas obligée d’indiquer où tu as travaillé, et c’est le code postal qui décide si le travail compte. La lettre comble ce manque.'],
    },
    payslip: 'Fiche de paie', bank: 'Relevé bancaire', letter: 'Lettre de l’employeur', log: 'Ton propre relevé',
    sample: 'Documents d’exemple, avec des noms et des montants inventés.',
  },
};

const FACTS = ['who', 'when', 'hours', 'pay', 'where'];
const DAYS = [['Mon 7', '7.6'], ['Tue 8', '7.6'], ['Wed 9', '7.6'], ['Thu 10', '7.6'], ['Fri 11', '7.6']];

const Row = ({ label, children }) => (
  <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 py-1 last:border-0">
    <span className="text-slate-500">{label}</span>
    <span className="text-right tabular-nums">{children}</span>
  </div>
);

const EvidenceMatch = ({ lang = 'en' }) => {
  const c = T[lang] || T.en;
  const [fact, setFact] = useState('where');

  // Highlighter: marks its text while its question is the one selected
  const mark = (id, text) => (
    <mark
      className="-mx-0.5 px-0.5 text-inherit transition-colors duration-200 motion-reduce:transition-none"
      style={{ backgroundColor: fact === id ? '#FDE047' : 'transparent' }}
    >
      {text}
    </mark>
  );

  return (
    <Desk>
      <DeskOptions label={c.group} options={FACTS.map((id) => [id, c.facts[id][0]])} value={fact} onChange={setFact} />
      <p className="my-4 text-base font-medium leading-snug text-slate-900 sm:min-h-[2.75rem]" aria-live="polite">{c.facts[fact][1]}</p>

      <div className="grid items-start gap-3 sm:grid-cols-2 sm:gap-4">
        <Paper label={c.payslip}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold text-slate-900">{mark('who', 'Murray Citrus Pty Ltd')}</p>
              <p className="text-slate-500">{mark('who', 'ABN 00 000 000 000')}</p>
            </div>
            <p className="font-semibold text-slate-900">{c.payslip}</p>
          </div>
          <div className="mt-3">
            <Row label="Pay period">{mark('when', '7 to 13 Dec 2026')}</Row>
            <Row label="Payment date">16 Dec 2026</Row>
            <Row label="Ordinary hours">{mark('hours', '38.0')} × $33.00</Row>
            <Row label="Gross pay">$1,254.00</Row>
            <Row label="Tax withheld">$188.10</Row>
            <Row label="Net pay"><strong className="text-slate-900">{mark('pay', '$1,065.90')}</strong></Row>
            <Row label="Super">$150.48</Row>
          </div>
        </Paper>
        <div className="space-y-3 sm:space-y-4">
          <Paper label={c.letter}>
            <p className="font-semibold text-slate-900">{c.letter}</p>
            <p className="mt-2">
              Alex Martin worked for {mark('who', 'Murray Citrus Pty Ltd')} from {mark('when', '5 October to 18 December 2026')},
              picking and packing citrus at our orchard in {mark('where', 'Mildura VIC 3500')}. Usual
              week: {mark('hours', '5 days, 38 hours')}.
            </p>
            <p className="mt-3 text-slate-500">Signed: Sam Lee, orchard manager</p>
          </Paper>
          <Paper label={c.log}>
            <p className="font-semibold text-slate-900">{c.log}</p>
            <p className="mt-1">Murray Citrus, {mark('where', 'Mildura 3500')}</p>
            <div className="mt-2 grid grid-cols-5 gap-1 text-center tabular-nums">
              {DAYS.map(([day, hours]) => (
                <div key={day}>
                  <p className="text-xs text-slate-500">{mark('when', day)}</p>
                  <p>{mark('hours', hours)}</p>
                </div>
              ))}
            </div>
          </Paper>
        </div>
        <Paper label={c.bank} className="sm:col-span-2">
          <p className="font-semibold text-slate-900">{c.bank}</p>
          <div className="mt-2">
            <Row label="16 Dec">{mark('who', 'MURRAY CITRUS')} {mark('pay', '+$1,065.90')}</Row>
            <Row label="17 Dec">Hostel −$245.00</Row>
          </div>
        </Paper>
      </div>
      <p className="mt-4 text-xs text-slate-600">{c.sample}</p>
    </Desk>
  );
};

export default EvidenceMatch;
