// src/components/blog/evidence/EmployerLetterTemplate.jsx
// Letter an employer can fill in and sign, with a copy button. Home Affairs
// lists "employer references" as evidence and gives no model for them. The
// letter is in English in every language of the blog: the employer reads it.

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import Paper, { Desk } from './Paper';
import { copyToClipboard } from '../../../services/share/shareLink';

const LETTER = `[Business name, ABN and address]
[Date]

To whom it may concern,

[Full name] worked for [business name] from [start date] to [end date].

Work done: [tasks, for example picking and packing citrus]
Place of work: [street address, town, state and postcode]
Usual week: [number] days, [number] hours
Weeks or days not worked: [dates, or none]
Pay: [hourly rate, or piece rate and how it was measured]

I can confirm these details if you need to contact me.

[Name and position]
[Phone and email]
[Signature]`;

const T = {
  en: { label: 'Employer letter template', copy: 'Copy the letter', copied: 'Copied', failed: 'Select the text to copy it', note: 'Written by Orary. It isn’t an official form.' },
  es: { label: 'Modelo de carta del empleador', copy: 'Copiar la carta', copied: 'Copiada', failed: 'Seleccioná el texto para copiarlo', note: 'La escribió Orary. No es un formulario oficial. Va en inglés porque la completa tu empleador.' },
  fr: { label: 'Modèle de lettre de l’employeur', copy: 'Copier la lettre', copied: 'Copiée', failed: 'Sélectionne le texte pour le copier', note: 'Rédigée par Orary. Ce n’est pas un formulaire officiel. Elle est en anglais, car c’est ton employeur qui la remplit.' },
};

// The parts to fill in, set apart from the fixed text
const withBlanks = (text) => text.split(/(\[[^\]]+\])/).map((part, i) => (
  part.startsWith('[') ? <span key={i} className="bg-slate-100 text-slate-600">{part}</span> : part
));

const EmployerLetterTemplate = ({ lang = 'en' }) => {
  const c = T[lang] || T.en;
  const [status, setStatus] = useState('idle'); // 'idle' | 'copied' | 'failed'

  useEffect(() => {
    if (status === 'idle') return undefined;
    const timer = setTimeout(() => setStatus('idle'), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async () => setStatus((await copyToClipboard(LETTER)) ? 'copied' : 'failed');

  return (
    <Desk>
      <Paper label={c.label} className="mx-auto max-w-xl sm:px-8 sm:py-7">
        <p lang="en" className="whitespace-pre-wrap text-sm">{withBlanks(LETTER)}</p>
      </Paper>
      <div className="mx-auto mt-4 flex max-w-xl flex-wrap items-center justify-between gap-3">
        <p className="flex-1 basis-52 text-xs text-slate-600">{c.note}</p>
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          {status === 'copied' ? <Check size={15} /> : <Copy size={15} />}
          <span aria-live="polite">{status === 'idle' ? c.copy : c[status]}</span>
        </button>
      </div>
    </Desk>
  );
};

export default EmployerLetterTemplate;
