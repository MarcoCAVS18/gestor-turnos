// src/data/blogPosts.js
// Blog content for the public, SEO-indexed blog at /blog.
// English-only by design (these pages are pre-rendered for Google — see
// scripts/prerender.js and the no-hardcoded-text memory exception).
//
// To add an article: append an object here, then add its `/blog/<slug>` route
// to scripts/prerender.js ROUTES and to public/sitemap.xml.
//
// `topic` is a key of BLOG_TOPICS (src/utils/blog.js). `countries` lists the ISO
// codes the article is about; leave it empty when it applies anywhere.
//
// `content` is an array of blocks:
//   { type: 'p',    text }                  → paragraph (supports <strong> via **bold**)
//   { type: 'h2',   text }                  → section heading
//   { type: 'ul',   items: [] }             → bullet list
//   { type: 'note', text }                  → key point in larger text; as the last block, the disclaimer in small print
//   { type: 'cta',  text, label, to }       → call-to-action block
//   { type: 'steps', items: [{ title, text }] } → animated numbered step timeline

export const BLOG_POSTS = [
  {
    slug: "superannuation-working-holiday-makers",
    title: "Superannuation for Working Holiday Makers: How Much, Which Jobs, and How to Check It",
    description: "Your employer pays 12% super on top of your wages, even on a Working Holiday visa. How much it should be, which jobs pay it (and which don't), how to choose a fund and how to check every payslip.",
    date: "2026-12-25",
    readingTime: 7,
    topic: "earnings",
    countries: ["AU"],
    content: [
      {
        type: "p",
        text: "Most people arrive in Australia knowing about the hourly rate and the 88 or 120 days for a second visa, and almost nothing about **super**. It's money your employer pays on top of your wages, it adds up to thousands of dollars over a year, and a part of it comes back to you when you leave. Here's how it works on a Working Holiday visa and how to make sure you're getting it.",
      },
      {
        type: "h2",
        text: "What super is",
      },
      {
        type: "p",
        text: "Superannuation is Australia's retirement savings system. Your employer pays a percentage of your earnings into a **super fund** in your name. It is **not taken from your pay**: it goes on top of it. Working holiday makers (417 and 462) get it like everyone else.",
      },
      {
        type: "h2",
        text: "How much it should be",
      },
      {
        type: "table",
        headers: ["Paid on or after", "Super guarantee rate"],
        rows: [
          ["1 July 2025", "12% (the last scheduled rise)"],
          ["1 July 2024", "11.5%"],
          ["1 July 2023", "11%"],
        ],
      },
      {
        type: "p",
        text: "The rate applies to your **ordinary time earnings**: your ordinary hours, casual loading and shift or weekend penalties for those hours, and paid leave. **Overtime** generally doesn't count. There's no minimum anymore: since July 2022 you get super from the first dollar, whatever you earn in a month (under 18s need to work more than 30 hours a week).",
      },
      {
        type: "note",
        text: "Since **1 July 2026** employers have to pay super **with every pay** (Payday Super), and it must reach your fund within 7 business days. So every payslip should now show the super for that pay.",
      },
      {
        type: "h2",
        text: "Which jobs pay super, and which don't",
      },
      {
        type: "table",
        headers: ["Work", "Usually", "What to watch"],
        rows: [
          [
            "Farm and harvest (often specified work)",
            "Employee, casual: super on top",
            "Piece rates still need super. Cash in hand means no super and no record for your visa.",
          ],
          [
            "Hospitality and tourism",
            "Employee, casual: super on top",
            "Penalty rates for ordinary hours count toward super.",
          ],
          [
            "Construction, mining, regional labour",
            "Employee: super on top",
            "Overtime is common and usually doesn't add super.",
          ],
          [
            "Labour hire, cleaning, warehouses",
            "Employee of the agency",
            "The agency pays your super, not the site.",
          ],
          [
            "Delivery and rideshare apps",
            "Contractor with an ABN: no super",
            "Nobody pays super for you. Put some of what you earn aside yourself.",
          ],
        ],
      },
      {
        type: "p",
        text: "If a job gives you an ABN but treats you like an employee (sets your shifts, your uniform, your hours), that can be **sham contracting**, and you may be owed super. Fair Work and the ATO both explain how to check.",
      },
      {
        type: "h2",
        text: "Choosing a fund",
      },
      {
        type: "ul",
        items: [
          "**You can choose.** Give your employer the fund's details (the Standard Choice form). If you don't, they use a fund you already have (your \"stapled\" fund) or their default one.",
          "**Keep one fund.** Every new job can open a new account, and each account charges fees. Use the same fund for every job and merge old accounts in myGov or ATO online.",
          "**Look at fees and insurance.** Many funds add life and income protection insurance by default, paid from your balance. On a one or two year visa you may not need it: you can turn it off with the fund.",
          "**Compare.** The ATO's YourSuper comparison tool ranks MySuper products by fees and returns.",
        ],
      },
      {
        type: "h2",
        text: "How to check you're getting it",
      },
      {
        type: "steps",
        items: [
          {
            title: "Read the super line on each payslip",
            text: "It should show the amount and the fund. Compare it with 12% of your ordinary earnings for that pay.",
          },
          {
            title: "Check your fund",
            text: "The fund's app or statement shows each contribution and when it arrived. Since July 2026 it should arrive every pay.",
          },
          {
            title: "Ask, then report",
            text: "If it's missing, ask your employer first. If it's still not paid, you can report unpaid super to the ATO through ATO online services or the ATO app.",
          },
        ],
      },
      {
        type: "p",
        text: "Orary does the comparison for you: upload a payslip (PDF or a photo) and it reads the super, checks it against the 12% minimum, and adds up your super by employer on the visa page, with an estimate of what you'd get back when you leave.",
      },
      {
        type: "cta",
        text: "Check the super on every payslip, and see how much you have.",
        label: "Start tracking free",
        to: "/register",
      },
      {
        type: "sources",
        title: "Sources",
        items: [
          {
            label: "ATO — Super guarantee rates",
            url: "https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee",
          },
          {
            label: "ATO — Payday Super payment deadlines",
            url: "https://www.ato.gov.au/businesses-and-organisations/super-for-employers/paying-super-on-payday/payment-deadlines-for-payday-super",
          },
          {
            label: "ATO — Departing Australia superannuation payment (DASP)",
            url: "https://www.ato.gov.au/dasp",
          },
        ],
      },
      {
        type: "note",
        text: "Last checked 25 December 2026. General information, not financial advice: rules change, so confirm at ato.gov.au or with your fund.",
      },
    ],
    related: [
      "claim-super-dasp-working-holiday",
      "working-holiday-maker-tax-refund-australia",
      "understand-australian-payslip",
    ],
    translations: {
      es: {
        title: "Superannuation para Working Holiday: cuánto te corresponde, en qué trabajos y cómo controlarlo",
        description: "Tu empleador te paga un 12 % de super además del sueldo, también con Working Holiday. Cuánto debería ser, qué trabajos lo pagan (y cuáles no), cómo elegir un fondo y cómo controlarlo en cada recibo.",
        content: [
          {
            type: "p",
            text: "La mayoría llega a Australia sabiendo cuánto paga la hora y que la segunda visa pide 88 o 120 días, y casi nada del **super**. Es dinero que tu empleador paga además de tu sueldo, en un año suma miles de dólares y una parte vuelve a vos cuando te vas. Acá va cómo funciona con la Working Holiday y cómo asegurarte de que te lo paguen.",
          },
          {
            type: "h2",
            text: "Qué es el super",
          },
          {
            type: "p",
            text: "El superannuation es el sistema de ahorro jubilatorio de Australia. Tu empleador deposita un porcentaje de lo que ganás en un **fondo de super** a tu nombre. **No se descuenta de tu pago**: va aparte. Los working holiday makers (417 y 462) lo reciben como cualquier otro trabajador.",
          },
          {
            type: "h2",
            text: "Cuánto debería ser",
          },
          {
            type: "table",
            headers: ["Pagado desde", "Tasa del super guarantee"],
            rows: [
              ["1 de julio de 2025", "12 % (la última suba prevista)"],
              ["1 de julio de 2024", "11,5 %"],
              ["1 de julio de 2023", "11 %"],
            ],
          },
          {
            type: "p",
            text: "La tasa se aplica a tus **ingresos de horas ordinarias**: tus horas normales, el casual loading y los recargos de turno o fin de semana de esas horas, y las licencias pagas. Las **horas extra**, en general, no cuentan. Ya no hay mínimo: desde julio de 2022 recibís super desde el primer dólar, ganes lo que ganes en el mes (los menores de 18 tienen que trabajar más de 30 horas por semana).",
          },
          {
            type: "note",
            text: "Desde el **1 de julio de 2026** los empleadores tienen que pagar el super **con cada sueldo** (Payday Super), y tiene que llegar a tu fondo en 7 días hábiles. Así que cada recibo ya debería mostrar el super de ese pago.",
          },
          {
            type: "h2",
            text: "Qué trabajos pagan super y cuáles no",
          },
          {
            type: "table",
            headers: ["Trabajo", "Lo habitual", "A qué prestarle atención"],
            rows: [
              [
                "Campo y cosecha (muchas veces trabajo especificado)",
                "Empleado casual: super aparte",
                "Pagar por bin o por kilo también lleva super. En negro no hay super ni registro para tu visa.",
              ],
              [
                "Hostelería y turismo",
                "Empleado casual: super aparte",
                "Los recargos de horas ordinarias suman para el super.",
              ],
              [
                "Construcción, minería, trabajo regional",
                "Empleado: super aparte",
                "Hay muchas horas extra, y en general no suman super.",
              ],
              [
                "Agencias, limpieza, depósitos",
                "Empleado de la agencia",
                "El super lo paga la agencia, no el lugar donde trabajás.",
              ],
              [
                "Apps de delivery y viajes",
                "Contratista con ABN: sin super",
                "Nadie te paga super. Guardá vos una parte de lo que ganás.",
              ],
            ],
          },
          {
            type: "p",
            text: "Si un trabajo te pide ABN pero te trata como empleado (te pone los turnos, el uniforme, el horario), puede ser **sham contracting** y quizás te deban super. Fair Work y la ATO explican cómo revisarlo.",
          },
          {
            type: "h2",
            text: "Cómo elegir un fondo",
          },
          {
            type: "ul",
            items: [
              "**Podés elegir.** Pasale a tu empleador los datos del fondo (el formulario Standard Choice). Si no lo hacés, usa un fondo que ya tengas (tu fondo \"stapled\") o el suyo por defecto.",
              "**Quedate con un solo fondo.** Cada trabajo nuevo puede abrirte una cuenta nueva, y cada cuenta cobra comisiones. Usá el mismo fondo en todos los trabajos y uní las cuentas viejas en myGov o en ATO online.",
              "**Mirá comisiones y seguros.** Muchos fondos agregan por defecto un seguro de vida y de ingresos que se paga con tu saldo. Con una visa de uno o dos años quizás no lo necesites: lo podés dar de baja en el fondo.",
              "**Compará.** La herramienta YourSuper de la ATO ordena los productos MySuper por comisiones y rendimiento.",
            ],
          },
          {
            type: "h2",
            text: "Cómo controlar que te lo paguen",
          },
          {
            type: "steps",
            items: [
              {
                title: "Mirá la línea de super de cada recibo",
                text: "Tiene que mostrar el monto y el fondo. Comparalo con el 12 % de tus ingresos ordinarios de ese pago.",
              },
              {
                title: "Revisá tu fondo",
                text: "La app o el resumen del fondo muestran cada aporte y cuándo llegó. Desde julio de 2026 tiene que llegar con cada sueldo.",
              },
              {
                title: "Preguntá y, si hace falta, denunciá",
                text: "Si falta, preguntale primero a tu empleador. Si sigue sin pagarse, podés reportar el super impago a la ATO desde ATO online o la app de la ATO.",
              },
            ],
          },
          {
            type: "p",
            text: "Orary hace la comparación por vos: subí un recibo (en PDF o una foto) y lee el super, lo compara con el mínimo del 12 % y en la página de la visa suma tu super por empleador, con una estimación de lo que te devolverían al irte.",
          },
          {
            type: "cta",
            text: "Controlá el super de cada recibo y mirá cuánto llevás juntado.",
            label: "Empezá gratis",
            to: "/register",
          },
          {
            type: "sources",
            title: "Fuentes",
            items: [
              {
                label: "ATO — Super guarantee rates",
                url: "https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee",
              },
              {
                label: "ATO — Payday Super payment deadlines",
                url: "https://www.ato.gov.au/businesses-and-organisations/super-for-employers/paying-super-on-payday/payment-deadlines-for-payday-super",
              },
              {
                label: "ATO — Departing Australia superannuation payment (DASP)",
                url: "https://www.ato.gov.au/dasp",
              },
            ],
          },
          {
            type: "note",
            text: "Revisado el 25 de diciembre de 2026. Información general, no asesoramiento financiero: las reglas cambian, confirmalo en ato.gov.au o con tu fondo.",
          },
        ],
      },
      fr: {
        title: "La superannuation en Working Holiday : combien, dans quels jobs et comment la vérifier",
        description: "Ton employeur verse 12 % de super en plus de ton salaire, même en Working Holiday. Combien ça doit faire, quels jobs la versent (et lesquels non), comment choisir un fonds et comment la vérifier sur chaque fiche de paie.",
        content: [
          {
            type: "p",
            text: "La plupart des gens arrivent en Australie en connaissant le taux horaire et les 88 ou 120 jours pour un deuxième visa, et presque rien de la **super**. C'est de l'argent que ton employeur verse en plus de ton salaire, ça représente des milliers de dollars sur une année, et une partie te revient quand tu pars. Voici comment ça marche en Working Holiday et comment t'assurer que tu la touches.",
          },
          {
            type: "h2",
            text: "C'est quoi, la super",
          },
          {
            type: "p",
            text: "La superannuation est le système d'épargne retraite australien. Ton employeur verse un pourcentage de ce que tu gagnes sur un **fonds de super** à ton nom. Ce n'est **pas retenu sur ta paie** : c'est en plus. Les working holiday makers (417 et 462) y ont droit comme tout le monde.",
          },
          {
            type: "h2",
            text: "Combien ça doit faire",
          },
          {
            type: "table",
            headers: ["Payé à partir du", "Taux de super guarantee"],
            rows: [
              ["1er juillet 2025", "12 % (la dernière hausse prévue)"],
              ["1er juillet 2024", "11,5 %"],
              ["1er juillet 2023", "11 %"],
            ],
          },
          {
            type: "p",
            text: "Le taux s'applique à tes **revenus d'heures ordinaires** : tes heures normales, la casual loading et les majorations de soir ou de week-end sur ces heures, et les congés payés. Les **heures supplémentaires**, en général, ne comptent pas. Il n'y a plus de minimum : depuis juillet 2022, tu as de la super dès le premier dollar, quoi que tu gagnes dans le mois (les moins de 18 ans doivent travailler plus de 30 heures par semaine).",
          },
          {
            type: "note",
            text: "Depuis le **1er juillet 2026**, les employeurs doivent verser la super **à chaque paie** (Payday Super), et elle doit arriver sur ton fonds sous 7 jours ouvrés. Chaque fiche de paie devrait donc montrer la super de cette paie.",
          },
          {
            type: "h2",
            text: "Quels jobs versent la super, et lesquels non",
          },
          {
            type: "table",
            headers: ["Travail", "En général", "À surveiller"],
            rows: [
              [
                "Ferme et récolte (souvent du travail spécifié)",
                "Salarié casual : super en plus",
                "Le paiement à la pièce donne aussi droit à la super. Payé au noir, pas de super et rien pour ton visa.",
              ],
              [
                "Hôtellerie-restauration et tourisme",
                "Salarié casual : super en plus",
                "Les majorations des heures ordinaires comptent pour la super.",
              ],
              [
                "BTP, mines, travail en région",
                "Salarié : super en plus",
                "Beaucoup d'heures sup, qui en général n'ajoutent pas de super.",
              ],
              [
                "Agences d'intérim, ménage, entrepôts",
                "Salarié de l'agence",
                "C'est l'agence qui verse ta super, pas le site.",
              ],
              [
                "Applis de livraison et de VTC",
                "Indépendant avec ABN : pas de super",
                "Personne ne te verse de super. Mets toi-même une partie de côté.",
              ],
            ],
          },
          {
            type: "p",
            text: "Si un job te demande un ABN mais te traite comme un salarié (il fixe tes horaires, ton uniforme, tes shifts), ça peut être du **sham contracting**, et on te doit peut-être de la super. Fair Work et l'ATO expliquent comment vérifier.",
          },
          {
            type: "h2",
            text: "Choisir un fonds",
          },
          {
            type: "ul",
            items: [
              "**Tu peux choisir.** Donne à ton employeur les coordonnées du fonds (le formulaire Standard Choice). Sinon, il utilise un fonds que tu as déjà (ton fonds \"stapled\") ou le sien par défaut.",
              "**Garde un seul fonds.** Chaque nouveau job peut t'ouvrir un nouveau compte, et chaque compte prend des frais. Utilise le même fonds partout et regroupe les anciens comptes sur myGov ou ATO online.",
              "**Regarde les frais et l'assurance.** Beaucoup de fonds ajoutent par défaut une assurance vie et invalidité, payée sur ton solde. Avec un visa d'un ou deux ans, tu n'en as peut-être pas besoin : tu peux la résilier auprès du fonds.",
              "**Compare.** L'outil YourSuper de l'ATO classe les produits MySuper par frais et rendement.",
            ],
          },
          {
            type: "h2",
            text: "Comment vérifier que tu la touches",
          },
          {
            type: "steps",
            items: [
              {
                title: "Lis la ligne super de chaque fiche de paie",
                text: "Elle doit indiquer le montant et le fonds. Compare-la à 12 % de tes revenus ordinaires sur cette paie.",
              },
              {
                title: "Vérifie ton fonds",
                text: "L'appli ou le relevé du fonds montre chaque versement et sa date. Depuis juillet 2026, il doit arriver à chaque paie.",
              },
              {
                title: "Demande, puis signale",
                text: "S'il manque, demande d'abord à ton employeur. Si ce n'est toujours pas payé, tu peux signaler la super impayée à l'ATO via ATO online ou l'appli de l'ATO.",
              },
            ],
          },
          {
            type: "p",
            text: "Orary fait la comparaison pour toi : envoie une fiche de paie (en PDF ou en photo), il lit la super, la compare au minimum de 12 % et, sur la page visa, additionne ta super par employeur, avec une estimation de ce qu'on te rendrait en partant.",
          },
          {
            type: "cta",
            text: "Vérifie la super de chaque fiche de paie et vois combien tu as accumulé.",
            label: "Commence gratuitement",
            to: "/register",
          },
          {
            type: "sources",
            title: "Sources",
            items: [
              {
                label: "ATO — Super guarantee rates",
                url: "https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee",
              },
              {
                label: "ATO — Payday Super payment deadlines",
                url: "https://www.ato.gov.au/businesses-and-organisations/super-for-employers/paying-super-on-payday/payment-deadlines-for-payday-super",
              },
              {
                label: "ATO — Departing Australia superannuation payment (DASP)",
                url: "https://www.ato.gov.au/dasp",
              },
            ],
          },
          {
            type: "note",
            text: "Vérifié le 25 décembre 2026. Information générale, pas un conseil financier : les règles changent, vérifie sur ato.gov.au ou auprès de ton fonds.",
          },
        ],
      },
    },
  },
  {
    slug: "claim-super-dasp-working-holiday",
    title: "Getting Your Super Back When You Leave Australia: The DASP on a Working Holiday Visa",
    description: "When your Working Holiday visa ends and you leave Australia you can claim your super back with the DASP. How much you really get (about 35%), the online and paper options, the documents and what to expect after you apply.",
    date: "2026-12-25",
    updated: "2026-12-27",
    readingTime: 10,
    topic: "tax",
    countries: ["AU"],
    content: [
      {
        type: "p",
        text: "All the super your employers paid while you were in Australia doesn't have to stay there. Once your visa is over and you've left, you can claim it with the **Departing Australia Superannuation Payment (DASP)**. It's not the full amount, and the process takes some patience, but it's your money and it's worth claiming.",
      },
      {
        type: "h2",
        text: "Who can claim",
      },
      {
        type: "ul",
        items: [
          "You held a **temporary visa**, like the 417 or 462 Working Holiday visa.",
          "That visa has **ceased** (expired or cancelled) and you've **left Australia**.",
          "You're not an Australian or New Zealand citizen or a permanent resident.",
        ],
      },
      {
        type: "p",
        text: "If you come back on another visa before claiming, you have to wait until that one ends too. If you're applying for another Australian visa, think twice before claiming.",
      },
      {
        type: "h2",
        text: "How much you get back: about 35%",
      },
      {
        type: "p",
        text: "The DASP is taxed, and Working Holiday makers pay the highest rate: **65%** of the taxed part of super earned on a 417 or 462 visa. So you get back roughly **35%**, minus whatever fees the fund has charged along the way. The tax is final: it doesn't go in a tax return and you can't get it back.",
      },
      {
        type: "table",
        headers: ["Example", "Amount"],
        rows: [
          ["Super in your fund", "$5,000"],
          ["DASP tax (65%)", "−$3,250"],
          ["What you receive", "≈ $1,750"],
        ],
      },
      {
        type: "note",
        text: "You'll hear \"you get 30% back\" a lot. With the 65% rate it's closer to 35% of the balance; the real figure ends up a bit lower once fund fees and insurance premiums come off.",
      },
      {
        type: "h2",
        text: "Where to start: who do you ask?",
      },
      {
        type: "p",
        text: "The DASP isn't an office you call: it's the name of the payment. The money is held by your super fund, or by the ATO (the tax office) if the fund has already handed it over. So the first step is finding out **where your super is**, in myGov or by asking your funds. Then:",
      },
      {
        type: "ul",
        items: [
          "**It's in one or more funds:** apply on the [ATO's DASP online system](https://applicant.tr.super.ato.gov.au/applicants/default.aspx?pid=1), which passes your claim to each fund. If you prefer paper, write to your fund and ask for its DASP form.",
          "**The ATO already holds it:** use the same online system, or send the ATO the paper form [NAT 74880 (PDF)](https://www.ato.gov.au/api/public/content/c1c575c9-d553-475b-901a-548a4759a6f9_831b2175_954d_4fcf_88ae_28ede02fee95_pdf).",
          "**You don't know:** start with the online system. If you enter your tax file number, it looks for your accounts and shows them.",
        ],
      },
      {
        type: "h2",
        text: "Before you leave Australia",
      },
      {
        type: "steps",
        items: [
          {
            title: "Find all your funds",
            text: "In myGov (ATO online services) you can see every super account in your name, including ones opened by jobs you'd forgotten.",
          },
          {
            title: "Merge them into one (optional)",
            text: "Fewer accounts means fewer fees and fewer forms. Sign in to **myGov → Australian Taxation Office → Super → Manage → Transfer super**, choose the account you're closing and the one you're keeping. The option only shows up if you have more than one account that can be moved. It transfers the whole balance, usually in about 3 days. Before you do, check whether the account you're closing has insurance you'd lose, and if you're still working give your employer the details of the one you keep. If you're going to claim online you can skip this: one application covers all your funds.",
          },
          {
            title: "Make sure everything's been paid",
            text: "Check your last payslips and your fund. Since July 2026, super is paid with every pay, so it should arrive soon after your last shift.",
          },
          {
            title: "Save your details",
            text: "Fund names and member numbers, your tax file number, passport and visa details. Keep an Australian bank account open if you can, or have an overseas one ready.",
          },
        ],
      },
      {
        type: "h2",
        text: "Two ways to apply",
      },
      {
        type: "table",
        headers: ["", "Online (DASP application system)", "Paper form"],
        rows: [
          ["Where", "On the ATO website", "The ATO form NAT 7204 or your fund's own DASP form, sent to each fund"],
          ["When", "You can start it in Australia and submit it once you've left", "After you've left"],
          [
            "Documents",
            "Passport, visa and fund details; the fund may still ask for certified copies",
            "Certified copies of the documents the form lists",
          ],
          ["One claim for", "All your funds at once", "One form per fund"],
        ],
      },
      {
        type: "h2",
        text: "Online, step by step",
      },
      {
        type: "steps",
        items: [
          {
            title: "Open the DASP system",
            text: "Go to the [DASP online application system](https://applicant.tr.super.ato.gov.au/applicants/default.aspx?pid=1) on the ATO website. It's free and you don't need an agent.",
          },
          {
            title: "Start a new application",
            text: "Enter your personal, passport and visa details. Write them down exactly as you typed them: you need the same ones every time you come back. The tax file number is optional, but with it the system finds your accounts for you.",
          },
          {
            title: "Add each fund",
            text: "Check that every fund you worked with is there. For any that's missing you need its name and your member number. You can save the application and finish it later.",
          },
          {
            title: "Leave Australia and let the visa end",
            text: "You can prepare everything before you fly, but it only lets you submit once you've left and the visa is no longer active. If you've left and the visa is still running, you can ask Home Affairs to cancel it.",
          },
          {
            title: "Submit and watch your email",
            text: "The ATO checks your visa status with Home Affairs and each fund handles its own payment. The standard is 28 days from a complete application. The fund may ask for certified copies of your ID, and any change after submitting goes through the fund.",
          },
        ],
      },
      {
        type: "h2",
        text: "On paper, step by step",
      },
      {
        type: "steps",
        items: [
          {
            title: "Write to your fund",
            text: "Tell them you've left Australia on a Working Holiday visa and want to claim the DASP. Ask which form they take, which documents they need and where to send them.",
          },
          {
            title: "Fill in the form",
            text: "It's either the fund's own or the ATO's [NAT 7204](https://www.ato.gov.au/forms-and-instructions/departing-australia-super-payment-application/completing-this-form). One form per fund.",
          },
          {
            title: "Attach certified copies",
            text: "See below who can sign them. It's easier to get them done before you leave Australia.",
          },
          {
            title: "Send it to the fund, not the ATO",
            text: "The ATO only takes paper claims for super it already holds, and that's a different form: NAT 74880.",
          },
        ],
      },
      {
        type: "p",
        text: "**Certified copies** have to be signed by someone authorised. Inside Australia that includes people like a doctor, a barrister or a judge; outside Australia, staff at an Australian embassy or consulate. The form lists exactly who can certify.",
      },
      {
        type: "h2",
        text: "How I did it",
      },
      {
        type: "p",
        text: "This is just my case. I didn't use the online system: my fund, **Hostplus**, sent me its own form, the \"Hostplus Departing Australia Superannuation Payment (DASP) application\". I printed it, filled it in and sent it back with my documents. A while later they asked me for some **extra verifications** to confirm who I was. I sent what they asked for, and the money arrived. It takes longer than doing it online, but it works fine. If you go the paper route, ask your own fund how it handles it: each fund has its own process, some send their own form and others take the ATO's NAT 7204. Keep copies of everything you send and check your email, including the spam folder.",
      },
      {
        type: "h2",
        text: "If your super went to the ATO",
      },
      {
        type: "p",
        text: "If you don't claim it, your fund can transfer your super to the ATO **six months** after you've left and your visa has ended. It isn't lost: you claim it from the ATO instead of the fund, with the same online system or on paper.",
      },
      {
        type: "ul",
        items: [
          "**Paper form:** [download NAT 74880 (PDF)](https://www.ato.gov.au/api/public/content/c1c575c9-d553-475b-901a-548a4759a6f9_831b2175_954d_4fcf_88ae_28ede02fee95_pdf), \"Application for payment of ATO-held superannuation money\". It goes straight to the ATO and costs nothing.",
          "If the PDF doesn't open, get it from the [form's page on the ATO website](https://www.ato.gov.au/forms-and-instructions/superannuation-application-for-payment-of-ato-held-super).",
        ],
      },
      {
        type: "p",
        text: "Orary adds up the super on your payslips by employer and shows an estimate of what the DASP would give back on the Working Holiday visa page, so you know what to expect before you claim.",
      },
      {
        type: "cta",
        text: "See how much super you've built up, and what you'd get back.",
        label: "Start tracking free",
        to: "/register",
      },
      {
        type: "sources",
        title: "Sources",
        items: [
          {
            label: "ATO — Departing Australia superannuation payment (DASP)",
            url: "https://www.ato.gov.au/dasp",
          },
          {
            label: "ATO — DASP application (NAT 7204): completing the form",
            url: "https://www.ato.gov.au/forms-and-instructions/departing-australia-super-payment-application/completing-this-form",
          },
          {
            label: "ATO — Application for payment of ATO-held super (NAT 74880)",
            url: "https://www.ato.gov.au/forms-and-instructions/superannuation-application-for-payment-of-ato-held-super",
          },
          {
            label: "ATO — Transferring or consolidating your super",
            url: "https://www.ato.gov.au/individuals-and-families/super-for-individuals-and-families/super/growing-and-keeping-track-of-your-super/keeping-track-of-your-super/transferring-or-consolidating-your-super",
          },
          {
            label: "ATO — DASP withholding rates",
            url: "https://www.ato.gov.au/tax-and-super-professionals/for-superannuation-professionals/apra-regulated-funds/paying-benefits/departing-australia-superannuation-payment/dasp-withholding-and-reporting",
          },
        ],
      },
      {
        type: "note",
        text: "Last checked 27 December 2026. General information, not tax or financial advice: confirm the current rules at ato.gov.au/dasp or with your fund.",
      },
    ],
    related: [
      "superannuation-working-holiday-makers",
      "working-holiday-maker-tax-refund-australia",
      "working-holiday-visa-mistakes",
    ],
    translations: {
      es: {
        title: "Recuperar el super al irte de Australia: el DASP con la Working Holiday",
        description: "Cuando termina tu visa Working Holiday y te vas de Australia podés pedir tu super con el DASP. Cuánto te devuelven de verdad (alrededor del 35 %), las opciones online y en papel, los documentos y qué esperar después.",
        content: [
          {
            type: "p",
            text: "Todo el super que te pagaron tus empleadores en Australia no tiene por qué quedarse ahí. Cuando tu visa termina y ya te fuiste, lo podés pedir con el **Departing Australia Superannuation Payment (DASP)**. No es el total y el trámite pide algo de paciencia, pero es tu dinero y vale la pena reclamarlo.",
          },
          {
            type: "h2",
            text: "Quién lo puede pedir",
          },
          {
            type: "ul",
            items: [
              "Tuviste una **visa temporal**, como la Working Holiday 417 o 462.",
              "Esa visa **terminó** (venció o se canceló) y **te fuiste de Australia**.",
              "No sos ciudadano australiano ni neozelandés, ni residente permanente.",
            ],
          },
          {
            type: "p",
            text: "Si volvés con otra visa antes de pedirlo, tenés que esperar a que esa también termine. Si estás tramitando otra visa australiana, pensalo bien antes de reclamarlo.",
          },
          {
            type: "h2",
            text: "Cuánto te devuelven: alrededor del 35 %",
          },
          {
            type: "p",
            text: "El DASP paga impuesto, y los working holiday makers pagan la tasa más alta: **65 %** sobre la parte gravada del super ganado con la visa 417 o 462. Así que te devuelven más o menos el **35 %**, menos las comisiones que haya cobrado el fondo. El impuesto es definitivo: no va en la declaración de impuestos y no se recupera.",
          },
          {
            type: "table",
            headers: ["Ejemplo", "Monto"],
            rows: [
              ["Super en tu fondo", "$5.000"],
              ["Impuesto del DASP (65 %)", "−$3.250"],
              ["Lo que recibís", "≈ $1.750"],
            ],
          },
          {
            type: "note",
            text: "Vas a escuchar mucho que \"te devuelven el 30 %\". Con la tasa del 65 % se acerca más al 35 % del saldo; la cifra real queda un poco más baja cuando se descuentan las comisiones y los seguros del fondo.",
          },
          {
            type: "h2",
            text: "Por dónde empezar: ¿a quién se lo pedís?",
          },
          {
            type: "p",
            text: "El DASP no es una oficina a la que llamás: es el nombre del pago. El dinero lo tiene tu fondo de super, o la ATO (la oficina de impuestos) si el fondo ya se lo pasó. Así que lo primero es averiguar **dónde está tu super**, en myGov o preguntándoles a tus fondos. Después:",
          },
          {
            type: "ul",
            items: [
              "**Está en uno o más fondos:** pedilo en el [sistema online del DASP](https://applicant.tr.super.ato.gov.au/applicants/default.aspx?pid=1) de la ATO, que le pasa tu pedido a cada fondo. Si preferís el papel, escribile a tu fondo y pedile su formulario DASP.",
              "**Ya lo tiene la ATO:** usá el mismo sistema online, o mandale a la ATO el formulario en papel [NAT 74880 (PDF)](https://www.ato.gov.au/api/public/content/c1c575c9-d553-475b-901a-548a4759a6f9_831b2175_954d_4fcf_88ae_28ede02fee95_pdf).",
              "**No sabés dónde está:** empezá por el sistema online. Si ponés tu tax file number, busca tus cuentas y te las muestra.",
            ],
          },
          {
            type: "h2",
            text: "Antes de irte de Australia",
          },
          {
            type: "steps",
            items: [
              {
                title: "Encontrá todos tus fondos",
                text: "En myGov (servicios online de la ATO) ves todas las cuentas de super a tu nombre, también las que abrieron trabajos que ya olvidaste.",
              },
              {
                title: "Juntalos en uno (opcional)",
                text: "Menos cuentas es menos comisiones y menos formularios. Entrá a **myGov → Australian Taxation Office → Super → Manage → Transfer super** y elegí la cuenta que cerrás y la que te quedás. La opción solo aparece si tenés más de una cuenta que se pueda mover. Pasa el saldo completo, en general en unos 3 días. Antes, fijate si la cuenta que cerrás tiene un seguro que perderías y, si seguís trabajando, pasale a tu empleador los datos de la que queda. Si vas a hacer el pedido online podés saltear este paso: un solo pedido sirve para todos tus fondos.",
              },
              {
                title: "Fijate que esté todo pagado",
                text: "Revisá tus últimos recibos y tu fondo. Desde julio de 2026 el super se paga con cada sueldo, así que debería llegar poco después de tu último turno.",
              },
              {
                title: "Guardá tus datos",
                text: "Nombre de cada fondo y número de miembro, tu tax file number, pasaporte y visa. Si podés, dejá abierta una cuenta bancaria australiana, o tené lista una del exterior.",
              },
            ],
          },
          {
            type: "h2",
            text: "Dos formas de pedirlo",
          },
          {
            type: "table",
            headers: ["", "Online (sistema DASP)", "Formulario en papel"],
            rows: [
              ["Dónde", "En la web de la ATO", "El formulario NAT 7204 de la ATO o el formulario DASP de tu fondo, enviado a cada fondo"],
              ["Cuándo", "Lo podés empezar en Australia y enviarlo cuando ya te fuiste", "Después de irte"],
              [
                "Documentos",
                "Pasaporte, visa y datos del fondo; el fondo igual puede pedir copias certificadas",
                "Copias certificadas de los documentos que pide el formulario",
              ],
              ["Un pedido para", "Todos tus fondos juntos", "Un formulario por fondo"],
            ],
          },
          {
            type: "h2",
            text: "Online, paso a paso",
          },
          {
            type: "steps",
            items: [
              {
                title: "Entrá al sistema DASP",
                text: "Abrí el [sistema online del DASP](https://applicant.tr.super.ato.gov.au/applicants/default.aspx?pid=1) en la web de la ATO. Es gratis y no necesitás un agente.",
              },
              {
                title: "Empezá un pedido nuevo",
                text: "Completá tus datos personales, de pasaporte y de visa. Anotalos tal cual los escribiste: te los pide iguales cada vez que volvés a entrar. El tax file number es opcional, pero con él el sistema encuentra tus cuentas solo.",
              },
              {
                title: "Agregá cada fondo",
                text: "Fijate que estén todos los fondos que tuviste. Si falta alguno, necesitás su nombre y tu número de miembro. Podés guardar el pedido y terminarlo más tarde.",
              },
              {
                title: "Salí de Australia y esperá a que termine la visa",
                text: "Podés dejar todo listo antes de volar, pero recién te deja enviarlo cuando ya te fuiste y la visa no está activa. Si te fuiste y la visa sigue vigente, podés pedirle a Home Affairs que la cancele.",
              },
              {
                title: "Envialo y revisá tu correo",
                text: "La ATO confirma el estado de tu visa con Home Affairs y cada fondo hace su propio pago. El plazo estándar es de 28 días desde que el pedido está completo. El fondo puede pedirte copias certificadas de tu documento, y cualquier cambio después de enviarlo se habla con el fondo.",
              },
            ],
          },
          {
            type: "h2",
            text: "En papel, paso a paso",
          },
          {
            type: "steps",
            items: [
              {
                title: "Escribile a tu fondo",
                text: "Contales que te fuiste de Australia, que tenías una visa Working Holiday y que querés pedir el DASP. Preguntá qué formulario usan, qué documentos necesitan y a dónde se mandan.",
              },
              {
                title: "Completá el formulario",
                text: "Puede ser el del propio fondo o el [NAT 7204](https://www.ato.gov.au/forms-and-instructions/departing-australia-super-payment-application/completing-this-form) de la ATO. Va uno por fondo.",
              },
              {
                title: "Sumá las copias certificadas",
                text: "Más abajo está quién las puede firmar. Es más fácil hacerlas antes de irte de Australia.",
              },
              {
                title: "Mandalo al fondo, no a la ATO",
                text: "La ATO solo recibe en papel los pedidos del super que ya tiene ella, y ese es otro formulario: el NAT 74880.",
              },
            ],
          },
          {
            type: "p",
            text: "Las **copias certificadas** las tiene que firmar alguien autorizado. En Australia, por ejemplo, un médico, un abogado (barrister) o un juez; fuera de Australia, el personal de una embajada o consulado australiano. El formulario dice exactamente quién puede certificar.",
          },
          {
            type: "h2",
            text: "Cómo lo hice yo",
          },
          {
            type: "p",
            text: "Esto es solo mi caso. No usé el sistema online: mi fondo, **Hostplus**, me mandó su propio formulario, el \"Hostplus Departing Australia Superannuation Payment (DASP) application\". Lo imprimí, lo completé y se lo devolví con mis documentos. Un tiempo después me pidieron algunas **verificaciones extra** para confirmar mi identidad. Mandé lo que me pidieron y el dinero llegó. Tarda más que hacerlo online, pero funciona bien. Si vas por el papel, preguntale a tu fondo cómo lo maneja: cada fondo tiene su propio proceso, algunos mandan su formulario y otros usan el NAT 7204 de la ATO. Guardá copia de todo lo que mandás y revisá tu correo, también la carpeta de spam.",
          },
          {
            type: "h2",
            text: "Si tu super pasó a la ATO",
          },
          {
            type: "p",
            text: "Si no lo reclamás, tu fondo puede pasar tu super a la ATO **seis meses** después de que te fuiste y terminó tu visa. No se pierde: lo pedís a la ATO en lugar del fondo, con el mismo sistema online o en papel.",
          },
          {
            type: "ul",
            items: [
              "**Formulario en papel:** [descargar el NAT 74880 (PDF)](https://www.ato.gov.au/api/public/content/c1c575c9-d553-475b-901a-548a4759a6f9_831b2175_954d_4fcf_88ae_28ede02fee95_pdf), \"Application for payment of ATO-held superannuation money\". Se manda directo a la ATO y no tiene costo.",
              "Si el PDF no abre, bajalo desde la [página del formulario en la web de la ATO](https://www.ato.gov.au/forms-and-instructions/superannuation-application-for-payment-of-ato-held-super).",
            ],
          },
          {
            type: "p",
            text: "Orary suma el super de tus recibos por empleador y en la página de la visa Working Holiday muestra una estimación de lo que te devolvería el DASP, para que sepas qué esperar antes de pedirlo.",
          },
          {
            type: "cta",
            text: "Mirá cuánto super juntaste y cuánto te devolverían.",
            label: "Empezá gratis",
            to: "/register",
          },
          {
            type: "sources",
            title: "Fuentes",
            items: [
              {
                label: "ATO — Departing Australia superannuation payment (DASP)",
                url: "https://www.ato.gov.au/dasp",
              },
              {
                label: "ATO — DASP application (NAT 7204): completing the form",
                url: "https://www.ato.gov.au/forms-and-instructions/departing-australia-super-payment-application/completing-this-form",
              },
              {
                label: "ATO — Application for payment of ATO-held super (NAT 74880)",
                url: "https://www.ato.gov.au/forms-and-instructions/superannuation-application-for-payment-of-ato-held-super",
              },
              {
                label: "ATO — Transferring or consolidating your super",
                url: "https://www.ato.gov.au/individuals-and-families/super-for-individuals-and-families/super/growing-and-keeping-track-of-your-super/keeping-track-of-your-super/transferring-or-consolidating-your-super",
              },
              {
                label: "ATO — DASP withholding rates",
                url: "https://www.ato.gov.au/tax-and-super-professionals/for-superannuation-professionals/apra-regulated-funds/paying-benefits/departing-australia-superannuation-payment/dasp-withholding-and-reporting",
              },
            ],
          },
          {
            type: "note",
            text: "Revisado el 27 de diciembre de 2026. Información general, no asesoramiento impositivo ni financiero: confirmá las reglas vigentes en ato.gov.au/dasp o con tu fondo.",
          },
        ],
      },
      fr: {
        title: "Récupérer ta super en quittant l'Australie : le DASP en Working Holiday",
        description: "Quand ton visa Working Holiday prend fin et que tu quittes l'Australie, tu peux récupérer ta super avec le DASP. Combien tu touches vraiment (environ 35 %), les options en ligne et papier, les documents et ce qui t'attend ensuite.",
        content: [
          {
            type: "p",
            text: "Toute la super que tes employeurs ont versée pendant ton séjour en Australie n'a pas à y rester. Une fois ton visa terminé et l'Australie quittée, tu peux la demander avec le **Departing Australia Superannuation Payment (DASP)**. Ce n'est pas le montant total, et la démarche demande un peu de patience, mais c'est ton argent et ça vaut le coup.",
          },
          {
            type: "h2",
            text: "Qui peut la demander",
          },
          {
            type: "ul",
            items: [
              "Tu avais un **visa temporaire**, comme le Working Holiday 417 ou 462.",
              "Ce visa a **pris fin** (expiré ou annulé) et tu as **quitté l'Australie**.",
              "Tu n'es ni citoyen australien ou néo-zélandais, ni résident permanent.",
            ],
          },
          {
            type: "p",
            text: "Si tu reviens avec un autre visa avant de la demander, tu dois attendre que celui-ci prenne fin aussi. Si tu prépares un autre visa australien, réfléchis bien avant de faire la demande.",
          },
          {
            type: "h2",
            text: "Combien tu récupères : environ 35 %",
          },
          {
            type: "p",
            text: "Le DASP est imposé, et les working holiday makers paient le taux le plus élevé : **65 %** sur la part imposable de la super gagnée avec un visa 417 ou 462. Tu récupères donc environ **35 %**, moins les frais prélevés par le fonds. L'impôt est définitif : il ne passe pas dans la déclaration d'impôts et ne se récupère pas.",
          },
          {
            type: "table",
            headers: ["Exemple", "Montant"],
            rows: [
              ["Super sur ton fonds", "5 000 $"],
              ["Impôt du DASP (65 %)", "−3 250 $"],
              ["Ce que tu reçois", "≈ 1 750 $"],
            ],
          },
          {
            type: "note",
            text: "Tu entendras souvent qu'« on te rend 30 % ». Avec le taux de 65 %, c'est plutôt 35 % du solde ; le chiffre réel est un peu plus bas une fois les frais et les assurances du fonds déduits.",
          },
          {
            type: "h2",
            text: "Par où commencer : à qui s'adresser ?",
          },
          {
            type: "p",
            text: "Le DASP n'est pas un bureau que tu appelles : c'est le nom du paiement. L'argent est chez ton fonds de super, ou à l'ATO (le fisc australien) si le fonds le lui a déjà transféré. La première étape est donc de savoir **où se trouve ta super**, sur myGov ou en demandant à tes fonds. Ensuite :",
          },
          {
            type: "ul",
            items: [
              "**Elle est dans un ou plusieurs fonds :** fais la demande sur le [système DASP en ligne](https://applicant.tr.super.ato.gov.au/applicants/default.aspx?pid=1) de l'ATO, qui la transmet à chaque fonds. Si tu préfères le papier, écris à ton fonds et demande son formulaire DASP.",
              "**L'ATO l'a déjà :** utilise le même système en ligne, ou envoie à l'ATO le formulaire papier [NAT 74880 (PDF)](https://www.ato.gov.au/api/public/content/c1c575c9-d553-475b-901a-548a4759a6f9_831b2175_954d_4fcf_88ae_28ede02fee95_pdf).",
              "**Tu ne sais pas :** commence par le système en ligne. Si tu donnes ton tax file number, il cherche tes comptes et te les affiche.",
            ],
          },
          {
            type: "h2",
            text: "Avant de quitter l'Australie",
          },
          {
            type: "steps",
            items: [
              {
                title: "Retrouve tous tes fonds",
                text: "Sur myGov (services en ligne de l'ATO), tu vois tous les comptes de super à ton nom, y compris ceux ouverts par des jobs que tu avais oubliés.",
              },
              {
                title: "Regroupe-les (facultatif)",
                text: "Moins de comptes, c'est moins de frais et moins de formulaires. Va sur **myGov → Australian Taxation Office → Super → Manage → Transfer super** et choisis le compte à fermer et celui que tu gardes. L'option n'apparaît que si tu as plus d'un compte transférable. Tout le solde est transféré, en général en 3 jours environ. Avant, vérifie si le compte à fermer comprend une assurance que tu perdrais et, si tu travailles encore, donne à ton employeur les infos de celui que tu gardes. Si tu fais la demande en ligne, tu peux sauter cette étape : une seule demande couvre tous tes fonds.",
              },
              {
                title: "Vérifie que tout a été versé",
                text: "Regarde tes dernières fiches de paie et ton fonds. Depuis juillet 2026, la super est versée à chaque paie, elle devrait donc arriver peu après ton dernier shift.",
              },
              {
                title: "Garde tes infos",
                text: "Nom de chaque fonds et numéro de membre, ton tax file number, passeport et visa. Si tu peux, garde un compte bancaire australien ouvert, ou prépare un compte à l'étranger.",
              },
            ],
          },
          {
            type: "h2",
            text: "Deux façons de faire la demande",
          },
          {
            type: "table",
            headers: ["", "En ligne (système DASP)", "Formulaire papier"],
            rows: [
              ["Où", "Sur le site de l'ATO", "Le formulaire NAT 7204 de l'ATO ou le formulaire DASP de ton fonds, envoyé à chaque fonds"],
              ["Quand", "Tu peux la commencer en Australie et l'envoyer une fois parti", "Après ton départ"],
              [
                "Documents",
                "Passeport, visa et infos du fonds ; le fonds peut quand même demander des copies certifiées",
                "Copies certifiées des documents listés sur le formulaire",
              ],
              ["Une demande pour", "Tous tes fonds d'un coup", "Un formulaire par fonds"],
            ],
          },
          {
            type: "h2",
            text: "En ligne, étape par étape",
          },
          {
            type: "steps",
            items: [
              {
                title: "Ouvre le système DASP",
                text: "Va sur le [système DASP en ligne](https://applicant.tr.super.ato.gov.au/applicants/default.aspx?pid=1) de l'ATO. C'est gratuit et tu n'as pas besoin d'un agent.",
              },
              {
                title: "Commence une nouvelle demande",
                text: "Remplis tes informations personnelles, de passeport et de visa. Note-les exactement comme tu les as saisies : il faut les mêmes à chaque connexion. Le tax file number est facultatif, mais avec lui le système trouve tes comptes tout seul.",
              },
              {
                title: "Ajoute chaque fonds",
                text: "Vérifie que tous tes fonds sont là. S'il en manque un, il te faut son nom et ton numéro de membre. Tu peux enregistrer la demande et la finir plus tard.",
              },
              {
                title: "Quitte l'Australie et attends la fin du visa",
                text: "Tu peux tout préparer avant de partir, mais l'envoi n'est possible qu'une fois l'Australie quittée et le visa terminé. Si tu es parti et que le visa court encore, tu peux demander à Home Affairs de l'annuler.",
              },
              {
                title: "Envoie et surveille tes e-mails",
                text: "L'ATO vérifie ton visa auprès de Home Affairs et chaque fonds fait son propre paiement. Le délai standard est de 28 jours à partir d'une demande complète. Le fonds peut demander des copies certifiées de ta pièce d'identité, et toute modification après l'envoi se règle avec lui.",
              },
            ],
          },
          {
            type: "h2",
            text: "Sur papier, étape par étape",
          },
          {
            type: "steps",
            items: [
              {
                title: "Écris à ton fonds",
                text: "Explique que tu as quitté l'Australie, que tu avais un visa Working Holiday et que tu veux demander le DASP. Demande quel formulaire ils utilisent, quels documents il faut et où les envoyer.",
              },
              {
                title: "Remplis le formulaire",
                text: "C'est celui du fonds ou le [NAT 7204](https://www.ato.gov.au/forms-and-instructions/departing-australia-super-payment-application/completing-this-form) de l'ATO. Un par fonds.",
              },
              {
                title: "Joins les copies certifiées",
                text: "Tu verras plus bas qui peut les signer. C'est plus simple de les faire avant de quitter l'Australie.",
              },
              {
                title: "Envoie-le au fonds, pas à l'ATO",
                text: "L'ATO ne prend sur papier que les demandes pour la super qu'elle détient déjà, et c'est un autre formulaire : le NAT 74880.",
              },
            ],
          },
          {
            type: "p",
            text: "Les **copies certifiées** doivent être signées par une personne habilitée. En Australie, par exemple un médecin, un avocat (barrister) ou un juge ; hors d'Australie, le personnel d'une ambassade ou d'un consulat australien. Le formulaire indique précisément qui peut certifier.",
          },
          {
            type: "h2",
            text: "Comment je l'ai fait",
          },
          {
            type: "p",
            text: "Ce n'est que mon cas. Je n'ai pas utilisé le système en ligne : mon fonds, **Hostplus**, m'a envoyé son propre formulaire, la « Hostplus Departing Australia Superannuation Payment (DASP) application ». Je l'ai imprimé, rempli et renvoyé avec mes documents. Quelque temps après, on m'a demandé quelques **vérifications supplémentaires** pour confirmer mon identité. J'ai envoyé ce qu'on me demandait, et l'argent est arrivé. C'est plus long qu'en ligne, mais ça marche bien. Si tu passes par le papier, demande à ton fonds comment il procède : chaque fonds a sa propre démarche, certains envoient leur formulaire et d'autres prennent le NAT 7204 de l'ATO. Garde une copie de tout ce que tu envoies et surveille tes e-mails, spams compris.",
          },
          {
            type: "h2",
            text: "Si ta super est passée à l'ATO",
          },
          {
            type: "p",
            text: "Si tu ne la réclames pas, ton fonds peut transférer ta super à l'ATO **six mois** après ton départ et la fin de ton visa. Elle n'est pas perdue : tu la demandes à l'ATO au lieu du fonds, avec le même système en ligne ou sur papier.",
          },
          {
            type: "ul",
            items: [
              "**Formulaire papier :** [télécharger le NAT 74880 (PDF)](https://www.ato.gov.au/api/public/content/c1c575c9-d553-475b-901a-548a4759a6f9_831b2175_954d_4fcf_88ae_28ede02fee95_pdf), « Application for payment of ATO-held superannuation money ». Il s'envoie directement à l'ATO et c'est gratuit.",
              "Si le PDF ne s'ouvre pas, prends-le sur la [page du formulaire sur le site de l'ATO](https://www.ato.gov.au/forms-and-instructions/superannuation-application-for-payment-of-ato-held-super).",
            ],
          },
          {
            type: "p",
            text: "Orary additionne la super de tes fiches de paie par employeur et, sur la page du visa Working Holiday, affiche une estimation de ce que le DASP te rendrait, pour que tu saches à quoi t'attendre avant de faire la demande.",
          },
          {
            type: "cta",
            text: "Vois combien de super tu as accumulé, et combien on te rendrait.",
            label: "Commence gratuitement",
            to: "/register",
          },
          {
            type: "sources",
            title: "Sources",
            items: [
              {
                label: "ATO — Departing Australia superannuation payment (DASP)",
                url: "https://www.ato.gov.au/dasp",
              },
              {
                label: "ATO — DASP application (NAT 7204): completing the form",
                url: "https://www.ato.gov.au/forms-and-instructions/departing-australia-super-payment-application/completing-this-form",
              },
              {
                label: "ATO — Application for payment of ATO-held super (NAT 74880)",
                url: "https://www.ato.gov.au/forms-and-instructions/superannuation-application-for-payment-of-ato-held-super",
              },
              {
                label: "ATO — Transferring or consolidating your super",
                url: "https://www.ato.gov.au/individuals-and-families/super-for-individuals-and-families/super/growing-and-keeping-track-of-your-super/keeping-track-of-your-super/transferring-or-consolidating-your-super",
              },
              {
                label: "ATO — DASP withholding rates",
                url: "https://www.ato.gov.au/tax-and-super-professionals/for-superannuation-professionals/apra-regulated-funds/paying-benefits/departing-australia-superannuation-payment/dasp-withholding-and-reporting",
              },
            ],
          },
          {
            type: "note",
            text: "Vérifié le 27 décembre 2026. Information générale, pas un conseil fiscal ou financier : vérifie les règles en vigueur sur ato.gov.au/dasp ou auprès de ton fonds.",
          },
        ],
      },
    },
  },
  {
    slug: 'working-holiday-visa-ballot-second-third-year',
    title: 'Second and Third Working Holiday Visas in 2027: 120 Days, Registration and the Ballot',
    description:
      'From 1 March 2027 a second Working Holiday visa needs 120 days of specified work and an invitation. Who can still apply with 88 days, how registration works and what to do now.',
    date: '2026-11-11',
    updated: '2026-12-28',
    readingTime: 7,
    topic: 'visa',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "The second and third year changes are no longer just an announcement. They're law, registration is already open, and the work you need for a second visa goes up from **88 to 120 days** on 1 March 2027. Here's what changes, who still gets the old rules, and what to do depending on where you are with your days.",
      },
      { type: 'h2', text: 'What changes' },
      {
        type: 'table',
        headers: ['', 'Until 28 February 2027', 'From 1 March 2027'],
        rows: [
          ['Specified work for a 2nd visa', '88 days (about 3 months)', '120 days (about 4 months)'],
          ['Specified work for a 3rd visa', '6 months (179 days)', '6 months (179 days), no change'],
          ['How you apply', 'Lodge directly in ImmiAccount', 'Register, get invited, then lodge'],
        ],
      },
      {
        type: 'p',
        text: 'It applies to both the **417** (Working Holiday) and the **462** (Work and Holiday). How days are counted stays the same: a full-time week still counts as 7 days, and part-time days count in proportion. In the words of Home Affairs, the 120 days are calendar days of specified work, not a number of shifts, so part-time or irregular hours take longer.',
      },
      { type: 'h2', text: 'Who can still use 88 days' },
      {
        type: 'p',
        text: 'There is a transition. If you **finish your 88 days and lodge a valid application by 28 February 2027**, you apply under the current rules: no registration, no invitation, 88 days. The deadline is for the application, not just the work. Finishing your days on 27 February and lodging in March puts you under the new rules.',
      },
      {
        type: 'note',
        text: "Days you work before 1 March 2027 still count. If you don't make the transition, everything you've done so far counts toward the 120.",
      },
      {
        type: 'p',
        text: "**Will you make it?** Take 88 and subtract the days you already have. Each calendar day adds one at most, so if the result is more than the days left until 28 February, the 88-day route is closed to you: aim for 120. On 10 January, for example, there are 50 days left counting that one, so you need at least 38 done.",
      },
      {
        type: 'note',
        text: "The deadline is an Australian date. Home Affairs publishes the day, not the hour, so to be safe count it in Canberra time: 28 February ends there when it's 12:59 pm in the UK, 1:59 pm in France and Spain, and 9:59 am in Argentina and Chile. If you apply from overseas, don't leave it for that day.",
      },
      { type: 'h2', text: 'How registration and invitations work' },
      {
        type: 'steps',
        items: [
          { title: 'Register', text: 'Registration for second and third visas opened on 1 December 2026, from inside or outside Australia. You can register before you finish your specified work.' },
          { title: 'Wait for a selection round', text: 'Home Affairs picks registrants at random in monthly rounds. The first two are on 18 January and 15 February 2027; the March to June dates are still to be confirmed. If you are not picked, your registration stays in the next rounds until 30 June 2027. After that you have to register again from 1 July.' },
          { title: 'Get invited', text: 'An invitation (the "Next Year Regional Work Guarantee") gives you 12 months to apply. You can only lodge once your specified work is done, so the 120 days have to be finished within that time. If you are invited in January or February 2027, you can only lodge from 1 March 2027.' },
          { title: 'Lodge your application', text: 'Apply in ImmiAccount with your evidence. You must be in the same place (in Australia or overseas) when you lodge and when the visa is granted. Being invited does not guarantee the visa.' },
        ],
      },
      {
        type: 'note',
        text: "Registering or being invited doesn't extend your current visa or give you a bridging visa. If your visa ends before you can apply, you have to leave Australia. You can still be picked and invited once you're overseas.",
      },
      {
        type: 'p',
        text: "**Check when your current visa ends before you plan your days.** The work for a second visa has to be done during your first one, and the work for a third during your second. If the visa ends before you reach the total, you can't finish the missing days afterwards.",
      },
      { type: 'h2', text: 'What to do now' },
      {
        type: 'ul',
        items: [
          '**You will have 88 days before 28 February 2027:** finish them and lodge before the deadline. It is the simplest path: no registration and no ballot.',
          '**You won\'t make it by 28 February:** register now so you are in the first rounds, and keep working toward 120 days.',
          '**You are planning a third year:** the 6 months don\'t change, but you now need to be picked in a random round. Register early so you are in more rounds.',
          '**UK passport:** you are exempt from registration and still don\'t need specified work for a second or third 417.',
        ],
      },
      {
        type: 'p',
        text: 'Whatever your case, keep your evidence tidy. Payslips, your employer’s letter and bank statements should match each other to the day: more in [how to prove your specified work](/blog/working-holiday-visa-evidence-payslips).',
      },
      { type: 'h2', text: 'What Orary does about it' },
      {
        type: 'p',
        text: "The tracker now counts toward **120 days** for a second visa. If you're going to lodge by 28 February 2027 with 88 days, choose that option in **Settings → Working Holiday Visa** and your goal, finish line and stories switch to 88. On 1 March 2027 everyone moves to 120 automatically.",
      },
      {
        type: 'cta',
        text: 'Count your days from your real shifts and see the exact day you reach 120.',
        label: 'Start tracking free',
        to: '/register',
      },
      { type: 'h2', text: 'Frequently asked questions' },
      {
        type: 'faq',
        items: [
          { q: 'Is this already law?', a: 'Yes. The regulations are in force, registration opened on 1 December 2026 and the 120-day requirement starts on 1 March 2027.' },
          { q: 'I have 95 days. Do I need 120?', a: 'Only if you lodge on or after 1 March 2027. Lodge a valid application by 28 February 2027 and 88 days are enough.' },
          { q: 'Do the days I already worked count toward 120?', a: 'Yes. Eligible specified work done before 1 March 2027 counts toward the new requirement.' },
          { q: 'Does it change the third visa?', a: 'The 6 months (179 days) stay the same. What changes is that you need to register and be picked in a random round before you can apply.' },
          { q: 'Does it affect my first Working Holiday visa?', a: 'No. Registration and the 120 days are for second and third visas.' },
          { q: 'Can I register before finishing my days?', a: 'Yes. You can register at any time, but you can only lodge the visa once the specified work is complete.' },
        ],
      },
      {
        type: 'sources',
        title: 'Sources',
        items: [
          { label: 'Department of Home Affairs — Changes to Working Holiday Maker visa application rules (subclasses 417 and 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/changes-to-whm-visa-application-rules-subclasses-417-462' },
          { label: 'Department of Home Affairs — Changes to Working Holiday Maker visa application rules (news, December 2026)', url: 'https://www.homeaffairs.gov.au/News-subsite/Pages/2026-Dec/changes-to-working-holiday-maker-visa-application-rules-subclasses-417-and-462.aspx' },
          { label: 'Department of Home Affairs — Specified work for the Working Holiday visa (subclass 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-work' },
          { label: 'Department of Home Affairs — Specified work for the Work and Holiday visa (subclass 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work' },
        ],
      },
      {
        type: 'note',
        text: 'Last checked 28 December 2026. This is general information, not migration advice. Confirm on immi.homeaffairs.gov.au or with a registered migration agent before you make plans.',
      },
    ],
    related: ['second-third-working-holiday-visa-application-guide', 'working-holiday-visa-evidence-payslips', 'subclass-417-vs-462-working-holiday', 'working-holiday-visa-new-zealand-guide'],
    translations: {
      es: {
        title: 'Segunda y tercera Working Holiday Visa en 2027: 120 días, registro y sorteo',
        description:
          'Desde el 1 de marzo de 2027 la segunda Working Holiday Visa pide 120 días de trabajo especificado y una invitación. Quién todavía puede aplicar con 88 días, cómo funciona el registro y qué hacer ahora.',
        content: [
          { type: 'p', text: 'Los cambios de la segunda y tercera visa ya no son solo un anuncio. Son ley, el registro ya está abierto y el trabajo que necesitás para la segunda visa pasa de **88 a 120 días** el 1 de marzo de 2027. Acá va qué cambia, quién todavía entra con las reglas viejas y qué hacer según cómo vengas con tus días.' },
          { type: 'h2', text: 'Qué cambia' },
          {
            type: 'table',
            headers: ['', 'Hasta el 28 de febrero de 2027', 'Desde el 1 de marzo de 2027'],
            rows: [
              ['Trabajo especificado para la 2ª visa', '88 días (unos 3 meses)', '120 días (unos 4 meses)'],
              ['Trabajo especificado para la 3ª visa', '6 meses (179 días)', '6 meses (179 días), sin cambios'],
              ['Cómo se aplica', 'Se presenta directo en ImmiAccount', 'Registro, invitación y después la solicitud'],
            ],
          },
          { type: 'p', text: 'Aplica tanto a la **417** (Working Holiday) como a la **462** (Work and Holiday). La forma de contar los días no cambia: una semana completa sigue contando 7 días y los días part-time cuentan en proporción. Como lo dice Home Affairs, los 120 son días calendario de trabajo especificado, no una cantidad de turnos, así que con horarios part-time o irregulares lleva más tiempo.' },
          { type: 'h2', text: 'Quién todavía puede usar 88 días' },
          { type: 'p', text: 'Hay una transición. Si **terminás tus 88 días y presentás una solicitud válida hasta el 28 de febrero de 2027**, aplicás con las reglas actuales: sin registro, sin invitación, con 88 días. La fecha límite es para la solicitud, no solo para el trabajo. Si terminás tus días el 27 de febrero y presentás en marzo, entrás con las reglas nuevas.' },
          { type: 'note', text: 'Los días que trabajes antes del 1 de marzo de 2027 siguen contando. Si no llegás a la transición, todo lo que hiciste hasta ahora suma para los 120.' },
          { type: 'p', text: '**¿Llegás?** Restale a 88 los días que ya tenés. Cada día calendario suma uno como máximo, así que si el resultado es mayor que los días que quedan hasta el 28 de febrero, la opción de los 88 ya no es para vos: apuntá a los 120. Por ejemplo, el 10 de enero quedan 50 días contando ese, así que necesitás tener al menos 38 hechos.' },
          { type: 'note', text: 'La fecha límite es la de Australia. Home Affairs publica el día, no la hora, así que para ir a lo seguro contala con la hora de Canberra: allá el 28 de febrero termina cuando son las 09:59 en Argentina y Chile, y las 13:59 en España. Si presentás desde afuera, no lo dejes para ese día.' },
          { type: 'h2', text: 'Cómo funcionan el registro y las invitaciones' },
          {
            type: 'steps',
            items: [
              { title: 'Registrate', text: 'El registro para la segunda y tercera visa abrió el 1 de diciembre de 2026, desde dentro o fuera de Australia. Te podés registrar antes de terminar tu trabajo especificado.' },
              { title: 'Esperá una ronda de selección', text: 'Home Affairs elige a los registrados al azar en rondas mensuales. Las dos primeras son el 18 de enero y el 15 de febrero de 2027; las fechas de marzo a junio están por confirmarse. Si no salís elegido, tu registro sigue en las próximas rondas hasta el 30 de junio de 2027. Después tenés que registrarte de nuevo desde el 1 de julio.' },
              { title: 'Recibí la invitación', text: 'La invitación (la "Next Year Regional Work Guarantee") te da 12 meses para aplicar. Solo podés presentar cuando terminaste el trabajo especificado, así que los 120 días tienen que estar hechos dentro de ese plazo. Si te invitan en enero o febrero de 2027, recién podés presentar desde el 1 de marzo de 2027.' },
              { title: 'Presentá la solicitud', text: 'Aplicá en ImmiAccount con tu evidencia. Tenés que estar en el mismo lugar (en Australia o afuera) cuando presentás y cuando te otorgan la visa. La invitación no te garantiza la visa.' },
            ],
          },
          { type: 'note', text: 'Registrarte o recibir la invitación no extiende tu visa actual ni te da una bridging visa. Si tu visa vence antes de poder aplicar, tenés que salir de Australia. Igual te pueden elegir e invitar estando afuera.' },
          { type: 'p', text: '**Fijate cuándo vence tu visa actual antes de planear tus días.** El trabajo para la segunda visa se hace durante la primera, y el de la tercera durante la segunda. Si la visa vence antes de que llegues al total, los días que faltan no se pueden completar después.' },
          { type: 'h2', text: 'Qué hacer ahora' },
          { type: 'ul', items: [
            '**Vas a tener 88 días antes del 28 de febrero de 2027:** terminalos y presentá antes de esa fecha. Es el camino más simple: sin registro y sin sorteo.',
            '**No llegás al 28 de febrero:** registrate ya para entrar en las primeras rondas y seguí trabajando hacia los 120 días.',
            '**Pensás en un tercer año:** los 6 meses no cambian, pero ahora tenés que salir elegido en una ronda al azar. Registrate temprano para entrar en más rondas.',
            '**Pasaporte del Reino Unido:** estás exento del registro y seguís sin necesitar trabajo especificado para la segunda o tercera 417.',
          ] },
          { type: 'p', text: 'En cualquier caso, tené tu evidencia en orden. Payslips, carta del empleador y extractos bancarios tienen que coincidir entre sí al día: más en [cómo probar tu trabajo especificado](/es/blog/working-holiday-visa-evidence-payslips).' },
          { type: 'h2', text: 'Qué hace Orary' },
          { type: 'p', text: 'El tracker ahora cuenta hacia **120 días** para la segunda visa. Si vas a presentar hasta el 28 de febrero de 2027 con 88 días, elegí esa opción en **Ajustes → Working Holiday Visa** y tu meta, tu línea de meta y tus historias pasan a 88. El 1 de marzo de 2027 todos pasan a 120 automáticamente.' },
          { type: 'cta', text: 'Contá tus días a partir de tus turnos reales y mirá el día exacto en que llegás a 120.', label: 'Empezá gratis', to: '/register' },
          { type: 'h2', text: 'Preguntas frecuentes' },
          { type: 'faq', items: [
            { q: '¿Esto ya es ley?', a: 'Sí. Las regulaciones están vigentes, el registro abrió el 1 de diciembre de 2026 y el requisito de 120 días empieza el 1 de marzo de 2027.' },
            { q: 'Tengo 95 días. ¿Necesito 120?', a: 'Solo si presentás el 1 de marzo de 2027 o después. Si presentás una solicitud válida hasta el 28 de febrero de 2027, con 88 días alcanza.' },
            { q: '¿Los días que ya trabajé cuentan para los 120?', a: 'Sí. El trabajo especificado válido hecho antes del 1 de marzo de 2027 cuenta para el requisito nuevo.' },
            { q: '¿Cambia algo para la tercera visa?', a: 'Los 6 meses (179 días) siguen igual. Lo que cambia es que tenés que registrarte y salir elegido en una ronda al azar antes de aplicar.' },
            { q: '¿Afecta mi primera Working Holiday Visa?', a: 'No. El registro y los 120 días son para la segunda y la tercera visa.' },
            { q: '¿Me puedo registrar antes de terminar mis días?', a: 'Sí. Te podés registrar en cualquier momento, pero solo podés presentar la visa cuando terminaste el trabajo especificado.' },
          ] },
          {
            type: 'sources',
            title: 'Fuentes',
            items: [
              { label: 'Department of Home Affairs — Cambios en las reglas de solicitud de la Working Holiday Maker (subclases 417 y 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/changes-to-whm-visa-application-rules-subclasses-417-462' },
              { label: 'Department of Home Affairs — Cambios en las reglas de solicitud (noticia, diciembre de 2026)', url: 'https://www.homeaffairs.gov.au/News-subsite/Pages/2026-Dec/changes-to-working-holiday-maker-visa-application-rules-subclasses-417-and-462.aspx' },
              { label: 'Department of Home Affairs — Trabajo especificado para la Working Holiday visa (subclase 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-work' },
              { label: 'Department of Home Affairs — Trabajo especificado para la Work and Holiday visa (subclase 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work' },
            ],
          },
          { type: 'note', text: 'Revisado por última vez el 28 de diciembre de 2026. Esto es información general, no asesoramiento migratorio. Confirmá en immi.homeaffairs.gov.au o con un agente de migración registrado antes de hacer planes.' },
        ],
      },
      fr: {
        title: 'Deuxième et troisième visas Working Holiday en 2027 : 120 jours, inscription et tirage au sort',
        description:
          "À partir du 1er mars 2027, un deuxième visa Working Holiday demande 120 jours de travail spécifié et une invitation. Qui peut encore déposer avec 88 jours, comment marche l'inscription et quoi faire maintenant.",
        content: [
          { type: 'p', text: "Les changements des deuxième et troisième années ne sont plus une simple annonce. C'est la loi, l'inscription est déjà ouverte, et le travail exigé pour un deuxième visa passe de **88 à 120 jours** le 1er mars 2027. Voici ce qui change, qui garde les anciennes règles, et quoi faire selon où tu en es de tes jours." },
          { type: 'h2', text: 'Ce qui change' },
          {
            type: 'table',
            headers: ['', "Jusqu'au 28 février 2027", 'À partir du 1er mars 2027'],
            rows: [
              ['Travail spécifié pour un 2e visa', '88 jours (environ 3 mois)', '120 jours (environ 4 mois)'],
              ['Travail spécifié pour un 3e visa', '6 mois (179 jours)', '6 mois (179 jours), sans changement'],
              ['Comment déposer', 'Directement sur ImmiAccount', 'Inscription, invitation, puis dépôt'],
            ],
          },
          { type: 'p', text: "Ça concerne le **417** (Working Holiday) comme le **462** (Work and Holiday). La façon de compter les jours ne change pas : une semaine à temps plein compte toujours 7 jours, et les jours à temps partiel comptent au prorata. Comme le dit Home Affairs, les 120 jours sont des jours calendaires de travail spécifié, pas un nombre de services : à temps partiel ou avec des horaires irréguliers, ça prend plus de temps." },
          { type: 'h2', text: 'Qui peut encore utiliser 88 jours' },
          { type: 'p', text: "Il y a une période de transition. Si tu **termines tes 88 jours et déposes une demande valide avant le 28 février 2027 inclus**, tu passes avec les règles actuelles : pas d'inscription, pas d'invitation, 88 jours. La date limite vaut pour la demande, pas seulement pour le travail. Finir tes jours le 27 février et déposer en mars te fait passer aux nouvelles règles." },
          { type: 'note', text: "Les jours travaillés avant le 1er mars 2027 comptent toujours. Si tu rates la transition, tout ce que tu as fait jusque-là compte pour les 120." },
          { type: 'p', text: "**Tu y arriveras ?** Pars de 88 et enlève les jours que tu as déjà. Chaque jour calendaire en ajoute un au maximum : si le résultat dépasse le nombre de jours restants jusqu'au 28 février, la voie des 88 jours n'est plus possible et il faut viser 120. Par exemple, le 10 janvier il reste 50 jours en comptant celui-là, donc il t'en faut au moins 38 déjà faits." },
          { type: 'note', text: "La date limite est celle de l'Australie. Home Affairs publie le jour, pas l'heure : par prudence, compte en heure de Canberra. Là-bas, le 28 février se termine quand il est 13 h 59 en France et en Belgique. Si tu déposes depuis l'étranger, n'attends pas ce jour-là." },
          { type: 'h2', text: "Comment marchent l'inscription et les invitations" },
          {
            type: 'steps',
            items: [
              { title: "Inscris-toi", text: "L'inscription pour les deuxième et troisième visas est ouverte depuis le 1er décembre 2026, depuis l'Australie ou l'étranger. Tu peux t'inscrire avant d'avoir fini ton travail spécifié." },
              { title: 'Attends un tour de sélection', text: "Home Affairs tire au sort les inscrits chaque mois. Les deux premiers tours ont lieu le 18 janvier et le 15 février 2027 ; les dates de mars à juin restent à confirmer. Si tu n'es pas choisi, ton inscription reste valable pour les tours suivants jusqu'au 30 juin 2027. Ensuite, il faut t'inscrire à nouveau à partir du 1er juillet." },
              { title: "Reçois l'invitation", text: "L'invitation (la « Next Year Regional Work Guarantee ») te donne 12 mois pour déposer. Tu ne peux déposer qu'une fois ton travail spécifié terminé, donc les 120 jours doivent être faits dans ce délai. Si tu es invité en janvier ou février 2027, tu ne peux déposer qu'à partir du 1er mars 2027." },
              { title: 'Dépose ta demande', text: "Dépose sur ImmiAccount avec tes preuves. Tu dois être au même endroit (en Australie ou à l'étranger) au moment du dépôt et de l'octroi du visa. L'invitation ne garantit pas le visa." },
            ],
          },
          { type: 'note', text: "S'inscrire ou être invité ne prolonge pas ton visa actuel et ne donne pas droit à un bridging visa. Si ton visa expire avant que tu puisses déposer, tu dois quitter l'Australie. Tu peux quand même être tiré au sort et invité depuis l'étranger." },
          { type: 'p', text: "**Vérifie quand ton visa actuel expire avant de planifier tes jours.** Le travail pour le deuxième visa se fait pendant le premier, et celui du troisième pendant le deuxième. Si ton visa expire avant d'atteindre le total, tu ne peux pas compléter les jours manquants après." },
          { type: 'h2', text: 'Quoi faire maintenant' },
          { type: 'ul', items: [
            "**Tu auras 88 jours avant le 28 février 2027 :** termine-les et dépose avant la date limite. C'est le plus simple : pas d'inscription, pas de tirage.",
            "**Tu n'y arriveras pas avant le 28 février :** inscris-toi maintenant pour être dans les premiers tours et continue vers 120 jours.",
            "**Tu vises une troisième année :** les 6 mois ne changent pas, mais il faut maintenant être tiré au sort. Inscris-toi tôt pour participer à plus de tours.",
            "**Passeport britannique :** tu es exempté de l'inscription et tu n'as toujours pas besoin de travail spécifié pour un deuxième ou troisième 417.",
          ] },
          { type: 'p', text: "Dans tous les cas, garde des preuves impeccables. Fiches de paie, lettre de l’employeur et relevés bancaires doivent concorder au jour près : plus de détails dans [comment prouver ton travail spécifié](/fr/blog/working-holiday-visa-evidence-payslips)." },
          { type: 'h2', text: 'Ce que fait Orary' },
          { type: 'p', text: "Le suivi compte désormais vers **120 jours** pour un deuxième visa. Si tu vas déposer avant le 28 février 2027 avec 88 jours, choisis cette option dans **Paramètres → Working Holiday Visa** : ton objectif, ta ligne d'arrivée et tes stories passent à 88. Le 1er mars 2027, tout le monde passe à 120 automatiquement." },
          { type: 'cta', text: 'Compte tes jours à partir de tes vrais services et vois le jour exact où tu atteins 120.', label: 'Commence gratuitement', to: '/register' },
          { type: 'h2', text: 'Questions fréquentes' },
          { type: 'faq', items: [
            { q: "C'est déjà la loi ?", a: "Oui. Les règlements sont en vigueur, l'inscription est ouverte depuis le 1er décembre 2026 et l'exigence de 120 jours commence le 1er mars 2027." },
            { q: "J'ai 95 jours. Il m'en faut 120 ?", a: "Seulement si tu déposes le 1er mars 2027 ou après. Dépose une demande valide avant le 28 février 2027 inclus et 88 jours suffisent." },
            { q: "Les jours déjà faits comptent pour les 120 ?", a: "Oui. Le travail spécifié éligible effectué avant le 1er mars 2027 compte pour la nouvelle exigence." },
            { q: 'Ça change quelque chose pour le troisième visa ?', a: "Les 6 mois (179 jours) restent les mêmes. Ce qui change, c'est qu'il faut s'inscrire et être tiré au sort avant de déposer." },
            { q: 'Ça touche mon premier visa Working Holiday ?', a: "Non. L'inscription et les 120 jours concernent les deuxième et troisième visas." },
            { q: "Je peux m'inscrire avant d'avoir fini mes jours ?", a: "Oui. Tu peux t'inscrire à tout moment, mais tu ne peux déposer le visa qu'une fois le travail spécifié terminé." },
          ] },
          {
            type: 'sources',
            title: 'Sources',
            items: [
              { label: 'Department of Home Affairs — Changements des règles de demande Working Holiday Maker (sous-classes 417 et 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/changes-to-whm-visa-application-rules-subclasses-417-462' },
              { label: 'Department of Home Affairs — Changements des règles de demande (actualité, décembre 2026)', url: 'https://www.homeaffairs.gov.au/News-subsite/Pages/2026-Dec/changes-to-working-holiday-maker-visa-application-rules-subclasses-417-and-462.aspx' },
              { label: 'Department of Home Affairs — Travail spécifié pour le Working Holiday visa (sous-classe 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-work' },
              { label: 'Department of Home Affairs — Travail spécifié pour le Work and Holiday visa (sous-classe 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work' },
            ],
          },
          { type: 'note', text: "Dernière vérification le 28 décembre 2026. Ceci est une information générale, pas un conseil en immigration. Vérifie sur immi.homeaffairs.gov.au ou auprès d'un agent de migration agréé avant de faire des plans." },
        ],
      },
    },
  },
  {
    slug: 'second-third-working-holiday-visa-application-guide',
    rulesNotice: 'whm2027',
    title: 'How to Apply for Your Second or Third Working Holiday Visa in Australia: A Step-by-Step Guide',
    description:
      'A clear, section-by-section walkthrough of the second- and third-year Working Holiday visa application (subclass 417 and 462) — how many specified-work days each one needs, what to have ready, exactly what to enter in each part of the ImmiAccount form, what it costs and what happens after you submit.',
    date: '2026-06-22',
    updated: '2026-12-28',
    readingTime: 8,
    topic: 'visa',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "You've ground out your specified work, kept every payslip, and now the big one is in front of you: the actual application for your second — or third — year Working Holiday visa. The good news is the form is essentially the same both times. What changes is how many days you have to prove and when you did them. Here's exactly what to put in each section.",
      },
      { type: 'h2', text: 'Second or third year: how many days do you need?' },
      {
        type: 'p',
        text: 'You can extend your Working Holiday stay twice — once to a **second year** and once to a **third year**. You apply with the same online form each time; the difference is the amount of specified work you have to prove and which visa year you completed it in.',
      },
      {
        type: 'table',
        headers: ['', 'Second-year visa', 'Third-year visa'],
        rows: [
          ['Specified work needed', '120 days (88 if you lodge by 28 Feb 2027)', '6 months (around 179 days)'],
          ['When you must complete it', 'During your first-year visa', 'During your second-year visa'],
          ['Visa you link to', 'Your first Working Holiday visa', 'Your second Working Holiday visa'],
        ],
      },
      {
        type: 'p',
        text: 'They’re counted as **normal work days**: a full-time week counts all 7 days, weekend included, while part-time work only counts the days you actually worked. We break that calculation down in our 88-day guide. You also need to be under the age limit (usually 30, or 35 for some countries) when you apply, and hold or have held the relevant earlier visa.',
      },
      {
        type: 'note',
        text: 'UK passport holders no longer need to do specified work for a second or third subclass 417 visa — but you still have to meet the other requirements and apply through the same form.',
      },
      {
        type: 'note',
        text: "Heads up: from 1 March 2027 you need **120 days** for a second visa, and for both second and third visas you must register and be invited before you can apply. Until 28 February 2027 you can still apply exactly as described here, with 88 days, as long as your specified work is done and you lodge by then. Full breakdown in [Second and Third Working Holiday Visas in 2027](/blog/working-holiday-visa-ballot-second-third-year).",
      },
      { type: 'h2', text: 'Step 1: Get your evidence ready' },
      {
        type: 'p',
        text: 'Before you open the form, gather everything that proves your specified work. Immigration wants consistent, matching records — dates, location and hours that line up across every document.',
      },
      {
        type: 'ul',
        items: [
          '**Payslips** for every week of specified work, showing the employer, dates and hours.',
          '**A signed letter from each employer** with your dates, tasks and the postcode where you worked. It does the job Form 1263 used to do: Home Affairs no longer offers that form. [Copy our template](/blog/working-holiday-visa-evidence-payslips).',
          '**Bank statements** showing your wages landing, matching the payslips.',
          '**Payment summary / income statement** (or PAYG details) from your employer(s).',
          'Your **passport** — the same one, or the details of any new one if you renewed.',
          'Your **first visa grant number**, from your original grant letter.',
        ],
      },
      { type: 'h2', text: 'The application, section by section' },
      {
        type: 'p',
        text: "You apply online through ImmiAccount while you're still in Australia — the same process whether it's your second or third year. Here's what each part asks for and exactly what to enter.",
      },
      {
        type: 'steps',
        items: [
          {
            title: 'Create or log into ImmiAccount',
            text: 'Go to **online.immi.gov.au**, create an ImmiAccount (or log into the one you used for your first visa), then choose **New application → Working Holiday** and pick the **same subclass** as your first year — 417 or 462.',
          },
          {
            title: 'Application context',
            text: 'The first questions ask **where you are** and confirm this is a Working Holiday application. Answer honestly — being in Australia is what lets you get a bridging visa to stay lawfully while the application is processed.',
          },
          {
            title: 'Passport & identity details',
            text: 'Enter your passport exactly as printed: number, country, issue and expiry dates, and your name in the same order as the document. If you renewed your passport since your first visa, use the new one and keep the old number handy.',
          },
          {
            title: 'Contact & residential address',
            text: 'Give your current Australian address, email and phone. This is where your grant notification goes — use an email you actually check, not the one from three backpacker hostels ago.',
          },
          {
            title: 'Visa history',
            text: 'Declare your current/previous visa and enter the **grant number of the visa you’re extending from** — your first Working Holiday visa for a second year, or your second visa for a third year. This links the applications and tells the system which year you’re applying for.',
          },
          {
            title: 'Declare your specified work',
            text: 'The section that matters most. For each job, enter the **employer name and ABN**, the **address and postcode** (it must be an [eligible regional postcode](/blog/specified-work-eligible-postcodes-australia)), the **type of work**, and the **exact start and finish dates**. Use the **Add** button to list several employers, and enter the **total days you actually worked — including any paid leave**. Make every detail match your payslips and your employer’s letter, to the day.',
          },
          {
            title: 'Health & character declarations',
            text: 'Answer the standard questions about your health and any criminal history truthfully — a false declaration can get a visa refused or cancelled. Most backpackers won’t need a medical, but you may be asked for a police certificate.',
          },
          {
            title: 'Attach your evidence',
            text: 'Upload the documents from Step 1 — payslips, employer letters, bank statements and your passport photo page. Use clear PDFs or photos, name them sensibly, and leave no gaps in your work dates.',
          },
          {
            title: 'Pay & submit',
            text: 'Pay the application charge by card, review every section once more, and submit. You’ll get a confirmation and, because you applied onshore, usually an automatic **bridging visa** that keeps you lawful while you wait.',
          },
        ],
      },
      { type: 'h2', text: 'What it costs and what happens next' },
      {
        type: 'p',
        text: 'Since 1 July 2026 a second or third Working Holiday visa costs **AUD 1,000** (the first one is AUD 840). You pay it again each time, so the second and third visa are separate payments. After you submit, you’re typically granted a **Bridging Visa A**, which lets you stay and keep working on the same conditions until a decision is made. Many applications are decided within days, though some take longer — the department aims to finish most within a couple of months.',
      },
      {
        type: 'note',
        text: 'Don’t book flights out of Australia until your visa is granted. Leaving while on a Bridging Visa A can affect your status — you’d need a **Bridging Visa B** to leave and re-enter.',
      },
      {
        type: 'note',
        text: 'You can also apply from **outside Australia**, but then you must be offshore when it’s granted and show proof of funds (around **AUD 6,200**). Applying onshore is usually simpler — you get a bridging visa and keep working while you wait. Made a mistake after submitting? Correct it with **Form 1023 (Notification of Incorrect Answers)** in ImmiAccount as soon as you spot it.',
      },
      {
        type: 'p',
        text: 'The single biggest reason these applications stall is messy evidence — dates that don’t match between your payslips, the application form and your employer’s letter. If you logged every shift in Orary, you already have a clean, week-by-week record of hours, dates and employers to copy straight into the specified-work section and to cross-check your uploads against.',
      },
      {
        type: 'cta',
        text: 'Keep a clean record of every shift, so your visa evidence matches to the day.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'This article is general guidance only and not migration advice. Visa requirements, fees and forms change — always confirm current details at immi.homeaffairs.gov.au or with a registered migration agent before you apply.',
      },
    ],
    related: ['working-holiday-visa-evidence-payslips', 'working-holiday-visa-mistakes', 'track-88-days-working-holiday-visa'],
    translations: {
      es: {
        title: 'Cómo solicitar tu segunda o tercera Working Holiday Visa en Australia: guía paso a paso',
        description:
          'Una guía clara, sección por sección, de la solicitud de la Working Holiday Visa de segundo y tercer año (subclase 417 y 462): cuántos días de trabajo especificado necesita cada una, qué tener listo, qué poner exactamente en cada parte del formulario de ImmiAccount, cuánto cuesta y qué pasa después de enviarla.',
        content: [
          {
            type: 'p',
            text: 'Ya te rompiste el lomo con el trabajo especificado, guardaste cada payslip, y ahora tenés enfrente la parte grande: la solicitud real de tu segundo — o tercer — año de Working Holiday Visa. La buena noticia es que el formulario es prácticamente el mismo las dos veces. Lo que cambia es cuántos días tenés que probar y cuándo los hiciste. Acá tenés exactamente qué poner en cada sección.',
          },
          { type: 'h2', text: 'Segundo o tercer año: ¿cuántos días necesitás?' },
          {
            type: 'p',
            text: 'Podés extender tu estadía de Working Holiday dos veces — una a un **segundo año** y otra a un **tercer año**. Solicitás con el mismo formulario online cada vez; la diferencia es la cantidad de trabajo especificado que tenés que probar y en qué año de visa lo completaste.',
          },
          {
            type: 'table',
            headers: ['', 'Visa de 2º año', 'Visa de 3er año'],
            rows: [
              ['Trabajo especificado requerido', '120 días (88 si presentás hasta el 28/2/2027)', '6 meses (unos 179 días)'],
              ['Cuándo lo tenés que completar', 'Durante tu visa de 1er año', 'Durante tu visa de 2º año'],
              ['Visa que vinculás', 'Tu primera Working Holiday Visa', 'Tu segunda Working Holiday Visa'],
            ],
          },
          {
            type: 'p',
            text: 'Se cuentan como **jornadas normales de trabajo**: una semana a tiempo completo cuenta los 7 días, fin de semana incluido, mientras que el part-time solo cuenta los días que realmente trabajaste. Desglosamos ese cálculo en nuestra guía de los 88 días. También tenés que estar por debajo del límite de edad (normalmente 30, o 35 para algunos países) al momento de solicitar, y tener o haber tenido la visa anterior correspondiente.',
          },
          {
            type: 'note',
            text: 'Los titulares de pasaporte del Reino Unido ya no necesitan hacer trabajo especificado para una segunda o tercera visa subclase 417 — pero igual tenés que cumplir los demás requisitos y solicitar con el mismo formulario.',
          },
          {
            type: 'note',
            text: "Ojo: desde el 1 de marzo de 2027 necesitás **120 días** para la segunda visa, y para la segunda y la tercera tenés que registrarte y recibir una invitación antes de aplicar. Hasta el 28 de febrero de 2027 todavía podés aplicar como lo explicamos acá, con 88 días, si terminaste tu trabajo especificado y presentás antes de esa fecha. Todo el detalle en [Segunda y tercera Working Holiday Visa en 2027](/es/blog/working-holiday-visa-ballot-second-third-year).",
          },
          { type: 'h2', text: 'Paso 1: prepará tu evidencia' },
          {
            type: 'p',
            text: 'Antes de abrir el formulario, juntá todo lo que prueba tu trabajo especificado. Inmigración quiere registros consistentes y que coincidan — fechas, lugar y horas que cuadren entre todos los documentos.',
          },
          {
            type: 'ul',
            items: [
              '**Payslips** de cada semana de trabajo especificado, mostrando empleador, fechas y horas.',
              '**Una carta firmada por cada empleador** con tus fechas, tareas y el código postal donde trabajaste. Cumple la función del Form 1263, que Home Affairs ya no ofrece. [Copiá nuestro modelo](/es/blog/working-holiday-visa-evidence-payslips).',
              '**Extractos bancarios** que muestren el ingreso de tu sueldo, coincidiendo con los payslips.',
              '**Payment summary / income statement** (o datos PAYG) de tu(s) empleador(es).',
              'Tu **pasaporte** — el mismo, o los datos del nuevo si lo renovaste.',
              'Tu **número de grant de la primera visa**, que está en tu carta de aprobación original.',
            ],
          },
          { type: 'h2', text: 'La solicitud, sección por sección' },
          {
            type: 'p',
            text: 'Solicitás online a través de ImmiAccount mientras estás en Australia — el mismo proceso ya sea tu segundo o tercer año. Acá tenés qué pide cada parte y exactamente qué poner.',
          },
          {
            type: 'steps',
            items: [
              {
                title: 'Creá o ingresá a ImmiAccount',
                text: 'Entrá a **online.immi.gov.au**, creá una ImmiAccount (o ingresá a la que usaste para tu primera visa), elegí **New application → Working Holiday** y seleccioná la **misma subclase** que tu primer año — 417 o 462.',
              },
              {
                title: 'Contexto de la solicitud',
                text: 'Las primeras preguntas son **dónde estás** y confirman que es una solicitud de Working Holiday. Respondé con la verdad — estar en Australia es lo que te permite obtener una bridging visa para quedarte legalmente mientras se procesa.',
              },
              {
                title: 'Pasaporte e identidad',
                text: 'Cargá tu pasaporte tal cual está impreso: número, país, fechas de emisión y vencimiento, y tu nombre en el mismo orden que el documento. Si lo renovaste desde tu primera visa, usá el nuevo y tené a mano el número viejo.',
              },
              {
                title: 'Contacto y domicilio',
                text: 'Poné tu dirección actual en Australia, email y teléfono. Ahí llega la notificación de aprobación — usá un email que realmente revises, no uno de hace tres hostels.',
              },
              {
                title: 'Historial de visas',
                text: 'Declará tu visa actual/anterior e ingresá el **número de grant de la visa desde la que extendés** — tu primera Working Holiday Visa para un segundo año, o tu segunda visa para un tercer año. Esto vincula las solicitudes y le dice al sistema qué año estás pidiendo.',
              },
              {
                title: 'Declará tu trabajo especificado',
                text: 'La sección más importante. Por cada trabajo, cargá el **nombre y ABN del empleador**, la **dirección y código postal** (tiene que ser un [código postal regional elegible](/es/blog/specified-work-eligible-postcodes-australia)), el **tipo de trabajo** y las **fechas exactas de inicio y fin**. Usá el botón **Add** para listar varios empleadores, e ingresá el **total de días que realmente trabajaste — incluyendo licencias pagas**. Que todo coincida con tus payslips y la carta de tu empleador, al día.',
              },
              {
                title: 'Declaraciones de salud y carácter',
                text: 'Respondé con la verdad las preguntas estándar sobre tu salud y antecedentes — una declaración falsa puede hacer que te rechacen o cancelen la visa. La mayoría de los backpackers no necesita examen médico, pero puede que te pidan un certificado policial.',
              },
              {
                title: 'Adjuntá tu evidencia',
                text: 'Subí los documentos del Paso 1 — payslips, cartas de tus empleadores, extractos bancarios y la hoja de datos de tu pasaporte. Usá PDFs o fotos claras, nombralos de forma sensata y no dejes huecos en tus fechas de trabajo.',
              },
              {
                title: 'Pagá y enviá',
                text: 'Pagá la tasa con tarjeta, revisá cada sección una vez más y enviá. Vas a recibir una confirmación y, como solicitaste estando en Australia, normalmente una **bridging visa** automática que te mantiene legal mientras esperás.',
              },
            ],
          },
          { type: 'h2', text: 'Cuánto cuesta y qué pasa después' },
          {
            type: 'p',
            text: 'Desde el 1 de julio de 2026 la segunda o tercera Working Holiday Visa cuesta **AUD 1.000** (la primera, AUD 840). Se paga cada vez, así que la segunda y la tercera son pagos separados. Después de enviar, normalmente te otorgan una **Bridging Visa A**, que te deja quedarte y seguir trabajando con las mismas condiciones hasta que haya una decisión. Muchas solicitudes se resuelven en días, aunque algunas tardan más — el departamento apunta a terminar la mayoría en un par de meses.',
          },
          {
            type: 'note',
            text: 'No reserves vuelos para salir de Australia hasta que te otorguen la visa. Salir con una Bridging Visa A puede afectar tu situación — necesitarías una **Bridging Visa B** para salir y volver a entrar.',
          },
          {
            type: 'note',
            text: 'También podés solicitar desde **fuera de Australia**, pero entonces tenés que estar offshore cuando te la otorguen y mostrar prueba de fondos (unos **AUD 6.200**). Hacerlo estando en Australia suele ser más simple — obtenés una bridging visa y seguís trabajando mientras esperás. ¿Te equivocaste después de enviar? Corregilo con el **Form 1023 (Notification of Incorrect Answers)** en ImmiAccount apenas lo detectes.',
          },
          {
            type: 'p',
            text: 'La razón número uno por la que estas solicitudes se traban es la evidencia desprolija — fechas que no coinciden entre tus payslips, el formulario y la carta de tu empleador. Si registraste cada turno en Orary, ya tenés un registro limpio, semana por semana, de horas, fechas y empleadores para copiar directo en la sección de trabajo especificado y contrastar con tus archivos subidos.',
          },
          {
            type: 'cta',
            text: 'Mantené un registro limpio de cada turno, para que tu evidencia de visa coincida al día.',
            label: 'Empezá gratis',
            to: '/register',
          },
          {
            type: 'note',
            text: 'Esto es solo orientación general y no es asesoramiento migratorio. Los requisitos, tasas y formularios de visa cambian — verificá siempre los detalles vigentes en immi.homeaffairs.gov.au o con un agente de migración registrado antes de solicitar.',
          },
        ],
      },
      fr: {
        title: 'Comment demander ton deuxième ou troisième Working Holiday Visa en Australie : guide étape par étape',
        description:
          'Un guide clair, section par section, de la demande de Working Holiday Visa de deuxième et troisième année (sous-classe 417 et 462) : combien de jours de travail spécifié chacune exige, quoi préparer, quoi saisir exactement dans chaque partie du formulaire ImmiAccount, le coût et ce qui se passe après l’envoi.',
        content: [
          {
            type: 'p',
            text: "Tu as enchaîné ton travail spécifié, gardé chaque fiche de paie, et maintenant tu as devant toi le gros morceau : la vraie demande de ton deuxième — ou troisième — Working Holiday Visa. Bonne nouvelle : le formulaire est quasiment le même les deux fois. Ce qui change, c'est le nombre de jours à prouver et quand tu les as faits. Voici exactement quoi mettre dans chaque section.",
          },
          { type: 'h2', text: 'Deuxième ou troisième année : combien de jours te faut-il ?' },
          {
            type: 'p',
            text: 'Tu peux prolonger ton séjour Working Holiday deux fois — une vers une **deuxième année** et une vers une **troisième année**. Tu fais la demande avec le même formulaire en ligne à chaque fois ; la différence, c’est la quantité de travail spécifié à prouver et l’année de visa pendant laquelle tu l’as effectué.',
          },
          {
            type: 'table',
            headers: ['', 'Visa 2e année', 'Visa 3e année'],
            rows: [
              ['Travail spécifié requis', '120 jours (88 si dépôt avant le 28/2/2027)', '6 mois (environ 179 jours)'],
              ['Quand le réaliser', 'Pendant ton visa de 1re année', 'Pendant ton visa de 2e année'],
              ['Visa à relier', 'Ton premier Working Holiday Visa', 'Ton deuxième Working Holiday Visa'],
            ],
          },
          {
            type: 'p',
            text: "Ils se comptent en **journées normales de travail** : une semaine à temps plein compte les 7 jours, week-end compris, alors que le temps partiel ne compte que les jours réellement travaillés. On détaille ce calcul dans notre guide des 88 jours. Tu dois aussi être sous la limite d'âge (en général 30 ans, ou 35 pour certains pays) au moment de la demande, et détenir ou avoir détenu le visa précédent correspondant.",
          },
          {
            type: 'note',
            text: 'Les titulaires d’un passeport britannique n’ont plus besoin de faire du travail spécifié pour un deuxième ou troisième visa de sous-classe 417 — mais tu dois quand même remplir les autres conditions et passer par le même formulaire.',
          },
          {
            type: 'note',
            text: "Attention : à partir du 1er mars 2027, il faut **120 jours** pour un deuxième visa, et pour les deuxième et troisième visas il faut s'inscrire et être invité avant de déposer. Jusqu'au 28 février 2027 inclus, tu peux encore déposer exactement comme expliqué ici, avec 88 jours, si ton travail spécifié est terminé et que tu déposes avant cette date. Tout le détail dans [Deuxième et troisième visas Working Holiday en 2027](/fr/blog/working-holiday-visa-ballot-second-third-year).",
          },
          { type: 'h2', text: 'Étape 1 : prépare tes preuves' },
          {
            type: 'p',
            text: 'Avant d’ouvrir le formulaire, rassemble tout ce qui prouve ton travail spécifié. L’immigration veut des justificatifs cohérents qui concordent — des dates, un lieu et des heures qui correspondent d’un document à l’autre.',
          },
          {
            type: 'ul',
            items: [
              '**Fiches de paie** pour chaque semaine de travail spécifié, indiquant l’employeur, les dates et les heures.',
              '**Une lettre signée par chaque employeur** avec tes dates, tes tâches et le code postal du lieu de travail. Elle remplace le Form 1263, que Home Affairs ne propose plus. [Copie notre modèle](/fr/blog/working-holiday-visa-evidence-payslips).',
              '**Relevés bancaires** montrant l’arrivée de ton salaire, correspondant aux fiches de paie.',
              '**Payment summary / income statement** (ou données PAYG) de ton/tes employeur(s).',
              'Ton **passeport** — le même, ou les détails du nouveau si tu l’as renouvelé.',
              'Ton **numéro de grant du premier visa**, qui figure sur ta lettre d’octroi d’origine.',
            ],
          },
          { type: 'h2', text: 'La demande, section par section' },
          {
            type: 'p',
            text: 'Tu fais la demande en ligne via ImmiAccount pendant que tu es en Australie — le même processus que ce soit ta deuxième ou ta troisième année. Voici ce que demande chaque partie et exactement quoi saisir.',
          },
          {
            type: 'steps',
            items: [
              {
                title: 'Crée ou connecte-toi à ImmiAccount',
                text: 'Va sur **online.immi.gov.au**, crée un ImmiAccount (ou connecte-toi à celui de ton premier visa), choisis **New application → Working Holiday** et sélectionne la **même sous-classe** que ta première année — 417 ou 462.',
              },
              {
                title: 'Contexte de la demande',
                text: 'Les premières questions demandent **où tu es** et confirment qu’il s’agit d’une demande Working Holiday. Réponds honnêtement — être en Australie est ce qui te permet d’obtenir un bridging visa pour rester légalement pendant le traitement.',
              },
              {
                title: 'Passeport et identité',
                text: 'Saisis ton passeport exactement comme imprimé : numéro, pays, dates d’émission et d’expiration, et ton nom dans le même ordre que le document. Si tu l’as renouvelé depuis ton premier visa, utilise le nouveau et garde l’ancien numéro à portée.',
              },
              {
                title: 'Contact et adresse',
                text: 'Indique ton adresse actuelle en Australie, ton email et ton téléphone. C’est là qu’arrive la notification d’octroi — utilise un email que tu consultes vraiment, pas celui d’il y a trois auberges.',
              },
              {
                title: 'Historique des visas',
                text: 'Déclare ton visa actuel/précédent et saisis le **numéro de grant du visa que tu prolonges** — ton premier Working Holiday Visa pour une deuxième année, ou ton deuxième visa pour une troisième année. Cela relie les demandes et indique au système quelle année tu demandes.',
              },
              {
                title: 'Déclare ton travail spécifié',
                text: 'La section la plus importante. Pour chaque emploi, saisis le **nom et l’ABN de l’employeur**, l’**adresse et le code postal** (il doit s’agir d’un [code postal régional éligible](/fr/blog/specified-work-eligible-postcodes-australia)), le **type de travail** et les **dates exactes de début et de fin**. Utilise le bouton **Add** pour lister plusieurs employeurs, et saisis le **nombre total de jours réellement travaillés — congés payés inclus**. Que tout corresponde à tes fiches de paie et à la lettre de ton employeur, au jour près.',
              },
              {
                title: 'Déclarations de santé et de moralité',
                text: 'Réponds honnêtement aux questions standard sur ta santé et tes antécédents — une fausse déclaration peut faire refuser ou annuler un visa. La plupart des backpackers n’auront pas besoin de visite médicale, mais on peut te demander un certificat de police.',
              },
              {
                title: 'Joins tes preuves',
                text: 'Téléverse les documents de l’Étape 1 — fiches de paie, lettres de tes employeurs, relevés bancaires et la page photo de ton passeport. Utilise des PDF ou photos nets, nomme-les clairement et ne laisse aucun trou dans tes dates de travail.',
              },
              {
                title: 'Paie et envoie',
                text: 'Paie les frais par carte, revois chaque section une dernière fois, puis envoie. Tu recevras une confirmation et, comme tu as fait la demande sur place, généralement un **bridging visa** automatique qui te garde en règle pendant l’attente.',
              },
            ],
          },
          { type: 'h2', text: 'Le coût et ce qui se passe ensuite' },
          {
            type: 'p',
            text: 'Depuis le 1er juillet 2026, un deuxième ou troisième Working Holiday Visa coûte **1 000 AUD** (le premier, 840 AUD). Tu paies à chaque fois, donc le deuxième et le troisième visa sont des paiements distincts. Après l’envoi, on t’accorde généralement un **Bridging Visa A**, qui te permet de rester et de continuer à travailler aux mêmes conditions jusqu’à une décision. Beaucoup de demandes sont tranchées en quelques jours, même si certaines prennent plus longtemps — le département vise à finir la plupart en deux mois environ.',
          },
          {
            type: 'note',
            text: 'Ne réserve pas de vol pour quitter l’Australie avant l’octroi de ton visa. Partir avec un Bridging Visa A peut affecter ta situation — il te faudrait un **Bridging Visa B** pour sortir et revenir.',
          },
          {
            type: 'note',
            text: 'Tu peux aussi faire la demande depuis **hors d’Australie**, mais tu dois alors être à l’étranger au moment de l’octroi et présenter une preuve de fonds (environ **6 200 AUD**). Faire la demande sur place est en général plus simple — tu obtiens un bridging visa et continues à travailler en attendant. Une erreur après l’envoi ? Corrige-la avec le **Form 1023 (Notification of Incorrect Answers)** dans ImmiAccount dès que tu la repères.',
          },
          {
            type: 'p',
            text: 'La première raison qui bloque ces demandes, c’est des preuves brouillonnes — des dates qui ne concordent pas entre tes fiches de paie, le formulaire et la lettre de ton employeur. Si tu as noté chaque service dans Orary, tu as déjà un relevé propre, semaine par semaine, des heures, dates et employeurs à recopier directement dans la section travail spécifié et à recouper avec tes téléversements.',
          },
          {
            type: 'cta',
            text: 'Garde un relevé propre de chaque service, pour que tes preuves de visa concordent au jour près.',
            label: 'Commence gratuitement',
            to: '/register',
          },
          {
            type: 'note',
            text: 'Cet article est une information générale et non un conseil en immigration. Les conditions, frais et formulaires de visa changent — vérifie toujours les détails à jour sur immi.homeaffairs.gov.au ou auprès d’un agent de migration agréé avant de faire ta demande.',
          },
        ],
      },
    },
  },
  {
    slug: 'track-88-days-working-holiday-visa',
    title: 'How to Track Your 88 or 120 Days for the Australian Working Holiday Visa',
    description: 'How many days of specified work you need in 2027, how much each week really counts, which jobs qualify for the 417 and the 462, and what to write down after every shift.',
    date: '2026-06-14',
    updated: '2026-12-28',
    readingTime: 6,
    topic: 'visa',
    countries: ['AU'],
    content: [
      { type: 'p', text: 'Say you’ve worked on 60 different dates. If they were normal full-time days, that can be 84 days for your visa. If they were half days, it’s 42. **The count isn’t how many times you turned up**, and it isn’t your hours divided by eight either.' },
      { type: 'p', text: 'Here’s how many days you need, how each week is counted, and what to write down so you don’t have to rebuild it all at the end.' },
      { type: 'h2', text: 'How many days you need' },
      {
        type: 'table',
        headers: ['Visa you want', 'Days of specified work', 'When you do them'],
        rows: [
          ['**Second**, if you finish and apply by 28 February 2027', '**88**', 'On your first visa'],
          ['**Second**, from 1 March 2027', '**120**', 'On your first visa'],
          ['**Third**', '**179** (six months)', 'On your second visa'],
        ],
      },
      { type: 'p', text: 'To use the 88 days, two things have to happen by 28 February: the work is finished and the application is lodged. From 28 December 2026 to that date there are 63 days, so if you have fewer than 25 today, plan for 120.' },
      { type: 'p', text: 'From 1 March you also have to [register and be invited](/blog/working-holiday-visa-ballot-second-third-year) before you can apply. If you apply with a UK passport, you don’t need specified work or an invitation for the second or third visa.' },
      { type: 'h2', text: 'What a week counts for' },
      { type: 'p', text: 'Home Affairs asks for the same number of normal days or shifts that a full-time employee in your role would work over that period. So what matters is what’s normal in that job. Pick a week that looks like yours:' },
      { type: 'embed', component: 'weekSheet' },
      { type: 'p', text: 'These examples use a normal day of 7.6 hours and a five-day week, except the last one. If full time is different in your job, use what your contract or award says.' },
      { type: 'note', text: 'There’s no official table that turns hours into days. The ones going around, where 7.5 hours can become two days, contradict the rule: work done on one date never counts as more than one day.' },
      { type: 'h2', text: 'How long it takes' },
      { type: 'p', text: 'At a steady pace, this is how many weeks you’d need:' },
      {
        type: 'table',
        headers: ['Your usual week', 'For 88', 'For 120', 'For 179'],
        rows: [
          ['5 normal days', '13', '18', '26'],
          ['4 normal days', '16', '22', '32'],
          ['3 normal days', '21', '29', '43'],
          ['5 half days', '26', '35', '52'],
        ],
      },
      { type: 'p', text: 'The first row is the fastest it can go. Overtime and a second job don’t shorten it. The weeks don’t have to be in a row, and you can add up different employers.' },
      { type: 'h2', text: 'Days off: which count and which don’t' },
      {
        type: 'ul',
        items: [
          '**Your normal days off** in a full-time week: they count, they’re already in the seven.',
          '**Paid public holidays and paid sick days**: they count as a day worked.',
          '**Unpaid holidays, sick days or leave**: they don’t count.',
          '**A day lost to rain** without pay: it doesn’t count, even if you were at the farm ready to start.',
          '**Two weeks on, two weeks off**: all 28 days count if that roster is normal in the industry and you’re paid for the whole period. Keep the contract.',
          '**Volunteering in bushfire or disaster recovery**: any day you worked counts as one, whatever the hours.',
        ],
      },
      { type: 'h2', text: 'Check the job before you count it' },
      { type: 'p', text: 'A day only counts if the type of work and the postcode match, and the two subclasses don’t have the same list:' },
      {
        type: 'table',
        headers: ['Work', 'Subclass 417', 'Subclass 462'],
        rows: [
          ['Plant and animal cultivation', 'Regional Australia', 'Northern or regional Australia'],
          ['Construction', 'Regional Australia', 'Northern or regional Australia'],
          ['Tourism and hospitality, from 22 June 2021', 'Northern, remote or very remote Australia', 'Northern, remote or very remote Australia'],
          ['Fishing, pearling and tree farming', 'Regional Australia', 'Northern Australia only'],
          ['Mining', 'Regional Australia', '✗'],
          ['Bushfire and disaster recovery', 'Declared areas', 'Declared areas'],
        ],
      },
      { type: 'p', text: 'That’s why a café in a regional town may not count while the farm next door does. Look up [your postcode here](/blog/specified-work-eligible-postcodes-australia), and see [the differences between the 417 and the 462](/blog/subclass-417-vs-462-working-holiday) if you’re not sure which one you hold.' },
      { type: 'h2', text: 'What to write down after each shift' },
      { type: 'p', text: 'Five things: the date, start and finish times, unpaid break, employer, and the postcode where you worked. A notebook or a spreadsheet will do. At the end of each week, count it from Monday to Sunday and compare your hours with the payslip while there’s still time to fix a mistake.' },
      { type: 'p', text: 'Orary does that count for you. You log the shift, it applies the rules on this page and shows how many days you have and how many are left. When you’re ready to apply, you download a PDF in English with **every shift, every week and the total days**. It’s free.' },
      { type: 'p', text: 'Your own record isn’t proof by itself, on paper or in an app. It has to match your payslips, bank statements or a letter: here’s [the evidence Home Affairs accepts](/blog/working-holiday-visa-evidence-payslips).' },
      { type: 'cta', text: 'Log your shifts and see how many visa days you have.', label: 'Start free', to: '/register' },
      { type: 'h2', text: 'Common questions' },
      {
        type: 'faq',
        items: [
          { q: 'Do the extra days from my first visa count towards the third?', a: 'No. The 179 days for the third visa have to be done while you hold the second. If you did 150 on the first, the extra ones don’t carry over.' },
          { q: 'Can I add up days from different farms?', a: 'Yes. They can be with different employers and in separate periods, as long as each job counts for your subclass. Two jobs on the same date are still one day.' },
          { q: 'How many hours is a full day?', a: 'Whatever is normal for a full-time person in that role. 7.6 hours is the usual reference in Australia (38 hours over five days), but your contract or award comes first. On piece rates the hours change with the weather and the crop: in one of Home Affairs’ examples, someone picks mangoes 5 or 6 days a week, between 5 and 8 hours a day, and all those days count.' },
          { q: 'Does working two days a week count?', a: 'Those days count, but three months at two days a week isn’t enough. Home Affairs gives that very example: you need the same days as a full-time worker, so it takes much longer.' },
        ],
      },
      {
        type: 'sources',
        title: 'Sources',
        items: [
          { label: 'Department of Home Affairs — Specified work for subclass 417, and how it’s calculated', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-subclass-417-work' },
          { label: 'Department of Home Affairs — Specified work for subclass 462', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work' },
          { label: 'Department of Home Affairs — Changes to the application rules from 1 March 2027', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/changes-to-whm-visa-application-rules-subclasses-417-462' },
        ],
      },
      { type: 'note', text: 'Last checked 28 December 2026. This is general information, not migration advice. Confirm on immi.homeaffairs.gov.au or with a registered migration agent before you apply.' },
    ],
    related: ['working-holiday-visa-evidence-payslips', 'working-holiday-visa-ballot-second-third-year', 'specified-work-eligible-postcodes-australia'],
    translations: {
      es: {
        title: 'Cómo contar tus 88 o 120 días de la Working Holiday Visa de Australia',
        description: 'Cuántos días de trabajo especificado necesitás en 2027, cuánto cuenta de verdad cada semana, qué trabajos sirven para la 417 y la 462, y qué anotar después de cada turno.',
        content: [
          { type: 'p', text: 'Supongamos que trabajaste en 60 fechas distintas. Si fueron días normales a tiempo completo, pueden ser 84 días para tu visa. Si fueron medias jornadas, son 42. **No se cuentan las veces que fuiste a trabajar**, y tampoco tus horas divididas por ocho.' },
          { type: 'p', text: 'Acá tenés cuántos días necesitás, cómo se cuenta cada semana y qué anotar para no tener que reconstruir todo al final.' },
          { type: 'h2', text: 'Cuántos días necesitás' },
          {
            type: 'table',
            headers: ['Visa que querés', 'Días de trabajo especificado', 'Cuándo los hacés'],
            rows: [
              ['**Segunda**, si terminás y presentás hasta el 28 de febrero de 2027', '**88**', 'Con tu primera visa'],
              ['**Segunda**, desde el 1 de marzo de 2027', '**120**', 'Con tu primera visa'],
              ['**Tercera**', '**179** (seis meses)', 'Con tu segunda visa'],
            ],
          },
          { type: 'p', text: 'Para usar los 88 días tienen que pasar dos cosas hasta el 28 de febrero: que el trabajo esté terminado y que la solicitud esté presentada. Entre el 28 de diciembre de 2026 y esa fecha hay 63 días, así que si hoy tenés menos de 25, planificá para 120.' },
          { type: 'p', text: 'Desde el 1 de marzo además hay que [registrarse y recibir una invitación](/es/blog/working-holiday-visa-ballot-second-third-year) antes de aplicar. Si aplicás con pasaporte del Reino Unido, no necesitás trabajo especificado ni invitación para la segunda o la tercera.' },
          { type: 'h2', text: 'Cuánto cuenta una semana' },
          { type: 'p', text: 'Home Affairs pide la misma cantidad de días o turnos normales que haría un empleado a tiempo completo en tu puesto durante ese período. Lo que importa, entonces, es qué es lo normal en ese trabajo. Elegí una semana parecida a la tuya:' },
          { type: 'embed', component: 'weekSheet' },
          { type: 'p', text: 'Los ejemplos usan un día normal de 7,6 horas y una semana de cinco días, salvo el último. Si en tu trabajo el tiempo completo es otro, usá lo que diga tu contrato o tu award.' },
          { type: 'note', text: 'No existe una tabla oficial que convierta horas en días. Las que circulan, donde 7,5 horas pueden pasar a ser dos días, contradicen la regla: lo que trabajás en una fecha nunca cuenta como más de un día.' },
          { type: 'h2', text: 'Cuánto tiempo lleva' },
          { type: 'p', text: 'A ritmo constante, estas son las semanas que necesitarías:' },
          {
            type: 'table',
            headers: ['Tu semana habitual', 'Para 88', 'Para 120', 'Para 179'],
            rows: [
              ['5 días normales', '13', '18', '26'],
              ['4 días normales', '16', '22', '32'],
              ['3 días normales', '21', '29', '43'],
              ['5 medias jornadas', '26', '35', '52'],
            ],
          },
          { type: 'p', text: 'La primera fila es lo más rápido posible. Las horas extra y un segundo trabajo no lo acortan. Las semanas no tienen que ser seguidas y podés sumar empleadores distintos.' },
          { type: 'h2', text: 'Días libres: cuáles cuentan y cuáles no' },
          {
            type: 'ul',
            items: [
              '**Tus días libres normales** en una semana a tiempo completo: cuentan, ya están dentro de los siete.',
              '**Feriados pagos y días de enfermedad pagos**: cuentan como un día trabajado.',
              '**Feriados, enfermedad o licencias sin pago**: no cuentan.',
              '**Un día perdido por lluvia** sin pago: no cuenta, aunque estuvieras en la granja listo para empezar.',
              '**Dos semanas de trabajo y dos de descanso**: cuentan los 28 días si ese roster es normal en la industria y te pagan todo el período. Guardá el contrato.',
              '**Voluntariado en recuperación de incendios o desastres**: cada día que trabajaste cuenta como uno, sin importar las horas.',
            ],
          },
          { type: 'h2', text: 'Antes de contar, fijate que el trabajo sirva' },
          { type: 'p', text: 'Un día solo cuenta si el tipo de trabajo y el código postal coinciden, y las dos subclases no tienen la misma lista:' },
          {
            type: 'table',
            headers: ['Trabajo', 'Subclase 417', 'Subclase 462'],
            rows: [
              ['Cultivo de plantas y cría de animales', 'Australia regional', 'Norte de Australia o Australia regional'],
              ['Construcción', 'Australia regional', 'Norte de Australia o Australia regional'],
              [
                'Turismo y hostelería, desde el 22 de junio de 2021',
                'Norte de Australia y zonas remotas o muy remotas',
                'Norte de Australia y zonas remotas o muy remotas',
              ],
              ['Pesca, perlas y silvicultura', 'Australia regional', 'Solo el norte de Australia'],
              ['Minería', 'Australia regional', '✗'],
              ['Recuperación de incendios y desastres', 'Zonas declaradas', 'Zonas declaradas'],
            ],
          },
          { type: 'p', text: 'Por eso un café en un pueblo regional puede no contar y la granja de al lado sí. Buscá [tu código postal acá](/es/blog/specified-work-eligible-postcodes-australia), y si no sabés qué visa tenés, mirá [las diferencias entre la 417 y la 462](/es/blog/subclass-417-vs-462-working-holiday).' },
          { type: 'h2', text: 'Qué anotar después de cada turno' },
          { type: 'p', text: 'Cinco cosas: la fecha, la hora de entrada y de salida, el descanso no pago, el empleador y el código postal donde trabajaste. Alcanza con un cuaderno o una planilla. Al terminar la semana, contala de lunes a domingo y compará tus horas con el payslip mientras todavía se puede corregir un error.' },
          { type: 'p', text: 'Orary hace esa cuenta por vos. Cargás el turno, aplica las reglas de esta página y te muestra cuántos días tenés y cuántos te faltan. Cuando vayas a aplicar, descargás un PDF en inglés con **cada turno, cada semana y el total de días**. Es gratis.' },
          { type: 'p', text: 'Tu propio registro no es una prueba por sí solo, ni en papel ni en una app. Tiene que coincidir con tus payslips, tus resúmenes del banco o una carta: acá está [la evidencia que acepta Home Affairs](/es/blog/working-holiday-visa-evidence-payslips).' },
          { type: 'cta', text: 'Cargá tus turnos y mirá cuántos días de visa tenés.', label: 'Empezá gratis', to: '/register' },
          { type: 'h2', text: 'Preguntas frecuentes' },
          {
            type: 'faq',
            items: [
              { q: '¿Los días que me sobran de la primera visa sirven para la tercera?', a: 'No. Los 179 días de la tercera se tienen que hacer mientras tenés la segunda. Si hiciste 150 en la primera, los que sobran no se arrastran.' },
              { q: '¿Puedo sumar días de distintas granjas?', a: 'Sí. Pueden ser con empleadores distintos y en períodos separados, siempre que cada trabajo cuente para tu subclase. Dos trabajos en la misma fecha siguen siendo un día.' },
              { q: '¿Cuántas horas es un día completo?', a: 'Lo que sea normal para una persona a tiempo completo en ese puesto. En Australia la referencia habitual es 7,6 horas (38 horas en cinco días), pero primero está lo que diga tu contrato o tu award. Si te pagan por pieza, las horas cambian con el clima y la cosecha: en un ejemplo de Home Affairs, alguien cosecha mangos 5 o 6 días por semana, entre 5 y 8 horas por día, y todos esos días cuentan.' },
              { q: '¿Sirve trabajar dos días por semana?', a: 'Esos días cuentan, pero tres meses a dos días por semana no alcanzan. Es un ejemplo que da la propia Home Affairs: necesitás los mismos días que alguien a tiempo completo, así que lleva mucho más tiempo.' },
            ],
          },
          {
            type: 'sources',
            title: 'Fuentes',
            items: [
              { label: 'Department of Home Affairs — Trabajo especificado para la subclase 417 y cómo se calcula', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-subclass-417-work' },
              { label: 'Department of Home Affairs — Trabajo especificado para la subclase 462', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work' },
              { label: 'Department of Home Affairs — Cambios en las reglas de solicitud desde el 1 de marzo de 2027', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/changes-to-whm-visa-application-rules-subclasses-417-462' },
            ],
          },
          { type: 'note', text: 'Última revisión: 28 de diciembre de 2026. Es información general, no asesoramiento migratorio. Confirmalo en immi.homeaffairs.gov.au o con un agente de migraciones registrado antes de aplicar.' },
        ],
      },
      fr: {
        title: 'Comment compter tes 88 ou 120 jours pour le Working Holiday Visa australien',
        description: 'Combien de jours de travail spécifié il te faut en 2027, ce que vaut vraiment chaque semaine, quels emplois comptent pour le 417 et le 462, et quoi noter après chaque service.',
        content: [
          { type: 'p', text: 'Imagine que tu as travaillé à 60 dates différentes. Si c’étaient des journées normales à temps plein, ça peut faire 84 jours pour ton visa. Si c’étaient des demi-journées, ça en fait 42. **On ne compte pas le nombre de fois où tu es allé travailler**, ni tes heures divisées par huit.' },
          { type: 'p', text: 'Voici combien de jours il te faut, comment chaque semaine est comptée et quoi noter pour ne pas avoir à tout reconstituer à la fin.' },
          { type: 'h2', text: 'Combien de jours il te faut' },
          {
            type: 'table',
            headers: ['Visa visé', 'Jours de travail spécifié', 'Quand les faire'],
            rows: [
              ['**Deuxième**, si tu termines et déposes ta demande au plus tard le 28 février 2027', '**88**', 'Avec ton premier visa'],
              ['**Deuxième**, à partir du 1er mars 2027', '**120**', 'Avec ton premier visa'],
              ['**Troisième**', '**179** (six mois)', 'Avec ton deuxième visa'],
            ],
          },
          { type: 'p', text: 'Pour utiliser les 88 jours, deux conditions au plus tard le 28 février : le travail est terminé et la demande est déposée. Du 28 décembre 2026 à cette date, il y a 63 jours. Si tu en as moins de 25 aujourd’hui, prévois-en 120.' },
          { type: 'p', text: 'À partir du 1er mars, il faut aussi [t’inscrire et recevoir une invitation](/fr/blog/working-holiday-visa-ballot-second-third-year) avant de faire ta demande. Avec un passeport britannique, tu n’as besoin ni de travail spécifié ni d’invitation pour le deuxième ou le troisième visa.' },
          { type: 'h2', text: 'Ce que vaut une semaine' },
          { type: 'p', text: 'Home Affairs demande le même nombre de journées ou de services normaux qu’un salarié à temps plein à ton poste sur cette période. Ce qui compte, c’est donc ce qui est normal dans ce métier. Choisis une semaine qui ressemble à la tienne :' },
          { type: 'embed', component: 'weekSheet' },
          { type: 'p', text: 'Ces exemples prennent une journée normale de 7,6 heures et une semaine de cinq jours, sauf le dernier. Si le temps plein est différent dans ton emploi, utilise ce que dit ton contrat ou ton award.' },
          { type: 'note', text: 'Il n’existe pas de tableau officiel qui convertit les heures en jours. Ceux qui circulent, où 7,5 heures peuvent devenir deux jours, contredisent la règle : le travail fait à une date ne compte jamais pour plus d’un jour.' },
          { type: 'h2', text: 'Combien de temps ça prend' },
          { type: 'p', text: 'À un rythme régulier, voici le nombre de semaines nécessaires :' },
          {
            type: 'table',
            headers: ['Ta semaine habituelle', 'Pour 88', 'Pour 120', 'Pour 179'],
            rows: [
              ['5 journées normales', '13', '18', '26'],
              ['4 journées normales', '16', '22', '32'],
              ['3 journées normales', '21', '29', '43'],
              ['5 demi-journées', '26', '35', '52'],
            ],
          },
          { type: 'p', text: 'La première ligne est le plus rapide possible. Les heures supplémentaires et un deuxième emploi n’y changent rien. Les semaines n’ont pas à se suivre et tu peux additionner plusieurs employeurs.' },
          { type: 'h2', text: 'Jours de repos : lesquels comptent' },
          {
            type: 'ul',
            items: [
              '**Tes jours de repos normaux** dans une semaine à temps plein : ils comptent, ils sont déjà dans les sept.',
              '**Jours fériés payés et jours de maladie payés** : ils comptent comme un jour travaillé.',
              '**Jours fériés, maladie ou congés non payés** : ils ne comptent pas.',
              '**Une journée perdue à cause de la pluie**, sans salaire : elle ne compte pas, même si tu étais à la ferme, prêt à commencer.',
              '**Deux semaines de travail, deux semaines de repos** : les 28 jours comptent si ce planning est normal dans le secteur et que tu es payé pour toute la période. Garde le contrat.',
              '**Bénévolat après un incendie ou une catastrophe** : chaque jour travaillé compte pour un, quelles que soient les heures.',
            ],
          },
          { type: 'h2', text: 'Avant de compter, vérifie l’emploi' },
          { type: 'p', text: 'Un jour ne compte que si le type de travail et le code postal correspondent, et les deux sous-classes n’ont pas la même liste :' },
          {
            type: 'table',
            headers: ['Travail', 'Sous-classe 417', 'Sous-classe 462'],
            rows: [
              ['Culture de plantes et élevage', 'Australie régionale', 'Nord de l’Australie ou Australie régionale'],
              ['Construction', 'Australie régionale', 'Nord de l’Australie ou Australie régionale'],
              [
                'Tourisme et hôtellerie-restauration, depuis le 22 juin 2021',
                'Nord de l’Australie et zones isolées ou très isolées',
                'Nord de l’Australie et zones isolées ou très isolées',
              ],
              ['Pêche, perliculture et sylviculture', 'Australie régionale', 'Nord de l’Australie uniquement'],
              ['Mines', 'Australie régionale', '✗'],
              ['Remise en état après incendie ou catastrophe', 'Zones déclarées', 'Zones déclarées'],
            ],
          },
          { type: 'p', text: 'C’est pourquoi un café dans une ville régionale peut ne pas compter alors que la ferme d’à côté compte. Cherche [ton code postal ici](/fr/blog/specified-work-eligible-postcodes-australia), et si tu ne sais pas quel visa tu as, regarde [les différences entre le 417 et le 462](/fr/blog/subclass-417-vs-462-working-holiday).' },
          { type: 'h2', text: 'Quoi noter après chaque service' },
          { type: 'p', text: 'Cinq choses : la date, l’heure de début et de fin, la pause non payée, l’employeur et le code postal du lieu de travail. Un carnet ou un tableur suffit. À la fin de la semaine, compte-la du lundi au dimanche et compare tes heures avec la fiche de paie tant qu’une erreur peut encore être corrigée.' },
          { type: 'p', text: 'Orary fait ce calcul pour toi. Tu enregistres le service, il applique les règles de cette page et te montre combien de jours tu as et combien il en reste. Au moment de faire ta demande, tu télécharges un PDF en anglais avec **chaque service, chaque semaine et le total de jours**. C’est gratuit.' },
          { type: 'p', text: 'Ton propre relevé n’est pas une preuve à lui seul, ni sur papier ni dans une appli. Il doit correspondre à tes fiches de paie, à tes relevés bancaires ou à une lettre : voici [les preuves acceptées par Home Affairs](/fr/blog/working-holiday-visa-evidence-payslips).' },
          { type: 'cta', text: 'Enregistre tes services et vois combien de jours de visa tu as.', label: 'Commence gratuitement', to: '/register' },
          { type: 'h2', text: 'Questions fréquentes' },
          {
            type: 'faq',
            items: [
              { q: 'Les jours en trop de mon premier visa comptent-ils pour le troisième ?', a: 'Non. Les 179 jours du troisième doivent être faits pendant ton deuxième visa. Si tu en as fait 150 pendant le premier, le surplus n’est pas reporté.' },
              { q: 'Puis-je additionner les jours de plusieurs fermes ?', a: 'Oui. Ça peut être avec des employeurs différents et à des périodes séparées, tant que chaque emploi compte pour ta sous-classe. Deux emplois à la même date font toujours un seul jour.' },
              { q: 'Combien d’heures fait une journée complète ?', a: 'Ce qui est normal pour une personne à temps plein à ce poste. En Australie, la référence habituelle est 7,6 heures (38 heures sur cinq jours), mais ton contrat ou ton award passe d’abord. Si tu es payé à la pièce, les heures varient avec la météo et la récolte : dans un exemple de Home Affairs, quelqu’un cueille des mangues 5 ou 6 jours par semaine, entre 5 et 8 heures par jour, et tous ces jours comptent.' },
              { q: 'Travailler deux jours par semaine, ça marche ?', a: 'Ces jours comptent, mais trois mois à deux jours par semaine ne suffisent pas. C’est un exemple donné par Home Affairs : il te faut autant de jours qu’une personne à temps plein, donc ça prend beaucoup plus de temps.' },
            ],
          },
          {
            type: 'sources',
            title: 'Sources',
            items: [
              { label: 'Department of Home Affairs — Travail spécifié pour la sous-classe 417 et son calcul', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-subclass-417-work' },
              { label: 'Department of Home Affairs — Travail spécifié pour la sous-classe 462', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work' },
              { label: 'Department of Home Affairs — Changements des règles de demande à partir du 1er mars 2027', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/changes-to-whm-visa-application-rules-subclasses-417-462' },
            ],
          },
          { type: 'note', text: 'Dernière vérification : 28 décembre 2026. Ceci est une information générale, pas un conseil en immigration. Confirme sur immi.homeaffairs.gov.au ou auprès d’un agent d’immigration agréé avant de faire ta demande.' },
        ],
      },
    },
  },

  {
    slug: 'working-holiday-visa-days-calculator',
    rulesNotice: 'whm2027',
    title: 'How Visa Days Are Calculated: counting your 88 days week by week',
    description:
      'How the Working Holiday Visa 88-day count really works: full-time weeks count all 7 days, part-time work counts the days you actually worked, and a long day is still one day. Worked examples and how many weeks it takes.',
    date: '2026-06-15',
    updated: '2026-12-14',
    readingTime: 7,
    topic: 'visa',
    countries: ['AU'],
    content: [
      { type: 'p', text: 'Almost every backpacker counts their 88 days wrong. Some count only the days they showed up, which undercounts full-time work. Others use an hours table found online that turns one long shift into two days, which overcounts. This guide explains the rule Home Affairs actually describes and walks through real weeks so you can check your own total.' },
      { type: 'h2', text: 'The rule in one sentence' },
      { type: 'p', text: 'You need **the same number of normal work days or shifts that a full-time employee in your role and industry would work in 88 calendar days** (179 for a third year, done on your second visa). Everything else follows from that.' },
      { type: 'h2', text: 'Three things that decide your count' },
      { type: 'ul', items: [
        '**Calendar days, not shifts.** With a 5-day full-time week, each normal day you work is worth 7 ÷ 5 = 1.4 calendar days, weekend included. A full-time week counts all 7, and a week never counts more.',
        '**Part-time and casual count the same way.** Each day still adds 1.4, so 88 (or 120) just takes longer.',
        '**One date is at most one normal day.** A 12-hour shift, or a farm shift plus a café shift on the same date, is still one day. Short days count pro rata: half a normal day (7.6 h by default) is half.',
      ] },
      { type: 'note', text: 'There is no official hours-to-days table. Paid public holidays and paid sick leave count; unpaid days, including days lost to weather, don\'t.' },
      { type: 'h2', text: 'Worked example 1 — a full-time harvest week' },
      { type: 'p', text: 'Maria picks strawberries Monday to Saturday, about 7 hours a day: 6 days and **42 hours**. That is a full-time week, so it counts as **7 visa days**, Sunday included.' },
      { type: 'h2', text: 'Worked example 2 — long shifts, fewer days' },
      { type: 'p', text: 'Tom does four 9-hour shifts at a packing shed: **36 hours** in 4 days. Each long day is still one normal day, so the week is 4 × 1.4 = **5.6 visa days**. The extra hours do not make a fifth day. An hours table would have given him 7: that is the kind of overcount that gets an application questioned.' },
      { type: 'h2', text: 'Worked example 3 — a part-time week' },
      { type: 'p', text: 'Lena works three 4-hour shifts at a café in a regional town. Each is about half a normal day (4 ÷ 7.6), so the week is worth 3 × 0.53 × 1.4 = about **2.2 visa days**. Part-time work counts, it just adds up slowly.' },
      { type: 'h2', text: 'Putting a month together' },
      { type: 'p', text: 'Say a month looks like this:' },
      { type: 'ul', items: [
        'Week 1: 6 days, 42 hours (full time) → 7 days',
        'Week 2: 4 days of 9 hours → 5.6 days',
        'Week 3: 5 days of 6 hours (30 hours) → about 5.5 days (7 if 6 hours is a normal day in that role)',
        'Week 4: 5 days of 7.6 hours (38 hours) → 7 days',
      ] },
      { type: 'p', text: 'Total for the month = 7 + 5.6 + 5.5 + 7 = **about 25.1 visa days**. Full-time weeks are what move the count fastest.' },
      { type: 'h2', text: 'How many weeks does it take to reach 88 days?' },
      { type: 'p', text: 'It depends on how many days a week you work:' },
      { type: 'ul', items: [
        'Full time every week → 7 days/week → about 13 weeks for 88, 18 for 120',
        '4 full days a week → 5.6 days/week → 16 weeks for 88, 22 for 120',
        '3 full days a week → 4.2 days/week → 21 weeks for 88, 29 for 120',
        '2 full days a week → 2.8 days/week → 32 weeks for 88, 43 for 120',
      ] },
      { type: 'note', text: 'This is why steady full-time work is the fastest route, and why scattered part-time shifts can stretch "88 days" across most of your visa year.' },
      { type: 'h2', text: 'Track the calculation automatically' },
      { type: 'p', text: 'Orary does this for you: log your shifts and it groups them into Monday–Sunday weeks, turns the days you worked into calendar days, and shows a live total toward 120 days (88 if you lodge by 28 February 2027) or 179 days for a third year. It uses your paid hours (unpaid breaks deducted), and you can set the full-time days and normal day for each job if your role isn\'t 5 days of 7.6 hours.' },
      { type: 'cta', text: 'See your 88-day total update automatically as you log shifts — free.', label: 'Start tracking free', to: '/register' },
      { type: 'note', text: 'General guidance only. The Department of Home Affairs sets and updates these rules. Always confirm the current requirements at immi.homeaffairs.gov.au.' },
    ],
    related: ['track-88-days-working-holiday-visa'],
    translations: {
      es: {
        title: 'Cómo se calculan los días de visa: los 88 días semana por semana',
        description:
          'Cómo funciona de verdad el conteo de 88 días de la Working Holiday Visa: una semana a tiempo completo cuenta los 7 días, el trabajo part-time cuenta los días que trabajaste y un día largo sigue siendo un día. Ejemplos y cuántas semanas lleva.',
        content: [
          { type: 'p', text: 'Casi todos los backpackers cuentan mal sus 88 días. Algunos cuentan solo los días que fueron a trabajar, y se quedan cortos con el trabajo a tiempo completo. Otros usan una tabla de horas que encontraron en internet y que convierte un turno largo en dos días, y se pasan. Esta guía explica la regla que describe Home Affairs y recorre semanas reales para que revises tu propio total.' },
          { type: 'h2', text: 'La regla en una frase' },
          { type: 'p', text: 'Necesitás **la misma cantidad de jornadas o turnos normales que haría un empleado a tiempo completo en tu puesto e industria durante 88 días calendario** (179 para el tercer año, hechos con la segunda visa). Todo lo demás sale de ahí.' },
          { type: 'h2', text: 'Tres cosas que definen tu cuenta' },
          { type: 'ul', items: [
            '**Días calendario, no turnos.** Con una semana completa de 5 días, cada jornada normal que trabajás vale 7 ÷ 5 = 1,4 días calendario, fin de semana incluido. Una semana completa cuenta los 7, y una semana nunca cuenta más.',
            '**Part-time y casual cuentan igual.** Cada día suma 1,4 igual, solo que llegar a 88 (o 120) lleva más.',
            '**Una fecha vale como máximo una jornada normal.** Un turno de 12 horas, o un turno en la granja más otro en un café el mismo día, sigue siendo un día. Los días cortos cuentan en proporción: media jornada normal (7,6 h por defecto) es media.',
          ] },
          { type: 'note', text: 'No existe una tabla oficial de horas a días. Los feriados y las licencias por enfermedad pagas cuentan; los días sin goce, incluidos los perdidos por mal clima, no.' },
          { type: 'h2', text: 'Ejemplo 1 — una semana de cosecha a tiempo completo' },
          { type: 'p', text: 'Maria cosecha frutillas de lunes a sábado, unas 7 horas por día: 6 días y **42 horas**. Es una semana a tiempo completo, así que cuenta como **7 días de visa**, domingo incluido.' },
          { type: 'h2', text: 'Ejemplo 2 — turnos largos, menos días' },
          { type: 'p', text: 'Tom hace cuatro turnos de 9 horas en un galpón de empaque: **36 horas** en 4 días. Cada día largo sigue siendo una jornada normal, así que la semana vale 4 × 1,4 = **5,6 días de visa**. Las horas de más no hacen un quinto día. Una tabla de horas le habría dado 7: ese tipo de exceso es el que hace que revisen una solicitud.' },
          { type: 'h2', text: 'Ejemplo 3 — una semana part-time' },
          { type: 'p', text: 'Lena hace tres turnos de 4 horas en un café de un pueblo regional. Cada uno es más o menos media jornada normal (4 ÷ 7,6), así que la semana vale 3 × 0,53 × 1,4 = unos **2,2 días de visa**. El part-time cuenta, solo que suma despacio.' },
          { type: 'h2', text: 'Un mes completo' },
          { type: 'p', text: 'Digamos que un mes se ve así:' },
          { type: 'ul', items: [
            'Semana 1: 6 días, 42 horas (tiempo completo) → 7 días',
            'Semana 2: 4 días de 9 horas → 5,6 días',
            'Semana 3: 5 días de 6 horas (30 horas) → unos 5,5 días (7 si 6 horas es la jornada normal de ese puesto)',
            'Semana 4: 5 días de 7,6 horas (38 horas) → 7 días',
          ] },
          { type: 'p', text: 'Total del mes = 7 + 5,6 + 5,5 + 7 = **unos 25,1 días de visa**. Las semanas a tiempo completo son las que más hacen avanzar la cuenta.' },
          { type: 'h2', text: '¿Cuántas semanas lleva llegar a 88 días?' },
          { type: 'p', text: 'Depende de cuántos días por semana trabajes:' },
          { type: 'ul', items: [
            'Tiempo completo todas las semanas → 7 días/semana → unas 13 semanas para 88, 18 para 120',
            '4 jornadas completas por semana → 5,6 días/semana → 16 semanas para 88, 22 para 120',
            '3 jornadas completas por semana → 4,2 días/semana → 21 semanas para 88, 29 para 120',
            '2 jornadas completas por semana → 2,8 días/semana → 32 semanas para 88, 43 para 120',
          ] },
          { type: 'note', text: 'Por esto el trabajo a tiempo completo y constante es la ruta más rápida, y por esto los turnos part-time sueltos pueden estirar los "88 días" a casi todo tu año de visa.' },
          { type: 'h2', text: 'Seguí el cálculo automáticamente' },
          { type: 'p', text: 'Orary lo hace por vos: registrás tus turnos y los agrupa en semanas de lunes a domingo, pasa los días que trabajaste a días calendario y muestra un total en vivo hacia los 120 días (88 si presentás hasta el 28 de febrero de 2027) o los 179 del tercer año. Usa tus horas pagas (con el descanso no pago descontado), y podés configurar los días de tiempo completo y la jornada normal de cada trabajo si tu puesto no es de 5 días de 7,6 horas.' },
          { type: 'cta', text: 'Mirá tu total de 88 días actualizarse solo a medida que registrás turnos — gratis.', label: 'Empezá gratis', to: '/register' },
          { type: 'note', text: 'Solo orientación general. El Department of Home Affairs fija y actualiza estas reglas: confirmá siempre los requisitos vigentes en immi.homeaffairs.gov.au.' },
        ],
      },
      fr: {
        title: 'Comment les jours de visa sont calculés : les 88 jours semaine par semaine',
        description:
          'Comment fonctionne vraiment le décompte des 88 jours du Working Holiday Visa : une semaine à temps plein compte les 7 jours, le temps partiel compte les jours travaillés et une longue journée reste une journée. Exemples et nombre de semaines nécessaires.',
        content: [
          { type: 'p', text: 'Presque tous les backpackers comptent mal leurs 88 jours. Certains ne comptent que les jours où ils sont allés travailler, ce qui sous-estime le temps plein. D’autres utilisent un tableau d’heures trouvé en ligne qui transforme un long service en deux jours, ce qui surestime. Ce guide explique la règle décrite par Home Affairs et déroule des semaines réelles pour que tu vérifies ton propre total.' },
          { type: 'h2', text: 'La règle en une phrase' },
          { type: 'p', text: 'Il te faut **le même nombre de journées ou de services normaux qu’un salarié à temps plein de ton poste et de ton secteur sur 88 jours calendaires** (179 pour une troisième année, effectués pendant ton deuxième visa). Tout le reste en découle.' },
          { type: 'h2', text: 'Trois choses qui décident de ton total' },
          { type: 'ul', items: [
            '**Des jours calendaires, pas des services.** Avec une semaine à temps plein de 5 jours, chaque journée normale travaillée vaut 7 ÷ 5 = 1,4 jour calendaire, week-end compris. Une semaine à temps plein compte les 7, et une semaine ne compte jamais plus.',
            '**Temps partiel et occasionnel comptent pareil.** Chaque jour ajoute 1,4, atteindre 88 (ou 120) prend juste plus de temps.',
            '**Une date vaut au plus une journée normale.** Un service de 12 heures, ou un service à la ferme plus un au café le même jour, reste une journée. Les journées courtes comptent au prorata : une demi-journée normale (7,6 h par défaut) compte pour moitié.',
          ] },
          { type: 'note', text: 'Il n’existe pas de barème officiel heures-jours. Les jours fériés et congés maladie payés comptent ; les jours non payés, y compris ceux perdus à cause de la météo, non.' },
          { type: 'h2', text: 'Exemple 1 — une semaine de récolte à temps plein' },
          { type: 'p', text: 'Maria cueille des fraises du lundi au samedi, environ 7 heures par jour : 6 jours et **42 heures**. C’est une semaine à temps plein, elle compte donc pour **7 jours de visa**, dimanche compris.' },
          { type: 'h2', text: 'Exemple 2 — de longs services, moins de jours' },
          { type: 'p', text: 'Tom fait quatre services de 9 heures dans un hangar d’emballage : **36 heures** en 4 jours. Chaque longue journée reste une journée normale, la semaine vaut donc 4 × 1,4 = **5,6 jours de visa**. Les heures en plus ne font pas un cinquième jour. Un tableau d’heures lui en aurait donné 7 : c’est ce genre d’excès qui fait remettre une demande en question.' },
          { type: 'h2', text: 'Exemple 3 — une semaine à temps partiel' },
          { type: 'p', text: 'Lena fait trois services de 4 heures dans un café d’une ville régionale. Chacun vaut environ une demi-journée normale (4 ÷ 7,6), la semaine vaut donc 3 × 0,53 × 1,4 = environ **2,2 jours de visa**. Le temps partiel compte, il avance juste lentement.' },
          { type: 'h2', text: 'Un mois complet' },
          { type: 'p', text: 'Disons qu’un mois ressemble à ça :' },
          { type: 'ul', items: [
            'Semaine 1 : 6 jours, 42 heures (temps plein) → 7 jours',
            'Semaine 2 : 4 jours de 9 heures → 5,6 jours',
            'Semaine 3 : 5 jours de 6 heures (30 heures) → environ 5,5 jours (7 si 6 heures est la journée normale de ce poste)',
            'Semaine 4 : 5 jours de 7,6 heures (38 heures) → 7 jours',
          ] },
          { type: 'p', text: 'Total du mois = 7 + 5,6 + 5,5 + 7 = **environ 25,1 jours de visa**. Ce sont les semaines à temps plein qui font avancer le total le plus vite.' },
          { type: 'h2', text: 'Combien de semaines pour atteindre 88 jours ?' },
          { type: 'p', text: 'Cela dépend du nombre de jours travaillés par semaine :' },
          { type: 'ul', items: [
            'Temps plein chaque semaine → 7 jours/semaine → environ 13 semaines pour 88, 18 pour 120',
            '4 journées complètes par semaine → 5,6 jours/semaine → 16 semaines pour 88, 22 pour 120',
            '3 journées complètes par semaine → 4,2 jours/semaine → 21 semaines pour 88, 29 pour 120',
            '2 journées complètes par semaine → 2,8 jours/semaine → 32 semaines pour 88, 43 pour 120',
          ] },
          { type: 'note', text: 'Voilà pourquoi un travail régulier à temps plein est la voie la plus rapide, et pourquoi des services à temps partiel éparpillés peuvent étaler « 88 jours » sur presque toute ton année de visa.' },
          { type: 'h2', text: 'Suis le calcul automatiquement' },
          { type: 'p', text: 'Orary le fait pour toi : enregistre tes services et il les regroupe en semaines du lundi au dimanche, convertit les jours travaillés en jours calendaires et affiche un total en direct vers 120 jours (88 si tu déposes avant le 28 février 2027) ou 179 jours pour une troisième année. Il utilise tes heures payées (pause non payée déduite), et tu peux régler les jours à temps plein et la journée normale de chaque emploi si ton poste n’est pas de 5 jours de 7,6 heures.' },
          { type: 'cta', text: 'Vois ton total de 88 jours se mettre à jour tout seul à mesure que tu enregistres tes services — gratuit.', label: 'Commence gratuitement', to: '/register' },
          { type: 'note', text: 'Orientation générale uniquement. Le Department of Home Affairs fixe et met à jour ces règles : vérifie toujours les exigences en vigueur sur immi.homeaffairs.gov.au.' },
        ],
      },
    },
  },

  {
    slug: 'best-apps-casual-workers-2026',
    title: 'Best Apps for Casual Workers in 2026',
    description:
      'Most "best scheduling app" lists are written for bosses. Here is an honest comparison from the worker\'s side — what a casual, multi-job worker actually needs to track shifts and real pay in 2026.',
    date: '2026-06-15',
    readingTime: 7,
    topic: 'shifts',
    countries: [],
    content: [
      {
        type: 'p',
        text: "Search \"best app for shifts\" and almost every result is built for **employers** — the business pays, a manager builds the roster, and you're just slotted in. But if you're a **casual worker juggling one or more jobs**, you need the opposite: something that tracks *your* shifts and *your* real pay, no matter who you work for. Here's an honest look from the worker's side.",
      },
      { type: 'h2', text: 'What a casual worker actually needs (vs an employer)' },
      {
        type: 'ul',
        items: [
          'Track **your own** shifts across multiple employers — not just one roster.',
          'See **real earnings**, including penalty rates for nights and weekends.',
          'Keep your own record as a check against what the boss says you worked.',
          "Not depend on your employer adopting any particular system.",
          'Be free — casual pay is tight enough already.',
        ],
      },
      { type: 'h2', text: 'The popular apps — and who they are really for' },
      {
        type: 'p',
        text: 'Homebase, Deputy and When I Work are excellent — for **businesses**. They are scheduling and time-clock tools the employer pays for and controls. As a casual employee you might clock in with one, but you can’t use it to track pay across several jobs, and you don’t own the data.',
      },
      {
        type: 'table',
        headers: ['Tool', 'Built for', 'Who pays', 'Multi-employer', 'Price'],
        rows: [
          ['Homebase', 'Employers', 'The business', 'No', 'Free ≤20 staff, then ~$30/mo'],
          ['Deputy', 'Employers', 'The business', 'No', '~$5.50 / user / mo'],
          ['When I Work', 'Employers', 'The business', 'No', '~$2.50–$5 / user / mo'],
          ['Gridwise / Para', 'Workers (gig, US only)', 'The worker', '—', 'Free + paid'],
          ['MyVisaTracker', 'Workers (visa days only)', 'The worker', 'No', 'Free'],
          ['**Orary**', '**Workers (any job)**', '**The worker**', '**Yes**', '**Free**'],
        ],
      },
      {
        type: 'p',
        text: 'The pattern is hard to miss: the big names are **built for employers** — the business pays and the manager runs the roster. Orary is **built for the worker**: you own it, it’s free, and it follows you across every job.',
      },
      { type: 'h2', text: 'The gap: worker-side tools' },
      {
        type: 'p',
        text: "Notice the pattern — almost everything is employer-side. The handful of worker-first tools are narrow: gig apps like Gridwise are US-focused and only for drivers; visa trackers only count days. There's very little for the everyday casual worker who just wants to log shifts and know what they earned.",
      },
      {
        type: 'p',
        text: 'That gap is exactly why Orary exists: it’s **free and worker-side**, works across multiple employers, calculates earnings with your own rates (day/afternoon/night/weekend), handles delivery and gig income, and — uniquely — tracks your Australian Working Holiday Visa 88/120-day progress alongside everything else.',
      },
      { type: 'h2', text: 'How to choose' },
      {
        type: 'ul',
        items: [
          'If you **manage a team** → Homebase, Deputy or When I Work.',
          'If you **drive gig in the US** → Gridwise or Para.',
          'If you **only need visa-day counting** → a basic visa tracker.',
          'If you’re a **worker who wants shifts + real pay in one place** (and the 88 or 120 visa days if you’re on a WHV) → Orary.',
        ],
      },
      {
        type: 'cta',
        text: 'Track your shifts and real earnings across every job — free, no credit card.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Prices and positioning are as of 2026 and change often — check each provider’s current site before deciding.',
      },
    ],
    related: ['is-delivery-driving-worth-it', 'track-88-days-working-holiday-visa', 'budgeting-irregular-income', 'how-orary-calculates-earnings'],
  },

  {
    slug: 'working-holiday-maker-tax-refund-australia',
    title: 'Working Holiday Maker Tax in Australia (and How to Get a Refund)',
    description:
      'How working holiday makers are taxed in Australia, why so many backpackers overpay, and a worked example of the refund you can claim back — plus your superannuation (DASP).',
    date: '2026-06-15',
    readingTime: 8,
    topic: 'tax',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "Thousands of backpackers leave Australia having **overpaid tax** and never claim it back. If you worked here on a 417 or 462 Working Holiday Visa, you might be owed hundreds — sometimes thousands — of dollars. Here's how working holiday maker (WHM) tax actually works, and how to know if there's a refund waiting for you.",
      },
      { type: 'h2', text: 'How working holiday makers are taxed' },
      {
        type: 'p',
        text: 'WHMs are taxed under a special schedule. Unlike residents, you do **not** get the tax-free threshold — you pay from the first dollar:',
      },
      {
        type: 'table',
        headers: ['Income (per year)', 'WHM tax rate'],
        rows: [
          ['$0 – $45,000', '15%'],
          ['$45,001 – $135,000', '30%'],
          ['$135,001 – $190,000', '37%'],
          ['$190,001+', '45%'],
        ],
      },
      {
        type: 'note',
        text: 'This only applies if your employer is **registered** with the ATO as an employer of working holiday makers. If they are **not** registered, they must withhold **30% from the very first dollar** — which is exactly how over-withholding (and refunds) happen.',
      },
      { type: 'h2', text: 'Why you might be owed a refund' },
      {
        type: 'ul',
        items: [
          'Your employer **wasn’t registered** and withheld 30% when you should have paid 15%.',
          'Too much PAYG tax was withheld from your pay across the year.',
          'You have **work-related deductions** (tools, uniforms, vehicle/mileage) that lower your taxable income.',
        ],
      },
      { type: 'h2', text: 'Worked example — the unregistered-employer refund' },
      {
        type: 'p',
        text: 'Jess earns **$30,000** for the year on a Working Holiday Visa. Her employer wasn’t registered, so they withheld 30% the whole time = **$9,000 withheld**. But as a WHM her actual tax on $30,000 is just 15% = **$4,500**. At tax time she lodges a return and gets back the difference: **$9,000 − $4,500 = $4,500 refund**.',
      },
      { type: 'h2', text: 'Worked example — with deductions' },
      {
        type: 'p',
        text: 'Same $30,000, but Jess also did delivery and tracked **$1,500** of vehicle and phone expenses. Her taxable income drops to $28,500, so her tax is 15% × $28,500 = **$4,275**. Those deductions added another **$225** to her refund — which is why keeping receipts and tracking your work expenses all year pays off.',
      },
      { type: 'h2', text: 'Don’t forget your superannuation (DASP)' },
      {
        type: 'p',
        text: 'On top of income tax, your employer paid **superannuation** (retirement savings) on your behalf. When you leave Australia permanently and your visa expires, you can claim it back through the **Departing Australia Superannuation Payment (DASP)**. It’s taxed at a high rate for WHMs, but on months of full-time work it can still be a meaningful lump sum — don’t walk away from it.',
      },
      { type: 'h2', text: 'What you need to lodge' },
      {
        type: 'ul',
        items: [
          'Your Tax File Number (TFN).',
          'Income statements / payslips from every employer.',
          'Records of any work-related deductions.',
          'Lodge from 1 July (end of the financial year) via myTax or a registered tax agent.',
        ],
      },
      { type: 'h2', text: 'Track it through the year, not at the end' },
      {
        type: 'p',
        text: 'The backpackers who get the biggest refunds are the ones who kept records as they went. Orary can read your payslips, track your gross pay and tax withheld, log delivery expenses for deductions, and give you a running estimate of your income tax — so there are no surprises when you lodge.',
      },
      {
        type: 'cta',
        text: 'Keep your payslips and tax estimate in one place all year.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'General information only, not tax advice. Rates and rules change — confirm at ato.gov.au or speak to a registered tax agent before lodging.',
      },
    ],
    related: ['working-holiday-visa-days-calculator', 'track-88-days-working-holiday-visa', 'claim-super-dasp-working-holiday'],
    translations: {
      es: {
        title: 'Impuestos del Working Holiday Maker en Australia (y cómo pedir el reembolso)',
        description:
          'Cómo se le cobran impuestos a los working holiday makers en Australia, por qué tantos backpackers pagan de más, y un ejemplo trabajado del reembolso que podés reclamar — más tu jubilación (DASP).',
        content: [
          { type: 'p', text: 'Miles de backpackers se van de Australia habiendo **pagado impuestos de más** y nunca los reclaman. Si trabajaste acá con una Working Holiday Visa 417 o 462, podrían deberte cientos — a veces miles — de dólares. Acá está cómo funciona de verdad el impuesto del working holiday maker (WHM) y cómo saber si tenés un reembolso esperándote.' },
          { type: 'h2', text: 'Cómo se le cobran impuestos a los working holiday makers' },
          { type: 'p', text: 'Los WHM tributan bajo una escala especial. A diferencia de los residentes, **no** tenés el mínimo no imponible — pagás desde el primer dólar:' },
          { type: 'table', headers: ['Ingreso (por año)', 'Tasa WHM'], rows: [
            ['$0 – $45,000', '15%'],
            ['$45,001 – $135,000', '30%'],
            ['$135,001 – $190,000', '37%'],
            ['$190,001+', '45%'],
          ] },
          { type: 'note', text: 'Esto solo aplica si tu empleador está **registrado** ante la ATO como empleador de working holiday makers. Si **no** está registrado, debe retener el **30% desde el primer dólar** — que es exactamente como se produce la retención de más (y los reembolsos).' },
          { type: 'h2', text: 'Por qué podrían deberte un reembolso' },
          { type: 'ul', items: [
            'Tu empleador **no estaba registrado** y retuvo 30% cuando deberías haber pagado 15%.',
            'Se retuvo demasiado impuesto PAYG de tu sueldo a lo largo del año.',
            'Tenés **deducciones laborales** (herramientas, uniformes, vehículo/kilómetros) que bajan tu ingreso gravable.',
          ] },
          { type: 'h2', text: 'Ejemplo trabajado — el reembolso por empleador no registrado' },
          { type: 'p', text: 'Jess gana **$30,000** en el año con una Working Holiday Visa. Su empleador no estaba registrado, así que le retuvieron 30% todo el tiempo = **$9,000 retenidos**. Pero como WHM su impuesto real sobre $30,000 es solo 15% = **$4,500**. En la temporada de impuestos presenta su declaración y recupera la diferencia: **$9,000 − $4,500 = $4,500 de reembolso**.' },
          { type: 'h2', text: 'Ejemplo trabajado — con deducciones' },
          { type: 'p', text: 'Los mismos $30,000, pero Jess además hizo delivery y registró **$1,500** de gastos de vehículo y teléfono. Su ingreso gravable baja a $28,500, así que su impuesto es 15% × $28,500 = **$4,275**. Esas deducciones sumaron otros **$225** a su reembolso — por eso guardar recibos y registrar tus gastos laborales todo el año rinde.' },
          { type: 'h2', text: 'No te olvides de tu jubilación (DASP)' },
          { type: 'p', text: 'Además del impuesto a las ganancias, tu empleador pagó **superannuation** (ahorro jubilatorio) en tu nombre. Cuando te vas de Australia de forma permanente y tu visa vence, podés reclamarlo con el **Departing Australia Superannuation Payment (DASP)**. Para los WHM tributa a una tasa alta, pero con meses de trabajo a tiempo completo igual puede ser una suma importante — no la dejes ahí.' },
          { type: 'h2', text: 'Qué necesitás para presentar' },
          { type: 'ul', items: [
            'Tu Tax File Number (TFN).',
            'Income statements / payslips de cada empleador.',
            'Registros de cualquier deducción laboral.',
            'Presentá desde el 1 de julio (fin del año fiscal) por myTax o un agente fiscal registrado.',
          ] },
          { type: 'h2', text: 'Registralo durante el año, no al final' },
          { type: 'p', text: 'Los backpackers que reciben los reembolsos más grandes son los que llevaron registros sobre la marcha. Orary puede leer tus payslips, registrar tu sueldo bruto y el impuesto retenido, anotar gastos de delivery para deducciones y darte una estimación en vivo de tu impuesto — así no hay sorpresas al presentar.' },
          { type: 'cta', text: 'Tené tus payslips y tu estimación de impuestos en un solo lugar todo el año.', label: 'Empezá gratis', to: '/register' },
          { type: 'note', text: 'Solo información general, no asesoramiento fiscal. Las tasas y reglas cambian — confirmá en ato.gov.au o hablá con un agente fiscal registrado antes de presentar.' },
        ],
      },
      fr: {
        title: 'Impôts du Working Holiday Maker en Australie (et comment obtenir un remboursement)',
        description:
          'Comment les working holiday makers sont imposés en Australie, pourquoi tant de backpackers paient trop, et un exemple chiffré du remboursement que tu peux récupérer — plus ta retraite (DASP).',
        content: [
          { type: 'p', text: "Des milliers de backpackers quittent l'Australie après avoir **trop payé d'impôts** sans jamais les récupérer. Si tu as travaillé ici avec un Working Holiday Visa 417 ou 462, on pourrait te devoir des centaines — parfois des milliers — de dollars. Voici comment fonctionne vraiment l'impôt du working holiday maker (WHM) et comment savoir si un remboursement t'attend." },
          { type: 'h2', text: 'Comment les working holiday makers sont imposés' },
          { type: 'p', text: 'Les WHM sont imposés selon un barème spécial. Contrairement aux résidents, tu n’as **pas** d’abattement de base — tu paies dès le premier dollar :' },
          { type: 'table', headers: ['Revenu (par an)', 'Taux WHM'], rows: [
            ['$0 – $45,000', '15%'],
            ['$45,001 – $135,000', '30%'],
            ['$135,001 – $190,000', '37%'],
            ['$190,001+', '45%'],
          ] },
          { type: 'note', text: 'Cela ne s’applique que si ton employeur est **enregistré** auprès de l’ATO comme employeur de working holiday makers. S’il **n’est pas** enregistré, il doit retenir **30% dès le premier dollar** — c’est exactement ainsi que survient le sur-prélèvement (et les remboursements).' },
          { type: 'h2', text: 'Pourquoi on pourrait te devoir un remboursement' },
          { type: 'ul', items: [
            'Ton employeur **n’était pas enregistré** et a retenu 30% alors que tu aurais dû payer 15%.',
            'Trop d’impôt PAYG a été retenu sur ta paie au cours de l’année.',
            'Tu as des **déductions liées au travail** (outils, uniformes, véhicule/kilomètres) qui réduisent ton revenu imposable.',
          ] },
          { type: 'h2', text: 'Exemple chiffré — le remboursement employeur non enregistré' },
          { type: 'p', text: 'Jess gagne **$30,000** sur l’année avec un Working Holiday Visa. Son employeur n’était pas enregistré, donc on lui a retenu 30% tout du long = **$9,000 retenus**. Mais en tant que WHM son impôt réel sur $30,000 n’est que de 15% = **$4,500**. À la période fiscale elle dépose sa déclaration et récupère la différence : **$9,000 − $4,500 = $4,500 de remboursement**.' },
          { type: 'h2', text: 'Exemple chiffré — avec déductions' },
          { type: 'p', text: 'Les mêmes $30,000, mais Jess a aussi fait de la livraison et noté **$1,500** de frais de véhicule et de téléphone. Son revenu imposable tombe à $28,500, donc son impôt est de 15% × $28,500 = **$4,275**. Ces déductions ont ajouté **$225** de plus à son remboursement — d’où l’intérêt de garder les reçus et de suivre tes frais professionnels toute l’année.' },
          { type: 'h2', text: 'N’oublie pas ta retraite (DASP)' },
          { type: 'p', text: 'En plus de l’impôt sur le revenu, ton employeur a versé une **superannuation** (épargne retraite) en ton nom. Quand tu quittes l’Australie définitivement et que ton visa expire, tu peux la récupérer via le **Departing Australia Superannuation Payment (DASP)**. Elle est imposée à un taux élevé pour les WHM, mais après des mois de travail à temps plein, cela peut quand même représenter une somme appréciable — ne l’abandonne pas.' },
          { type: 'h2', text: 'Ce qu’il te faut pour déposer' },
          { type: 'ul', items: [
            'Ton Tax File Number (TFN).',
            'Les income statements / fiches de paie de chaque employeur.',
            'Les justificatifs de toute déduction liée au travail.',
            'Dépose à partir du 1er juillet (fin de l’année fiscale) via myTax ou un agent fiscal enregistré.',
          ] },
          { type: 'h2', text: 'Suis-le pendant l’année, pas à la fin' },
          { type: 'p', text: 'Les backpackers qui obtiennent les plus gros remboursements sont ceux qui ont tenu des registres au fil de l’eau. Orary peut lire tes fiches de paie, suivre ton salaire brut et l’impôt retenu, noter tes frais de livraison pour les déductions et te donner une estimation en direct de ton impôt — pour zéro surprise au moment de déposer.' },
          { type: 'cta', text: 'Garde tes fiches de paie et ton estimation d’impôt au même endroit toute l’année.', label: 'Commence gratuitement', to: '/register' },
          { type: 'note', text: 'Information générale uniquement, pas un conseil fiscal. Les taux et règles changent — vérifie sur ato.gov.au ou parle à un agent fiscal enregistré avant de déposer.' },
        ],
      },
    },
  },

  {
    slug: 'is-delivery-driving-worth-it',
    title: 'Is Delivery Driving Worth It? How to Calculate Your Real Hourly Rate',
    description:
      'The app says $25/hour, but that is not what you keep. Here is the simple formula to work out your real delivery hourly rate after fuel and dead time — with a worked Friday-night example.',
    date: '2026-06-15',
    updated: '2026-12-28',
    readingTime: 7,
    topic: 'delivery',
    countries: [],
    content: [
      {
        type: 'p',
        text: "Delivery apps love to show a big number — \"earn up to $30/hour!\" — but that's the rate **before** fuel, before vehicle wear, and before all the time you spend waiting for orders. Your **real** hourly rate is what actually lands in your pocket per hour online. Here's how to work it out, and a real example.",
      },
      { type: 'h2', text: 'The real-rate formula' },
      {
        type: 'p',
        text: '**Real hourly rate = (total earnings − running costs) ÷ total hours online.** The key is "hours online", not "hours with an order" — the dead time between deliveries is unpaid, and it counts against your rate.',
      },
      { type: 'h2', text: 'Worked example — a Friday night shift' },
      {
        type: 'p',
        text: 'You’re online for **5 hours** and earn **$120** in fees and tips. You drive **80 km** and spend about **$13** on fuel. So your net is $120 − $13 = **$107**, over 5 hours online = **$21.40/hour**. Not the $30 the app promised — but not bad, *if* Friday nights are consistently this busy. A quiet Tuesday with 2 hours of orders spread across 5 hours online tells a very different story.',
      },
      { type: 'h2', text: "The hidden costs people forget" },
      {
        type: 'table',
        headers: ['Cost', 'Why it matters'],
        rows: [
          ['Fuel', 'The obvious one — track it every shift.'],
          ['Vehicle wear & servicing', 'Tyres, brakes, oil, depreciation add up per km.'],
          ['Phone & data', 'You’re using your own device and plan.'],
          ['No super, leave or sick pay', 'As a contractor you fund your own safety net.'],
          ['Tax', 'You set aside your own — but you can also deduct (see below).'],
        ],
      },
      { type: 'h2', text: 'The tax flip side — claim your kilometres' },
      {
        type: 'p',
        text: 'Those costs aren’t all bad news. If you deliver by car in Australia, you can deduct work kilometres at the ATO rate (**$0.91/km** in 2026–27, up to 5,000 km a year). That 80 km Friday night is **80 × $0.91 = $73** off your taxable income. On a motorbike you deduct the work share of your actual costs instead. Either way the kilometres are your proof, so track them from day one.',
      },
      { type: 'h2', text: 'So, is it worth it?' },
      {
        type: 'p',
        text: "It depends entirely on *your* real rate in *your* city, on *your* busy days — not the app's headline number. The only way to know is to track a few weeks honestly: earnings, fuel, kilometres and hours online. Then compare your real $/hour to other work you could do.",
      },
      { type: 'h2', text: 'Track your real rate automatically' },
      {
        type: 'p',
        text: 'Orary’s delivery mode is built for exactly this: log each session’s earnings, tips, kilometres and fuel, and it shows your real per-hour and per-order rates, your estimated mileage deduction, and a breakdown by platform — so you can see at a glance which apps and shifts are actually worth your time.',
      },
      {
        type: 'cta',
        text: 'See your real delivery hourly rate — across every platform, free.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Figures are illustrative examples. Fuel, rates and the ATO cents-per-km amount change — confirm current figures at ato.gov.au.',
      },
    ],
    related: ['best-apps-casual-workers-2026', 'working-holiday-maker-tax-refund-australia', 'best-vehicle-for-delivery', 'delivery-rider-tax-deductions'],
  },

  {
    slug: 'specified-work-eligible-postcodes-australia',
    rulesNotice: 'whm2027',
    title: 'Specified Work & Eligible Postcodes for Your Second-Year Visa (417 & 462)',
    description:
      'Not all work counts toward your 88 days, and the wrong postcode means zero progress — and the rules are different for the 417 and the 462. Here is what qualifies, where it counts for each visa, and how to check a job before you take it.',
    date: '2026-06-15',
    updated: '2026-12-14',
    readingTime: 10,
    topic: 'visa',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "You can work 88 days straight and still get knocked back for a second year — if the **job type** or the **postcode** doesn't count. Two things have to be true at the same time: the work must be an eligible **specified work** category, and it must be in an eligible **area**. Get either wrong and those days are worth zero.",
      },
      {
        type: 'p',
        text: "And here is the part most guides skip: the rules are **not the same for the two working holiday visas**. The subclass 417 and the subclass 462 count work in different places. Before anything else, you need to know which one you hold.",
      },
      { type: 'h2', text: 'First: 417 or 462?' },
      {
        type: 'p',
        text: 'The **417 (Working Holiday)** is for passports like the UK, Ireland, Germany, France, Canada, Italy, Japan and Korea. The **462 (Work and Holiday)** is for countries like the USA, China, Spain, Argentina, Indonesia and Vietnam, and it adds education and English requirements. They look identical on paper — but for your second year, where your 88 days count is different. Use the switch below.',
      },
      { type: 'embed', component: 'auRegionExplorer' },
      { type: 'h2', text: 'What counts as specified work' },
      {
        type: 'ul',
        items: [
          'Plant and animal cultivation — fruit picking, harvesting, pruning, planting, shearing, dairy and general farm work.',
          'Fishing and pearling.',
          'Tree farming and felling.',
          'Mining.',
          'Construction.',
          'Bushfire, flood and natural-disaster recovery work.',
          'Tourism and hospitality — but only in eligible northern, remote or very remote areas (this is mainly a 462 pathway).',
        ],
      },
      { type: 'h2', text: 'What usually does NOT count' },
      {
        type: 'p',
        text: 'Hospitality or retail in a **major city**, office and admin work, au pair or domestic roles, and unpaid "volunteering" for accommodation typically do not qualify. Example: waitressing in central Sydney = no. The same job in an eligible northern town on a 462 = potentially yes. The job title alone never tells you — the **category plus the location plus your visa** do.',
      },
      { type: 'h2', text: 'Why the 462 trips people up' },
      {
        type: 'p',
        text: 'On a 417, specified work counts across **regional Australia** — whole states (NT, SA, Tasmania) or everything outside the big cities. On a 462, most specified work has to be done in **Northern Australia: north of the Tropic of Capricorn** — think Cairns, Townsville, Darwin, Katherine, Broome and Mount Isa. A farm job that earns a 417 holder their second year can earn a 462 holder nothing if it sits south of that line. Same work, same country, different result.',
      },
      { type: 'h2', text: '417 vs 462 at a glance' },
      {
        type: 'table',
        headers: ['', 'Subclass 417', 'Subclass 462'],
        rows: [
          ['Type', 'Working Holiday', 'Work and Holiday'],
          ['Example passports', 'UK, Ireland, Germany, France, Canada', 'USA, China, Spain, Argentina, Vietnam'],
          ['Education / English test', '✗', '✓'],
          ['Days for 2nd year', '120 days (88 if you lodge by 28 Feb 2027)', '120 days (88 if you lodge by 28 Feb 2027)'],
          ['Where the work counts', 'Regional Australia', 'Mostly Northern Australia'],
          ['Second year without specified work', 'UK only (from Jul 2024)', '✗'],
        ],
      },
      { type: 'h2', text: 'How to check a job before you take it' },
      {
        type: 'ul',
        items: [
          'Confirm the **job category** is on the current specified-work list for *your* subclass.',
          'Check the workplace **postcode** against the eligible list — and remember 462 holders mostly need to be north of the Tropic of Capricorn.',
          'Ask the employer up front if they can provide **payslips** and sign a **letter confirming your work** — no evidence, no days.',
        ],
      },
      {
        type: 'note',
        text: '**Pro tip:** confirm the postcode *before* you accept the job, not after. Backpackers lose whole seasons working hard in the wrong town. One check on the Home Affairs site saves three months.',
      },
      { type: 'h2', text: 'Frequently asked questions' },
      {
        type: 'faq',
        items: [
          {
            q: 'Do the 417 and 462 have the same eligible postcodes?',
            a: 'No. The 417 counts specified work across regional Australia. The 462 mostly requires work in Northern Australia (north of the Tropic of Capricorn), with some industries tied to specific regions. Always check the list for your exact subclass.',
          },
          {
            q: 'How many days do I actually need?',
            a: '120 days (about 4 months) of specified work for a second year, or 88 days if you finish them and lodge by 28 February 2027, and 6 months for a third year. Days are counted from your hours, so part-time work stretches over more calendar days.',
          },
          {
            q: 'Does hospitality work count?',
            a: 'Only in specific cases — mainly tourism and hospitality in eligible northern, remote or very remote areas, which is largely a 462 pathway. Hospitality in a capital city never counts.',
          },
          {
            q: 'Does the work have to be paid?',
            a: 'Yes — it must be paid at the correct award rate. Working for accommodation instead of wages does not count, and underpayment can invalidate your days. Declared natural-disaster volunteer work is the main exception.',
          },
          {
            q: 'What evidence do I need to keep?',
            a: 'Payslips, your employer\'s ABN, and a signed letter confirming your dates, tasks and location. Keep a personal log of every shift, date and postcode too — if Home Affairs queries a claim, the burden of proof is on you.',
          },
        ],
      },
      {
        type: 'cta',
        text: 'Log every qualifying shift with its date and platform, and watch your 88-day total build automatically — evidence ready if you are ever asked.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'sources',
        title: 'Sources',
        items: [
          { label: 'Department of Home Affairs — Specified work for the Working Holiday visa (subclass 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-subclass-417-work' },
          { label: 'Department of Home Affairs — Specified work for the Work and Holiday visa (subclass 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work' },
          { label: 'Eligible regional postcodes by state and territory', url: 'https://www.australia-backpackersguide.com/eligible-areas-second-year-visa-australia/' },
        ],
      },
      {
        type: 'note',
        text: 'Categories, regions and postcodes change. Always confirm the current lists for your visa subclass at immi.homeaffairs.gov.au before starting work.',
      },
    ],
    related: ['track-88-days-working-holiday-visa', 'working-holiday-visa-evidence-payslips', 'subclass-417-vs-462-working-holiday'],
    translations: {
      es: {
        title: 'Trabajo especificado y códigos postales elegibles para tu visa de segundo año (417 y 462)',
        description:
          'No todo el trabajo cuenta para tus 88 días, y un código postal equivocado significa cero progreso — y las reglas son distintas para la 417 y la 462. Acá tenés qué califica, dónde cuenta según cada visa y cómo chequear un trabajo antes de aceptarlo.',
        content: [
          { type: 'p', text: 'Podés trabajar 88 días seguidos y aun así que te rechacen el segundo año — si el **tipo de trabajo** o el **código postal** no cuentan. Tienen que cumplirse dos cosas al mismo tiempo: el trabajo tiene que ser una categoría elegible de **trabajo especificado**, y tiene que estar en una **zona** elegible. Si te equivocás en cualquiera de las dos, esos días valen cero.' },
          { type: 'p', text: 'Y acá está lo que la mayoría de las guías se saltea: las reglas **no son iguales para las dos visas de working holiday**. La subclase 417 y la subclase 462 cuentan el trabajo en lugares distintos. Antes que nada, necesitás saber cuál tenés.' },
          { type: 'h2', text: 'Primero: ¿417 o 462?' },
          { type: 'p', text: 'La **417 (Working Holiday)** es para pasaportes como Reino Unido, Irlanda, Alemania, Francia, Canadá, Italia, Japón y Corea. La **462 (Work and Holiday)** es para países como EE.UU., China, España, Argentina, Indonesia y Vietnam, y suma requisitos de educación e inglés. En el papel se ven idénticas — pero para tu segundo año, dónde cuentan tus 88 días es diferente. Usá el selector de abajo.' },
          { type: 'embed', component: 'auRegionExplorer' },
          { type: 'h2', text: 'Qué cuenta como trabajo especificado' },
          { type: 'ul', items: [
            'Cultivo de plantas y animales — cosecha de fruta, recolección, poda, plantación, esquila, tambo y trabajo de campo en general.',
            'Pesca y perlería.',
            'Silvicultura y tala de árboles.',
            'Minería.',
            'Construcción.',
            'Trabajo de recuperación tras incendios, inundaciones y desastres naturales.',
            'Turismo y hostelería — pero solo en zonas elegibles del norte, remotas o muy remotas (esto es principalmente una vía de la 462).',
          ] },
          { type: 'h2', text: 'Qué normalmente NO cuenta' },
          { type: 'p', text: 'Hostelería o retail en una **ciudad grande**, trabajo de oficina/administrativo, roles de au pair o domésticos, y "voluntariado" no pago a cambio de alojamiento normalmente no califican. Ejemplo: ser camarera en el centro de Sídney = no. El mismo trabajo en un pueblo elegible del norte con una 462 = potencialmente sí. El puesto solo nunca te lo dice — lo definen la **categoría más la ubicación más tu visa**.' },
          { type: 'h2', text: 'Por qué la 462 hace tropezar a tanta gente' },
          { type: 'p', text: 'Con una 417, el trabajo especificado cuenta en toda la **Australia regional** — estados enteros (NT, SA, Tasmania) o todo lo que esté fuera de las grandes ciudades. Con una 462, la mayoría del trabajo especificado tiene que hacerse en el **Norte de Australia: al norte del Trópico de Capricornio** — pensá en Cairns, Townsville, Darwin, Katherine, Broome y Mount Isa. Un trabajo de granja que le da el segundo año a alguien con una 417 puede no darle nada a alguien con una 462 si está al sur de esa línea. Mismo trabajo, mismo país, resultado distinto.' },
          { type: 'h2', text: '417 vs 462 de un vistazo' },
          { type: 'table', headers: ['', 'Subclase 417', 'Subclase 462'], rows: [
            ['Tipo', 'Working Holiday', 'Work and Holiday'],
            ['Pasaportes de ejemplo', 'Reino Unido, Irlanda, Alemania, Francia, Canadá', 'EE.UU., China, España, Argentina, Vietnam'],
            ['Examen de educación / inglés', '✗', '✓'],
            ['Días para el 2º año', '120 días (88 si presentás hasta el 28/2/2027)', '120 días (88 si presentás hasta el 28/2/2027)'],
            ['Dónde cuenta el trabajo', 'Australia regional', 'Mayormente Norte de Australia'],
            ['Segundo año sin trabajo especificado', 'Solo Reino Unido (desde jul. 2024)', '✗'],
          ] },
          { type: 'h2', text: 'Cómo chequear un trabajo antes de aceptarlo' },
          { type: 'ul', items: [
            'Confirmá que la **categoría del trabajo** esté en la lista vigente de trabajo especificado de *tu* subclase.',
            'Chequeá el **código postal** del lugar contra la lista de elegibles — y acordate que los de la 462 mayormente deben estar al norte del Trópico de Capricornio.',
            'Preguntale al empleador de entrada si puede darte **payslips** y firmar una **carta que confirme tu trabajo** — sin evidencia, no hay días.',
          ] },
          { type: 'note', text: '**Pro tip:** confirmá el código postal *antes* de aceptar el trabajo, no después. Muchos backpackers pierden temporadas enteras laburando duro en el pueblo equivocado. Un chequeo en el sitio de Home Affairs te ahorra tres meses.' },
          { type: 'h2', text: 'Preguntas frecuentes' },
          { type: 'faq', items: [
            { q: '¿La 417 y la 462 tienen los mismos códigos postales elegibles?', a: 'No. La 417 cuenta el trabajo especificado en toda la Australia regional. La 462 mayormente requiere trabajo en el Norte de Australia (al norte del Trópico de Capricornio), con algunas industrias atadas a regiones específicas. Chequeá siempre la lista de tu subclase exacta.' },
            { q: '¿Cuántos días necesito realmente?', a: '120 días (unos 4 meses) de trabajo especificado para un segundo año, o 88 si los terminás y presentás hasta el 28 de febrero de 2027, y 6 meses para un tercero. Los días se cuentan según tus horas, así que el trabajo part-time se estira sobre más días de calendario.' },
            { q: '¿La hostelería cuenta?', a: 'Solo en casos específicos — principalmente turismo y hostelería en zonas elegibles del norte, remotas o muy remotas, que es mayormente una vía de la 462. La hostelería en una ciudad capital nunca cuenta.' },
            { q: '¿El trabajo tiene que ser pago?', a: 'Sí — tiene que pagarse según la tarifa (award) correcta. Trabajar a cambio de alojamiento en lugar de sueldo no cuenta, y el pago por debajo del mínimo puede invalidar tus días. El voluntariado en desastres naturales declarados es la excepción principal.' },
            { q: '¿Qué evidencia tengo que guardar?', a: 'Payslips, el ABN del empleador y una carta firmada con tus fechas, tareas y ubicación. Guardá también un registro personal de cada turno, fecha y código postal — si Home Affairs cuestiona un reclamo, la carga de la prueba es tuya.' },
          ] },
          { type: 'cta', text: 'Registrá cada turno que califica con su fecha y plataforma, y mirá cómo se arma tu total de 88 días automáticamente — con la evidencia lista por si alguna vez te la piden.', label: 'Empezá gratis', to: '/register' },
          { type: 'sources', title: 'Fuentes', items: [
            { label: 'Department of Home Affairs — Trabajo especificado para la Working Holiday visa (subclase 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-subclass-417-work' },
            { label: 'Department of Home Affairs — Trabajo especificado para la Work and Holiday visa (subclase 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work' },
            { label: 'Códigos postales regionales elegibles por estado y territorio', url: 'https://www.australia-backpackersguide.com/eligible-areas-second-year-visa-australia/' },
          ] },
          { type: 'note', text: 'Las categorías, regiones y códigos postales cambian. Confirmá siempre las listas vigentes para tu subclase de visa en immi.homeaffairs.gov.au antes de empezar a trabajar.' },
        ],
      },
      fr: {
        title: 'Travail spécifié et codes postaux éligibles pour ton visa de deuxième année (417 et 462)',
        description:
          "Tout le travail ne compte pas pour tes 88 jours, et un mauvais code postal signifie zéro progression — et les règles diffèrent entre le 417 et le 462. Voici ce qui compte, où ça compte pour chaque visa et comment vérifier un emploi avant de l'accepter.",
        content: [
          { type: 'p', text: "Tu peux travailler 88 jours d'affilée et te faire quand même refuser une deuxième année — si le **type d'emploi** ou le **code postal** ne comptent pas. Deux conditions doivent être réunies en même temps : le travail doit relever d'une catégorie éligible de **travail spécifié**, et se situer dans une **zone** éligible. Si l'un des deux est faux, ces jours valent zéro." },
          { type: 'p', text: "Et voici ce que la plupart des guides oublient : les règles **ne sont pas les mêmes pour les deux visas working holiday**. La sous-classe 417 et la sous-classe 462 comptent le travail à des endroits différents. Avant tout, tu dois savoir lequel tu détiens." },
          { type: 'h2', text: 'D’abord : 417 ou 462 ?' },
          { type: 'p', text: "Le **417 (Working Holiday)** est pour les passeports comme le Royaume-Uni, l'Irlande, l'Allemagne, la France, le Canada, l'Italie, le Japon et la Corée. Le **462 (Work and Holiday)** est pour des pays comme les États-Unis, la Chine, l'Espagne, l'Argentine, l'Indonésie et le Vietnam, et il ajoute des conditions d'études et d'anglais. Sur le papier ils semblent identiques — mais pour ta deuxième année, l'endroit où comptent tes 88 jours diffère. Utilise le sélecteur ci-dessous." },
          { type: 'embed', component: 'auRegionExplorer' },
          { type: 'h2', text: 'Ce qui compte comme travail spécifié' },
          { type: 'ul', items: [
            'Culture de plantes et d’animaux — cueillette de fruits, récolte, taille, plantation, tonte, laiterie et travail agricole en général.',
            'Pêche et perliculture.',
            'Sylviculture et abattage d’arbres.',
            'Exploitation minière.',
            'Construction.',
            'Travaux de reconstruction après incendies, inondations et catastrophes naturelles.',
            "Tourisme et hôtellerie — mais seulement dans les zones éligibles du nord, isolées ou très isolées (c'est surtout une voie du 462).",
          ] },
          { type: 'h2', text: 'Ce qui ne compte généralement PAS' },
          { type: 'p', text: "L'hôtellerie ou le commerce de détail dans une **grande ville**, le travail de bureau/administratif, les rôles d'au pair ou domestiques, et le « bénévolat » non rémunéré contre logement ne sont généralement pas éligibles. Exemple : serveuse dans le centre de Sydney = non. Le même poste dans une ville éligible du nord avec un 462 = potentiellement oui. L'intitulé seul ne te dit jamais rien — c'est la **catégorie plus le lieu plus ton visa** qui décident." },
          { type: 'h2', text: 'Pourquoi le 462 fait trébucher tant de monde' },
          { type: 'p', text: "Avec un 417, le travail spécifié compte dans toute l'**Australie régionale** — des États entiers (NT, SA, Tasmanie) ou tout ce qui est hors des grandes villes. Avec un 462, la majorité du travail spécifié doit être fait en **Australie du Nord : au nord du Tropique du Capricorne** — pense à Cairns, Townsville, Darwin, Katherine, Broome et Mount Isa. Un emploi agricole qui donne sa deuxième année à un détenteur de 417 peut ne rien rapporter à un détenteur de 462 s'il se situe au sud de cette ligne. Même travail, même pays, résultat différent." },
          { type: 'h2', text: '417 vs 462 en un coup d’œil' },
          { type: 'table', headers: ['', 'Sous-classe 417', 'Sous-classe 462'], rows: [
            ['Type', 'Working Holiday', 'Work and Holiday'],
            ['Passeports exemples', 'Royaume-Uni, Irlande, Allemagne, France, Canada', 'États-Unis, Chine, Espagne, Argentine, Vietnam'],
            ['Test études / anglais', '✗', '✓'],
            ['Jours pour la 2e année', '120 jours (88 si dépôt avant le 28/2/2027)', '120 jours (88 si dépôt avant le 28/2/2027)'],
            ['Où le travail compte', 'Australie régionale', 'Surtout Australie du Nord'],
            ['Deuxième année sans travail spécifié', 'Royaume-Uni seulement (depuis juil. 2024)', '✗'],
          ] },
          { type: 'h2', text: 'Comment vérifier un emploi avant de l’accepter' },
          { type: 'ul', items: [
            'Confirme que la **catégorie d’emploi** figure sur la liste actuelle de travail spécifié de *ta* sous-classe.',
            'Vérifie le **code postal** du lieu dans la liste des éligibles — et rappelle-toi que les détenteurs de 462 doivent surtout être au nord du Tropique du Capricorne.',
            'Demande à l’employeur d’emblée s’il peut fournir des **fiches de paie** et signer une **lettre confirmant ton travail** — pas de preuve, pas de jours.',
          ] },
          { type: 'note', text: "**Astuce de pro :** confirme le code postal *avant* d'accepter l'emploi, pas après. Des backpackers perdent des saisons entières à travailler dur dans la mauvaise ville. Une vérification sur le site de Home Affairs t'économise trois mois." },
          { type: 'h2', text: 'Questions fréquentes' },
          { type: 'faq', items: [
            { q: 'Le 417 et le 462 ont-ils les mêmes codes postaux éligibles ?', a: "Non. Le 417 compte le travail spécifié dans toute l'Australie régionale. Le 462 exige surtout un travail en Australie du Nord (au nord du Tropique du Capricorne), avec certaines industries liées à des régions précises. Vérifie toujours la liste de ta sous-classe exacte." },
            { q: 'Combien de jours me faut-il vraiment ?', a: '120 jours (environ 4 mois) de travail spécifié pour une deuxième année, ou 88 si tu les termines et déposes avant le 28 février 2027, et 6 mois pour une troisième. Les jours se comptent selon tes heures, donc le temps partiel s’étale sur davantage de jours calendaires.' },
            { q: "L'hôtellerie compte-t-elle ?", a: "Seulement dans des cas précis — surtout le tourisme et l'hôtellerie dans des zones éligibles du nord, isolées ou très isolées, ce qui est surtout une voie du 462. L'hôtellerie dans une capitale ne compte jamais." },
            { q: 'Le travail doit-il être rémunéré ?', a: "Oui — il doit être payé au tarif (award) correct. Travailler contre logement au lieu d'un salaire ne compte pas, et un sous-paiement peut invalider tes jours. Le bénévolat lors de catastrophes naturelles déclarées est la principale exception." },
            { q: 'Quelles preuves dois-je conserver ?', a: "Fiches de paie, l'ABN de l'employeur et une lettre signée avec tes dates, tes tâches et le lieu. Garde aussi un relevé personnel de chaque service, date et code postal — si Home Affairs conteste une demande, la charge de la preuve te revient." },
          ] },
          { type: 'cta', text: "Enregistre chaque service éligible avec sa date et sa plateforme, et regarde ton total de 88 jours se construire automatiquement — preuves prêtes si on te les demande un jour.", label: 'Commence gratuitement', to: '/register' },
          { type: 'sources', title: 'Sources', items: [
            { label: 'Department of Home Affairs — Travail spécifié pour le Working Holiday visa (sous-classe 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-subclass-417-work' },
            { label: 'Department of Home Affairs — Travail spécifié pour le Work and Holiday visa (sous-classe 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work' },
            { label: 'Codes postaux régionaux éligibles par État et territoire', url: 'https://www.australia-backpackersguide.com/eligible-areas-second-year-visa-australia/' },
          ] },
          { type: 'note', text: 'Les catégories, régions et codes postaux changent. Confirme toujours les listes à jour pour ta sous-classe de visa sur immi.homeaffairs.gov.au avant de commencer à travailler.' },
        ],
      },
    },
  },

  {
    slug: 'subclass-417-vs-462-working-holiday',
    rulesNotice: 'whm2027',
    title: 'Subclass 417 vs 462 Working Holiday: Which One Are You, and What Changes',
    description:
      'They look like the same visa online, but the 417 and the 462 come from different legal agreements with different rules — caps, ballots, English tests, and which passport gets which. Here is what actually changes.',
    date: '2026-08-20',
    updated: '2026-12-14',
    readingTime: 8,
    topic: 'visa',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "\"Working holiday visa\" is the name everyone uses, but Australia actually runs **two separate visas** under that banner — subclass **417** and subclass **462**. Which one you get is decided entirely by your **passport**, not by choice, and the two come with different rules: one is uncapped, the other has annual per-country quotas that can pause mid-year. If you have only ever seen the name \"working holiday visa,\" here is what is actually going on underneath it.",
      },
      { type: 'h2', text: "It's your passport that decides, not you" },
      {
        type: 'p',
        text: 'The 417 exists because Australia has a **reciprocal Working Holiday Agreement** with certain countries — their young citizens can work-holiday in Australia, and Australians can do the same there. The 462 exists for countries **without** that two-way agreement; Australia grants it unilaterally, under a **Work and Holiday arrangement**, usually with extra conditions attached. You cannot pick between them — your citizenship determines which one you are eligible for. The one exception: if you hold **two passports** that each qualify for a different subclass, you can choose which one to apply under.',
      },
      { type: 'h2', text: 'The 417 — Working Holiday visa' },
      {
        type: 'ul',
        items: [
          'Reciprocal partner countries — examples: the United Kingdom, Ireland, Canada, Germany, France, Italy, Japan, South Korea, the Netherlands, Belgium, Sweden, Taiwan and Hong Kong.',
          'No cap on the first visa: you apply whenever you want, no waiting for places to free up.',
          'No education or English-language test required.',
          'Ages 18 to 30 for most passports, up to 35 for some (Canada, France, Ireland and the UK among them). Since 1 July 2026, Germany, Finland, Cyprus and South Korea also go up to 35.',
        ],
      },
      { type: 'h2', text: 'The 462 — Work and Holiday visa' },
      {
        type: 'ul',
        items: [
          'Non-reciprocal countries — examples: the United States, Argentina, China, Spain, Brazil, Vietnam, Thailand, Poland and Chile.',
          'Most countries have an **annual grant cap** — a fixed number of visas per program year (1 July – 30 June). Once a country hits its cap, applications for that country are **paused** until the next program year.',
          'A few high-demand countries (China, India and Vietnam, with Indonesia joining) use a **ballot** for the first visa: you register, get drawn at random, and only then can you apply.',
          'New in the 2026–27 program year: Uruguay joined with up to 1,500 first visas a year.',
          'Requires at least two years of tertiary study and **functional English**, with some exceptions by country.',
        ],
      },
      { type: 'h2', text: '417 vs 462 at a glance' },
      {
        type: 'table',
        headers: ['', 'Subclass 417', 'Subclass 462'],
        rows: [
          ['Basis', 'Reciprocal agreement', 'Unilateral arrangement'],
          ['Example passports', 'UK, Ireland, Germany, France, Canada', 'USA, China, Spain, Argentina, Vietnam'],
          ['Annual cap on the first visa', 'None', 'Yes, can pause mid-year'],
          ['Ballot for the first visa', 'No', 'Only some high-demand countries'],
          ['Registration and invitation for 2nd/3rd visa', 'From 1 March 2027 (UK passports exempt)', 'From 1 March 2027'],
          ['Education / English test', '✗', '✓'],
          ['Days for 2nd year', '120 days specified work (88 if you lodge by 28 Feb 2027)', '120 days specified work (88 if you lodge by 28 Feb 2027)'],
          ['2nd/3rd year without specified work', 'UK passports only (from Jul 2024)', '✗'],
        ],
      },
      { type: 'h2', text: "Why some 462 countries show as \"paused\"" },
      {
        type: 'p',
        text: "462 caps reset every **1 July** (the start of the program year). Popular nationalities can fill their quota well before the year ends, and Home Affairs pauses new applications for that country until the reset — it is not a ban, just a queue for next year's allocation. Because this changes throughout the year, always check the **live status** for your specific country rather than relying on anything you read months ago.",
      },
      {
        type: 'note',
        text: "The 417 and the 462 use **different specified-work rules** for your second and third year too — with the 417, farm, fishing, forestry, mining and construction work count across regional Australia; with the 462, farm and construction work count in regional and northern Australia, fishing and tree farming only in the north, and mining doesn't count. Hospitality counts only in northern or remote areas for both. See our full breakdown in [Specified Work & Eligible Postcodes for Your Second-Year Visa](/blog/specified-work-eligible-postcodes-australia) once you know which subclass you hold.",
      },
      { type: 'h2', text: 'What changes in 2027' },
      {
        type: 'p',
        text: "Until now the big difference was simple: the 417 had no cap, the 462 did. That's changing for **second and third visas, for both subclasses**. Since 1 December 2026 you can register, and from 1 March 2027 you must be randomly selected and invited before you can apply. The same date raises the specified work for a second visa from 88 to 120 days. UK passport holders are exempt from both.",
      },
      {
        type: 'p',
        text: "Until 28 February 2027 you can still apply the normal way, with 88 days, if your specified work is done and you lodge by then. Days you work before March still count toward the 120. We keep the details in [Second and Third Working Holiday Visas in 2027](/blog/working-holiday-visa-ballot-second-third-year).",
      },
      { type: 'h2', text: 'Frequently asked questions' },
      {
        type: 'faq',
        items: [
          {
            q: 'How do I know if I have a 417 or a 462?',
            a: "It is printed on your visa grant notice, but the short version: reciprocal-agreement countries (UK, Ireland, Canada, most of the EU, Japan, Korea, Taiwan, Hong Kong) get a 417; most other eligible countries (including the USA, China, most of Latin America and Southeast Asia) get a 462. Check the official eligible-countries list if you are unsure.",
          },
          {
            q: 'Can I switch from a 462 to a 417?',
            a: 'No — the subclass is tied to your passport/citizenship, not a preference you select on the application. The only way to change it is to apply using a different eligible passport, if you hold one.',
          },
          {
            q: "What does \"paused\" actually mean for my country?",
            a: "The annual grant cap for that country has been reached for the current program year (1 July – 30 June). Applications reopen at the next reset, not on a fixed date within the year — check the official status page for updates.",
          },
          {
            q: 'Do 417 holders ever need a ballot?',
            a: "Not for the first visa. For second and third visas, yes: from 1 March 2027 both 417 and 462 holders must register and be randomly invited before applying. UK passport holders are the exception. Until 28 February 2027 you can still apply directly.",
          },
          {
            q: 'Does the 462 English/education requirement apply to everyone?',
            a: 'It applies to most 462 countries, but the exact conditions (functional English, competent English, or an exemption) vary by country. Always check the requirements listed for your specific passport.',
          },
        ],
      },
      {
        type: 'cta',
        text: 'Whichever subclass you hold, track your specified-work days automatically from your real shifts — no spreadsheets, no guesswork.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'sources',
        title: 'Sources',
        items: [
          { label: 'Department of Home Affairs — Working Holiday visa (subclass 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417' },
          { label: 'Department of Home Affairs — Work and Holiday visa (subclass 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462' },
          { label: 'Department of Home Affairs — Live status of country caps (subclass 462)', url: 'https://immi.homeaffairs.gov.au/what-we-do/whm-program/status-of-country-caps' },
        ],
      },
      {
        type: 'note',
        text: 'Eligible countries, caps and requirements change. Always confirm your exact situation on immi.homeaffairs.gov.au before making plans around it.',
      },
    ],
    related: ['specified-work-eligible-postcodes-australia', 'track-88-days-working-holiday-visa', 'second-third-working-holiday-visa-application-guide'],
    translations: {
      es: {
        title: 'Subclase 417 vs 462 Working Holiday: cuál sos y qué cambia',
        description:
          'Parecen la misma visa, pero la 417 y la 462 vienen de acuerdos legales distintos con reglas distintas — cupos, sorteos, examen de inglés, y qué pasaporte recibe cuál. Esto es lo que realmente cambia.',
        content: [
          { type: 'p', text: '"Working holiday visa" es el nombre que usa todo el mundo, pero Australia en realidad tiene **dos visas separadas** bajo ese nombre — la subclase **417** y la subclase **462**. Cuál te toca lo decide enteramente tu **pasaporte**, no una elección tuya, y las dos tienen reglas distintas: una no tiene cupo, la otra tiene cupos anuales por país que pueden pausarse a mitad de año. Si solo conocías el nombre genérico "working holiday visa", esto es lo que hay realmente detrás.' },
          { type: 'h2', text: 'Lo decide tu pasaporte, no vos' },
          { type: 'p', text: 'La 417 existe porque Australia tiene un **acuerdo recíproco de Working Holiday** con ciertos países — sus jóvenes pueden hacer working holiday en Australia, y los australianos pueden hacer lo mismo allá. La 462 existe para países **sin** ese acuerdo bidireccional; Australia la otorga de forma unilateral, bajo un **arreglo de Work and Holiday**, generalmente con condiciones extra. No podés elegir entre las dos — tu ciudadanía determina para cuál calificás. La única excepción: si tenés **dos pasaportes** que califican cada uno para una subclase distinta, podés elegir con cuál aplicar.' },
          { type: 'h2', text: 'La 417 — visa Working Holiday' },
          { type: 'ul', items: [
            'Países con acuerdo recíproco — ejemplos: Reino Unido, Irlanda, Canadá, Alemania, Francia, Italia, Japón, Corea del Sur, Países Bajos, Bélgica, Suecia, Taiwán y Hong Kong.',
            'Sin cupo para la primera visa: aplicás cuando quieras, sin esperar que se liberen lugares.',
            'No requiere examen de educación ni de inglés.',
            'Entre 18 y 30 años para la mayoría de los pasaportes, hasta 35 para algunos (entre ellos Canadá, Francia, Irlanda y Reino Unido). Desde el 1 de julio de 2026, Alemania, Finlandia, Chipre y Corea del Sur también llegan a 35.',
          ] },
          { type: 'h2', text: 'La 462 — visa Work and Holiday' },
          { type: 'ul', items: [
            'Países sin acuerdo recíproco — ejemplos: Estados Unidos, Argentina, China, España, Brasil, Vietnam, Tailandia, Polonia y Chile.',
            'La mayoría de los países tiene un **cupo anual de otorgamiento** — un número fijo de visas por año de programa (1 de julio – 30 de junio). Cuando un país llega a su cupo, las solicitudes para ese país quedan **pausadas** hasta el próximo año de programa.',
            'Algunos países con mucha demanda (China, India y Vietnam, y se suma Indonesia) usan un **sorteo** para la primera visa: te anotás, sale tu nombre al azar y recién ahí podés aplicar.',
            'Nuevo en el año de programa 2026-27: se sumó Uruguay, con hasta 1.500 primeras visas por año.',
            'Requiere al menos dos años de estudios terciarios e **inglés funcional**, con algunas excepciones según el país.',
          ] },
          { type: 'h2', text: '417 vs 462 de un vistazo' },
          { type: 'table', headers: ['', 'Subclase 417', 'Subclase 462'], rows: [
            ['Base', 'Acuerdo recíproco', 'Arreglo unilateral'],
            ['Pasaportes ejemplo', 'UK, Irlanda, Alemania, Francia, Canadá', 'EE.UU., China, España, Argentina, Vietnam'],
            ['Cupo anual en la primera visa', 'No tiene', 'Sí, puede pausarse a mitad de año'],
            ['Sorteo para la primera visa', 'No', 'Solo algunos países con mucha demanda'],
            ['Registro e invitación para la 2ª/3ª visa', 'Desde el 1 de marzo de 2027 (pasaportes del Reino Unido exentos)', 'Desde el 1 de marzo de 2027'],
            ['Examen de educación / inglés', '✗', '✓'],
            ['Días para 2do año', '120 días de trabajo especificado (88 si presentás hasta el 28/2/2027)', '120 días de trabajo especificado (88 si presentás hasta el 28/2/2027)'],
            ['2do/3er año sin trabajo especificado', 'Solo pasaportes UK (desde jul. 2024)', '✗'],
          ] },
          { type: 'h2', text: 'Por qué algunos países en la 462 aparecen "pausados"' },
          { type: 'p', text: 'Los cupos de la 462 se reinician cada **1 de julio** (inicio del año de programa). Las nacionalidades más populares pueden completar su cupo bien antes de que termine el año, y Home Affairs pausa las nuevas solicitudes de ese país hasta el reinicio — no es una prohibición, es una cola para la asignación del año siguiente. Como esto cambia durante el año, confirmá siempre el **estado en vivo** de tu país en particular en vez de confiar en algo que leíste hace meses.' },
          { type: 'note', text: 'La 417 y la 462 también usan **reglas de trabajo especificado distintas** para tu segundo y tercer año — con la 417, el trabajo rural, la pesca, la forestación, la minería y la construcción cuentan en toda la Australia regional; con la 462, el trabajo rural y la construcción cuentan en la Australia regional y del norte, la pesca y la forestación solo en el norte, y la minería no cuenta. La hostelería cuenta solo en zonas del norte o remotas para las dos. Mirá el desglose completo en [Trabajo especificado y códigos postales elegibles para tu visa de segundo año](/blog/specified-work-eligible-postcodes-australia) una vez que sepas qué subclase tenés.' },
          { type: 'h2', text: 'Qué cambia en 2027' },
          { type: 'p', text: 'Hasta ahora la diferencia grande era simple: la 417 no tenía cupo y la 462 sí. Eso cambia para **la segunda y la tercera visa, de las dos subclases**. Desde el 1 de diciembre de 2026 te podés registrar, y desde el 1 de marzo de 2027 tenés que salir elegido al azar y recibir una invitación antes de aplicar. Esa misma fecha sube el trabajo especificado para la segunda visa de 88 a 120 días. Los pasaportes del Reino Unido están exentos de las dos cosas.' },
          { type: 'p', text: 'Hasta el 28 de febrero de 2027 todavía podés aplicar de la forma normal, con 88 días, si terminaste tu trabajo especificado y presentás antes de esa fecha. Los días que trabajes antes de marzo cuentan para los 120. Tenemos todo el detalle en [Segunda y tercera Working Holiday Visa en 2027](/es/blog/working-holiday-visa-ballot-second-third-year).' },
          { type: 'h2', text: 'Preguntas frecuentes' },
          { type: 'faq', items: [
            { q: '¿Cómo sé si tengo una 417 o una 462?', a: 'Está impreso en tu notificación de otorgamiento de visa, pero en resumen: los países con acuerdo recíproco (UK, Irlanda, Canadá, la mayoría de la UE, Japón, Corea, Taiwán, Hong Kong) reciben una 417; la mayoría de los otros países elegibles (incluyendo EE.UU., China, gran parte de Latinoamérica y el sudeste asiático) reciben una 462. Revisá la lista oficial de países elegibles si tenés dudas.' },
            { q: '¿Puedo cambiar de una 462 a una 417?', a: 'No — la subclase está atada a tu pasaporte/ciudadanía, no es una preferencia que elegís en la solicitud. La única forma de cambiarla es aplicar con un pasaporte elegible distinto, si tenés uno.' },
            { q: '¿Qué significa realmente "pausado" para mi país?', a: 'Que el cupo anual de otorgamiento de ese país se completó para el año de programa actual (1 de julio – 30 de junio). Las solicitudes reabren en el próximo reinicio, no en una fecha fija dentro del año — revisá la página oficial de estado para actualizaciones.' },
            { q: '¿Los titulares de 417 alguna vez necesitan sorteo?', a: 'Para la primera visa, no. Para la segunda y la tercera, sí: desde el 1 de marzo de 2027 los titulares de 417 y de 462 tienen que registrarse y salir invitados al azar antes de aplicar. La excepción son los pasaportes del Reino Unido. Hasta el 28 de febrero de 2027 todavía podés aplicar directo.' },
            { q: '¿El requisito de inglés/educación de la 462 aplica a todos?', a: 'Aplica a la mayoría de los países de la 462, pero las condiciones exactas (inglés funcional, inglés competente, o una excepción) varían según el país. Revisá siempre los requisitos listados para tu pasaporte específico.' },
          ] },
          { type: 'cta', text: 'Sea cual sea tu subclase, registrá tus días de trabajo especificado automáticamente desde tus turnos reales — sin planillas, sin adivinar.', label: 'Empezá gratis', to: '/register' },
          { type: 'sources', title: 'Fuentes', items: [
            { label: 'Department of Home Affairs — Working Holiday visa (subclase 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417' },
            { label: 'Department of Home Affairs — Work and Holiday visa (subclase 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462' },
            { label: 'Department of Home Affairs — Estado en vivo de los cupos por país (subclase 462)', url: 'https://immi.homeaffairs.gov.au/what-we-do/whm-program/status-of-country-caps' },
          ] },
          { type: 'note', text: 'Los países elegibles, cupos y requisitos cambian. Confirmá siempre tu situación exacta en immi.homeaffairs.gov.au antes de hacer planes basados en esto.' },
        ],
      },
      fr: {
        title: 'Sous-classe 417 vs 462 Working Holiday : laquelle es-tu, et ce qui change',
        description:
          "Elles ressemblent au même visa, mais le 417 et le 462 viennent d'accords légaux différents avec des règles différentes — quotas, tirages au sort, test d'anglais, et quel passeport reçoit lequel. Voici ce qui change vraiment.",
        content: [
          { type: 'p', text: '« Working holiday visa » est le nom que tout le monde utilise, mais l\'Australie gère en réalité **deux visas distincts** sous ce nom — la sous-classe **417** et la sous-classe **462**. Lequel tu obtiens est décidé entièrement par ton **passeport**, pas par un choix, et les deux ont des règles différentes : l\'un n\'a pas de quota, l\'autre a des quotas annuels par pays qui peuvent être mis en pause en cours d\'année. Si tu ne connaissais que le nom générique « working holiday visa », voici ce qu\'il y a vraiment derrière.' },
          { type: 'h2', text: "C'est ton passeport qui décide, pas toi" },
          { type: 'p', text: "Le 417 existe parce que l'Australie a un **accord réciproque de Working Holiday** avec certains pays — leurs jeunes peuvent faire un working holiday en Australie, et les Australiens peuvent faire de même chez eux. Le 462 existe pour les pays **sans** cet accord bidirectionnel ; l'Australie l'accorde unilatéralement, dans le cadre d'un **arrangement Work and Holiday**, généralement avec des conditions supplémentaires. Tu ne peux pas choisir entre les deux — ta citoyenneté détermine celui pour lequel tu es éligible. La seule exception : si tu as **deux passeports** qui sont chacun éligibles à une sous-classe différente, tu peux choisir sous lequel postuler." },
          { type: 'h2', text: 'Le 417 — visa Working Holiday' },
          { type: 'ul', items: [
            'Pays partenaires réciproques — exemples : Royaume-Uni, Irlande, Canada, Allemagne, France, Italie, Japon, Corée du Sud, Pays-Bas, Belgique, Suède, Taïwan et Hong Kong.',
            "Pas de quota pour le premier visa : tu postules quand tu veux, sans attendre que des places se libèrent.",
            "Aucun test d'éducation ou d'anglais requis.",
            "18 à 30 ans pour la plupart des passeports, jusqu'à 35 ans pour certains (dont le Canada, la France, l'Irlande et le Royaume-Uni). Depuis le 1er juillet 2026, l'Allemagne, la Finlande, Chypre et la Corée du Sud passent aussi à 35 ans.",
          ] },
          { type: 'h2', text: 'Le 462 — visa Work and Holiday' },
          { type: 'ul', items: [
            'Pays sans accord réciproque — exemples : États-Unis, Argentine, Chine, Espagne, Brésil, Vietnam, Thaïlande, Pologne et Chili.',
            "La plupart des pays ont un **quota annuel d'attribution** — un nombre fixe de visas par année de programme (1er juillet – 30 juin). Une fois le quota atteint pour un pays, les demandes pour ce pays sont **mises en pause** jusqu'à l'année de programme suivante.",
            "Quelques pays très demandés (la Chine, l'Inde et le Vietnam, rejoints par l'Indonésie) utilisent un **tirage au sort** pour le premier visa : tu t'inscris, tu es tiré au hasard, et seulement ensuite tu peux postuler.",
            "Nouveau pour l'année de programme 2026-27 : l'Uruguay arrive avec jusqu'à 1 500 premiers visas par an.",
            "Exige au moins deux ans d'études supérieures et un **anglais fonctionnel**, avec quelques exceptions selon le pays.",
          ] },
          { type: 'h2', text: "417 vs 462 en un coup d'œil" },
          { type: 'table', headers: ['', 'Sous-classe 417', 'Sous-classe 462'], rows: [
            ['Base', 'Accord réciproque', 'Arrangement unilatéral'],
            ['Passeports exemples', 'UK, Irlande, Allemagne, France, Canada', 'États-Unis, Chine, Espagne, Argentine, Vietnam'],
            ['Quota annuel sur le premier visa', 'Aucun', 'Oui, peut être mis en pause en cours d\'année'],
            ['Tirage au sort pour le premier visa', 'Non', 'Seulement quelques pays très demandés'],
            ['Inscription et invitation pour le 2e/3e visa', 'À partir du 1er mars 2027 (passeports britanniques exemptés)', 'À partir du 1er mars 2027'],
            ['Test éducation / anglais', '✗', '✓'],
            ['Jours pour la 2e année', '120 jours de travail spécifié (88 si dépôt avant le 28/2/2027)', '120 jours de travail spécifié (88 si dépôt avant le 28/2/2027)'],
            ['2e/3e année sans travail spécifié', 'Passeports UK seulement (depuis juil. 2024)', '✗'],
          ] },
          { type: 'h2', text: 'Pourquoi certains pays du 462 apparaissent "en pause"' },
          { type: 'p', text: "Les quotas du 462 se réinitialisent chaque **1er juillet** (début de l'année de programme). Les nationalités populaires peuvent atteindre leur quota bien avant la fin de l'année, et Home Affairs met en pause les nouvelles demandes pour ce pays jusqu'à la réinitialisation — ce n'est pas une interdiction, juste une file d'attente pour l'allocation de l'année suivante. Comme cela change tout au long de l'année, vérifie toujours le **statut en direct** de ton pays plutôt que de te fier à ce que tu as lu il y a des mois." },
          { type: 'note', text: "Le 417 et le 462 utilisent aussi des **règles de travail spécifié différentes** pour ta deuxième et troisième année — avec le 417, le travail agricole, la pêche, la sylviculture, les mines et la construction comptent dans toute l'Australie régionale ; avec le 462, le travail agricole et la construction comptent en Australie régionale et du Nord, la pêche et la sylviculture seulement dans le Nord, et les mines ne comptent pas. L'hôtellerie-restauration compte seulement dans les zones du Nord ou isolées, pour les deux. Voir notre analyse complète dans [Travail spécifié et codes postaux éligibles pour ton visa de deuxième année](/blog/specified-work-eligible-postcodes-australia) une fois que tu sais quelle sous-classe tu détiens." },
          { type: 'h2', text: 'Ce qui change en 2027' },
          { type: 'p', text: "Jusqu'ici, la grande différence était simple : le 417 n'avait pas de quota, le 462 si. Ça change pour **les deuxième et troisième visas, pour les deux sous-classes**. Depuis le 1er décembre 2026 tu peux t'inscrire, et à partir du 1er mars 2027 il faut être tiré au sort et invité avant de déposer. À la même date, le travail spécifié pour un deuxième visa passe de 88 à 120 jours. Les détenteurs d'un passeport britannique sont exemptés des deux." },
          { type: 'p', text: "Jusqu'au 28 février 2027 inclus, tu peux encore déposer normalement, avec 88 jours, si ton travail spécifié est terminé et que tu déposes avant cette date. Les jours travaillés avant mars comptent pour les 120. Tout le détail dans [Deuxième et troisième visas Working Holiday en 2027](/fr/blog/working-holiday-visa-ballot-second-third-year)." },
          { type: 'h2', text: 'Questions fréquentes' },
          { type: 'faq', items: [
            { q: 'Comment savoir si j\'ai un 417 ou un 462 ?', a: "C'est indiqué sur ta notification d'octroi de visa, mais en résumé : les pays avec accord réciproque (UK, Irlande, Canada, la majorité de l'UE, Japon, Corée, Taïwan, Hong Kong) reçoivent un 417 ; la plupart des autres pays éligibles (dont les États-Unis, la Chine, une grande partie de l'Amérique latine et de l'Asie du Sud-Est) reçoivent un 462. Vérifie la liste officielle des pays éligibles en cas de doute." },
            { q: 'Puis-je passer d\'un 462 à un 417 ?', a: "Non — la sous-classe est liée à ton passeport/ta citoyenneté, ce n'est pas une préférence que tu choisis sur la demande. La seule façon de la changer est de postuler avec un autre passeport éligible, si tu en as un." },
            { q: 'Que signifie vraiment "en pause" pour mon pays ?', a: "Que le quota annuel d'attribution de ce pays a été atteint pour l'année de programme en cours (1er juillet – 30 juin). Les demandes rouvrent à la prochaine réinitialisation, pas à une date fixe dans l'année — vérifie la page de statut officielle pour les mises à jour." },
            { q: 'Les titulaires du 417 ont-ils déjà besoin d\'un tirage au sort ?', a: "Pas pour le premier visa. Pour les deuxième et troisième, oui : à partir du 1er mars 2027, les titulaires du 417 comme du 462 doivent s'inscrire et être invités par tirage au sort avant de déposer. Les passeports britanniques font exception. Jusqu'au 28 février 2027 inclus, tu peux encore déposer directement." },
            { q: "L'exigence d'anglais/éducation du 462 s'applique-t-elle à tout le monde ?", a: "Elle s'applique à la plupart des pays du 462, mais les conditions exactes (anglais fonctionnel, anglais compétent, ou une exemption) varient selon le pays. Vérifie toujours les exigences listées pour ton passeport spécifique." },
          ] },
          { type: 'cta', text: 'Quelle que soit ta sous-classe, suis tes jours de travail spécifié automatiquement à partir de tes vrais services — sans tableurs, sans devinettes.', label: 'Commence gratuitement', to: '/register' },
          { type: 'sources', title: 'Sources', items: [
            { label: 'Department of Home Affairs — Working Holiday visa (sous-classe 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417' },
            { label: 'Department of Home Affairs — Work and Holiday visa (sous-classe 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462' },
            { label: 'Department of Home Affairs — Statut en direct des quotas par pays (sous-classe 462)', url: 'https://immi.homeaffairs.gov.au/what-we-do/whm-program/status-of-country-caps' },
          ] },
          { type: 'note', text: 'Les pays éligibles, quotas et exigences changent. Confirme toujours ta situation exacte sur immi.homeaffairs.gov.au avant de faire des plans en te basant là-dessus.' },
        ],
      },
    },
  },

  {
    slug: 'working-holiday-visa-evidence-payslips',
    title: 'Evidence for Your Second Working Holiday Visa: Payslips, Employer Letter and Form 1263',
    description:
      'What Home Affairs accepts as proof of specified work, what happened to Form 1263, a letter your employer can sign, and what to do if you’re missing payslips.',
    date: '2026-06-15',
    updated: '2026-12-28',
    readingTime: 6,
    topic: 'visa',
    countries: ['AU'],
    content: [
      { type: 'p', text: 'To give you a second or third Working Holiday visa, Home Affairs asks for proof of your specified work, and that proof **has to cover every period you worked**. No single paper does the whole job. A payslip shows you were paid, but it may not say where you worked. Your bank statement shows the money, but not the hours.' },
      { type: 'p', text: 'What you need is for several papers to tell the same story. Pick a question and see which ones answer it:' },
      { type: 'embed', component: 'evidenceMatch' },
      { type: 'h2', text: 'What Home Affairs accepts' },
      { type: 'p', text: 'This is the list on its pages for [subclass 417](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/second-working-holiday-417) and [subclass 462](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/second-work-holiday-462). You can include any of them, and it may contact your employer to check.' },
      {
        type: 'table',
        headers: ['Document', 'What to know'],
        rows: [
          [
            '**Payslips**',
            'Your employer has to give you one within one working day of payday, on paper or by email, even if you’re paid in cash.',
          ],
          [
            '**Australian bank statements**',
            'They have to cover the whole period you’re declaring. Download them before you close the account.',
          ],
          [
            '**Employer references**',
            'A signed letter. It’s the paper that can say where you worked and what you did.',
          ],
          [
            '**Piece rate agreement**',
            'Only if you were paid by the bin, bucket or kilo. It has to show the rate per piece and how it’s measured.',
          ],
          [
            '**Income statement or tax return**',
            'The list still says “group certificates” and “payment summaries”. Today most employers report to the ATO, and [your income statement is in myGov](https://www.ato.gov.au/individuals-and-families/jobs-and-employment-types/working-as-an-employee/income-statements/access-your-income-statement).',
          ],
          [
            '**Agreement on deductions**',
            'If rent or transport came out of your pay, the signed paper that sets it out. It explains why the deposit is lower.',
          ],
        ],
      },
      { type: 'p', text: 'If you volunteered in bushfire or flood recovery, the proof is different: a signed letter from the coordinator or host with your personal details and passport number, what you did, the postcodes and the number of days.' },
      { type: 'h2', text: 'What happened to Form 1263' },
      { type: 'p', text: 'Form 1263 was the “Employment verification” your employer signed. Plenty of guides still ask for it, but **Home Affairs no longer has it open to download, and its list of evidence doesn’t mention it** (checked on 28 December 2026). That’s why there’s no link to it here: the last version we found is from 2018.' },
      { type: 'p', text: 'If an employer already signed one for you, keep it: it’s still a signed statement from them. If you don’t have one, you don’t need to hunt for it. Ask for a letter.' },
      { type: 'h2', text: 'The letter to ask your employer for' },
      { type: 'p', text: 'Ask in your last week, while your boss still has your dates at hand. Send them this text and they only have to fill in the gaps and sign:' },
      { type: 'embed', component: 'employerLetterTemplate' },
      { type: 'p', text: 'Before you save it, check three things: the dates match your payslips, the postcode is where you worked and not the head office, and the ABN belongs to that business. You can look it up for free on the [ABN Lookup](https://abr.business.gov.au/).' },
      { type: 'h2', text: 'If something is missing' },
      { type: 'p', text: '**I’m paid in cash and get no payslips.** Ask for them now, in writing. Being paid in cash doesn’t remove the obligation: [Fair Work says you’re owed a payslip either way](https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips). Ask to be paid by bank transfer from now on, and deposit what you receive in cash. If they refuse, those days will be hard to prove, so think about whether the job is worth it for your visa.' },
      { type: 'p', text: '**I lost my payslips, or never got some of them.** Employers have to keep records for 7 years and give you a copy if you ask, even after you’ve left. Fair Work has a [ready-made request letter](https://portal.fairwork.gov.au/templates/request-for-records).' },
      { type: 'p', text: '**An agency or contractor paid me, not the farm.** The agency’s name will be on your payslips and deposits. Ask for a letter that names the agency and also the property where you worked, with its address and postcode. Otherwise nothing links your pay to the place.' },
      { type: 'p', text: '**The deposit doesn’t match my payslip.** Compare it with the net amount, not the gross. If it’s still lower, look for deductions such as rent or transport and keep the agreement you signed. If you didn’t sign one, ask your employer to explain the difference in writing.' },
      { type: 'p', text: '**My employer won’t sign a letter.** The letter is one of several options, not a requirement. Payslips, bank statements and your income statement carry most of the weight. To show where you worked, keep messages with the address, your contract, or the roster.' },
      { type: 'h2', text: 'How to put it together without a last-minute rush' },
      {
        type: 'steps',
        items: [
          { title: 'Before you start', text: 'Check that the [postcode and the job count](/blog/specified-work-eligible-postcodes-australia) for your subclass. Ask who will pay you and whether they give payslips.' },
          { title: 'Every payday', text: 'Save the payslip as a PDF outside your email. Compare the hours with the ones you wrote down, and claim any difference that same week.' },
          { title: 'Your last week', text: 'Ask for the signed letter and any payslips you’re missing. Write down a phone number and an email for the person who signed.' },
          { title: 'Before you apply', text: 'Put each employer’s papers in one file, in date order, and look for gaps. Every period you declare needs something behind it.' },
        ],
      },
      { type: 'h2', text: 'Orary’s PDF: all your days in one document' },
      { type: 'p', text: 'If you log your shifts in Orary, you can download a PDF, in English, with a summary of the work that counts for your visa. It has:' },
      {
        type: 'ul',
        items: [
          'Your **total days** towards the visa you’re applying for, and how many it asks for.',
          '**Every week you worked**: days, paid hours, visa days and running total.',
          '**Every shift**: date, start and finish, employer, postcode and paid hours.',
          '**Each employer** with its ABN, postcode, industry and your first and last shift.',
          'The **payslips** you uploaded for those dates, and how the days were counted.',
        ],
      },
      { type: 'p', text: 'It’s free. Use it to fill in your application without adding up weeks by hand and to see which payslips you’re missing. It isn’t an official document: attach it alongside your payslips and statements, not instead of them.' },
      { type: 'h2', text: 'Common questions' },
      {
        type: 'faq',
        items: [
          { q: 'How many days do I have to prove?', a: 'For a second visa, 120 days from 1 March 2027, or 88 if you finish them and lodge by 28 February 2027. For a third, 179. From March you also have to [register and be invited](/blog/working-holiday-visa-ballot-second-third-year) before applying.' },
          { q: 'Is my own record of hours enough?', a: 'No. Home Affairs doesn’t include it in its list. It helps you spot missing payslips and fill in your dates without guessing, but it goes alongside the documents, never in their place.' },
          { q: 'Is the evidence different for the 462?', a: 'It’s almost the same list. What changes is [which jobs and which areas count](/blog/subclass-417-vs-462-working-holiday).' },
        ],
      },
      { type: 'cta', text: 'Log your shifts, keep your payslips next to them, and see what’s missing before you apply.', label: 'Start free', to: '/register' },
      {
        type: 'sources',
        title: 'Sources',
        items: [
          { label: 'Department of Home Affairs — Second Working Holiday visa (subclass 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/second-working-holiday-417' },
          { label: 'Department of Home Affairs — Second Work and Holiday visa (subclass 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/second-work-holiday-462' },
          { label: 'Fair Work Ombudsman — Pay slips', url: 'https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips' },
          { label: 'Fair Work Ombudsman — Record-keeping', url: 'https://www.fairwork.gov.au/pay-and-wages/paying-wages/record-keeping' },
          { label: 'Australian Taxation Office — Access your income statement', url: 'https://www.ato.gov.au/individuals-and-families/jobs-and-employment-types/working-as-an-employee/income-statements/access-your-income-statement' },
        ],
      },
      { type: 'note', text: 'Last checked 28 December 2026. This is general information, not migration advice. Confirm on immi.homeaffairs.gov.au or with a registered migration agent before you apply.' },
    ],
    related: ['second-third-working-holiday-visa-application-guide', 'track-88-days-working-holiday-visa', 'specified-work-eligible-postcodes-australia'],
    translations: {
      es: {
        title: 'Evidencia para tu segunda Working Holiday Visa: payslips, carta del empleador y Form 1263',
        description:
          'Qué acepta Home Affairs para probar tu trabajo especificado, qué pasó con el Form 1263, una carta lista para que firme tu empleador y qué hacer si te faltan payslips.',
        content: [
          { type: 'p', text: 'Para darte la segunda o la tercera Working Holiday Visa, Home Affairs te pide pruebas de tu trabajo especificado, y esas pruebas **tienen que cubrir todos los períodos que trabajaste**. Ningún papel alcanza por sí solo. El payslip muestra que te pagaron, pero puede no decir dónde trabajaste. El resumen del banco muestra el dinero que entró, pero no las horas.' },
          { type: 'p', text: 'Lo que necesitás es que varios papeles cuenten lo mismo. Elegí una pregunta y mirá cuáles la responden:' },
          { type: 'embed', component: 'evidenceMatch' },
          { type: 'h2', text: 'Qué acepta Home Affairs' },
          { type: 'p', text: 'Esta es la lista de sus páginas para la [subclase 417](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/second-working-holiday-417) y la [subclase 462](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/second-work-holiday-462). Podés incluir cualquiera de estos documentos, y puede que contacten a tu empleador para verificar.' },
          {
            type: 'table',
            headers: ['Documento', 'Qué tener en cuenta'],
            rows: [
              [
                '**Payslips**',
                'Tu empleador te lo tiene que dar dentro del día hábil siguiente al pago, en papel o por mail, aunque te pague en efectivo.',
              ],
              [
                '**Resúmenes de un banco australiano**',
                'Tienen que cubrir todo el período que declarás. Descargalos antes de cerrar la cuenta.',
              ],
              [
                '**Referencias del empleador**',
                'Una carta firmada. Es el papel que puede decir dónde trabajaste y qué hacías.',
              ],
              [
                '**Acuerdo de pago por pieza**',
                'Solo si te pagaron por bin, balde o kilo. Tiene que mostrar cuánto se paga por pieza y cómo se mide.',
              ],
              [
                '**Income statement o declaración de impuestos**',
                'La lista todavía dice “group certificates” y “payment summaries”. Hoy casi todos los empleadores informan a la ATO y [tu income statement está en myGov](https://www.ato.gov.au/individuals-and-families/jobs-and-employment-types/working-as-an-employee/income-statements/access-your-income-statement).',
              ],
              [
                '**Acuerdo de descuentos**',
                'Si te descontaron alojamiento o transporte, el papel firmado que lo detalla. Explica por qué el depósito es más bajo.',
              ],
            ],
          },
          { type: 'p', text: 'Si fuiste voluntario en la recuperación de incendios o inundaciones, la prueba es otra: una carta firmada por el coordinador o el anfitrión con tus datos y número de pasaporte, qué hiciste, los códigos postales y la cantidad de días.' },
          { type: 'h2', text: 'Qué pasó con el Form 1263' },
          { type: 'p', text: 'El Form 1263 era la “Employment verification” que firmaba tu empleador. Muchas guías todavía lo piden, pero **Home Affairs ya no lo tiene disponible para descargar y su lista de evidencia no lo menciona** (revisado el 28 de diciembre de 2026). Por eso acá no hay un link: la última versión que encontramos es de 2018.' },
          { type: 'p', text: 'Si un empleador ya te firmó uno, guardalo: sigue siendo una declaración firmada por esa persona. Si no lo tenés, no hace falta que lo busques. Pedí una carta.' },
          { type: 'h2', text: 'La carta que tenés que pedirle a tu empleador' },
          { type: 'p', text: 'Pedila en tu última semana, cuando tu jefe todavía tiene tus fechas a mano. Mandale este texto y solo tiene que completar los espacios y firmar:' },
          { type: 'embed', component: 'employerLetterTemplate' },
          { type: 'p', text: 'Antes de guardarla, revisá tres cosas: que las fechas coincidan con tus payslips, que el código postal sea el del lugar donde trabajaste y no el de la oficina, y que el ABN sea de ese negocio. Lo podés buscar gratis en [ABN Lookup](https://abr.business.gov.au/).' },
          { type: 'h2', text: 'Si te falta algo' },
          { type: 'p', text: '**Me pagan en efectivo y no me dan payslips.** Pedilos ahora y por escrito. Que te paguen en efectivo no los libera: [según Fair Work, te corresponde el payslip igual](https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips). Pedí que de ahora en más te paguen por transferencia y depositá lo que recibas en efectivo. Si se niegan, esos días van a ser difíciles de probar, así que pensá si el trabajo te sirve para la visa.' },
          { type: 'p', text: '**Perdí mis payslips o nunca me dieron algunos.** Los empleadores tienen que guardar los registros durante 7 años y darte una copia si la pedís, incluso después de que te fuiste. Fair Work tiene una [carta lista para pedirlos](https://portal.fairwork.gov.au/templates/request-for-records).' },
          { type: 'p', text: '**Me pagó una agencia o un contratista, no la granja.** En tus payslips y depósitos va a figurar la agencia. Pedí una carta que nombre a la agencia y también la propiedad donde trabajaste, con dirección y código postal. Si no, nada une tu pago con el lugar.' },
          { type: 'p', text: '**El depósito no coincide con el payslip.** Comparalo con el neto, no con el bruto. Si igual es más bajo, buscá descuentos como alojamiento o transporte y guardá el acuerdo que firmaste. Si no firmaste ninguno, pedile a tu empleador que te explique la diferencia por escrito.' },
          { type: 'p', text: '**Mi empleador no quiere firmar la carta.** La carta es una de las opciones, no un requisito. Los payslips, los resúmenes del banco y el income statement son lo que más pesa. Para mostrar dónde trabajaste, guardá mensajes con la dirección, el contrato o el roster.' },
          { type: 'h2', text: 'Cómo juntar todo sin correr al final' },
          {
            type: 'steps',
            items: [
              { title: 'Antes de empezar', text: 'Fijate que el [código postal y el trabajo cuenten](/es/blog/specified-work-eligible-postcodes-australia) para tu subclase. Preguntá quién te va a pagar y si dan payslips.' },
              { title: 'Cada día de pago', text: 'Guardá el payslip en PDF fuera de tu mail. Compará las horas con las que anotaste y reclamá cualquier diferencia esa misma semana.' },
              { title: 'Tu última semana', text: 'Pedí la carta firmada y los payslips que te falten. Anotá un teléfono y un mail de la persona que firmó.' },
              { title: 'Antes de aplicar', text: 'Armá un archivo por empleador, en orden de fecha, y buscá huecos. Cada período que declares necesita algo que lo respalde.' },
            ],
          },
          { type: 'h2', text: 'El PDF de Orary: todos tus días en un solo documento' },
          { type: 'p', text: 'Si cargás tus turnos en Orary, podés descargar un PDF, en inglés, con el resumen del trabajo que cuenta para tu visa. Incluye:' },
          {
            type: 'ul',
            items: [
              'Tu **total de días** para la visa que vas a pedir y cuántos te exige.',
              '**Cada semana que trabajaste**: días, horas pagas, días de visa y total acumulado.',
              '**Cada turno**: fecha, hora de entrada y de salida, empleador, código postal y horas pagas.',
              '**Cada empleador** con su ABN, código postal, industria y tu primer y último turno.',
              'Los **payslips** que subiste de esas fechas y cómo se contaron los días.',
            ],
          },
          { type: 'p', text: 'Es gratis. Te sirve para completar la solicitud sin sumar semanas a mano y para ver qué payslips te faltan. No es un documento oficial: adjuntalo junto con tus payslips y resúmenes, no en su lugar.' },
          { type: 'h2', text: 'Preguntas frecuentes' },
          {
            type: 'faq',
            items: [
              { q: '¿Cuántos días tengo que probar?', a: 'Para la segunda visa, 120 días desde el 1 de marzo de 2027, u 88 si los terminás y presentás hasta el 28 de febrero de 2027. Para la tercera, 179. Desde marzo también tenés que [registrarte y recibir una invitación](/es/blog/working-holiday-visa-ballot-second-third-year) antes de aplicar.' },
              { q: '¿Alcanza con mi propio registro de horas?', a: 'No. Home Affairs no lo incluye en su lista. Te sirve para darte cuenta de qué payslips te faltan y para cargar tus fechas sin adivinar, pero acompaña a los documentos, no los reemplaza.' },
              { q: '¿La evidencia cambia con la 462?', a: 'La lista es casi la misma. Lo que cambia es [qué trabajos y qué zonas cuentan](/es/blog/subclass-417-vs-462-working-holiday).' },
            ],
          },
          { type: 'cta', text: 'Registrá tus turnos, guardá tus payslips al lado y mirá qué te falta antes de aplicar.', label: 'Empezá gratis', to: '/register' },
          {
            type: 'sources',
            title: 'Fuentes',
            items: [
              { label: 'Department of Home Affairs — Segunda Working Holiday visa (subclase 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/second-working-holiday-417' },
              { label: 'Department of Home Affairs — Segunda Work and Holiday visa (subclase 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/second-work-holiday-462' },
              { label: 'Fair Work Ombudsman — Payslips', url: 'https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips' },
              { label: 'Fair Work Ombudsman — Registros del empleador', url: 'https://www.fairwork.gov.au/pay-and-wages/paying-wages/record-keeping' },
              { label: 'Australian Taxation Office — Cómo ver tu income statement', url: 'https://www.ato.gov.au/individuals-and-families/jobs-and-employment-types/working-as-an-employee/income-statements/access-your-income-statement' },
            ],
          },
          { type: 'note', text: 'Revisado por última vez el 28 de diciembre de 2026. Esto es información general, no asesoramiento migratorio. Confirmá en immi.homeaffairs.gov.au o con un agente de migración registrado antes de aplicar.' },
        ],
      },
      fr: {
        title: 'Preuves pour ton deuxième visa Working Holiday : fiches de paie, lettre de l’employeur et Form 1263',
        description:
          'Ce que Home Affairs accepte pour prouver ton travail spécifié, ce qu’est devenu le Form 1263, une lettre à faire signer par ton employeur et quoi faire s’il te manque des fiches de paie.',
        content: [
          { type: 'p', text: 'Pour t’accorder un deuxième ou un troisième visa Working Holiday, Home Affairs demande des preuves de ton travail spécifié, et ces preuves **doivent couvrir toutes les périodes où tu as travaillé**. Aucun papier ne suffit à lui seul. La fiche de paie montre que tu as été payé, mais elle ne dit pas forcément où tu as travaillé. Le relevé bancaire montre l’argent reçu, mais pas les heures.' },
          { type: 'p', text: 'Il faut que plusieurs papiers racontent la même chose. Choisis une question et regarde lesquels y répondent :' },
          { type: 'embed', component: 'evidenceMatch' },
          { type: 'h2', text: 'Ce que Home Affairs accepte' },
          { type: 'p', text: 'Voici la liste de ses pages pour la [sous-classe 417](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/second-working-holiday-417) et la [sous-classe 462](https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/second-work-holiday-462). Tu peux joindre n’importe lequel de ces documents, et ton employeur peut être contacté pour vérification.' },
          {
            type: 'table',
            headers: ['Document', 'À savoir'],
            rows: [
              [
                '**Fiches de paie**',
                'Ton employeur doit te la donner au plus tard un jour ouvré après la paie, sur papier ou par e-mail, même s’il te paie en espèces.',
              ],
              [
                '**Relevés d’une banque australienne**',
                'Ils doivent couvrir toute la période déclarée. Télécharge-les avant de fermer le compte.',
              ],
              [
                '**Références de l’employeur**',
                'Une lettre signée. C’est le papier qui peut dire où tu as travaillé et ce que tu faisais.',
              ],
              [
                '**Accord de paiement à la pièce**',
                'Seulement si tu étais payé au bac, au seau ou au kilo. Il doit indiquer le tarif par pièce et la façon de la mesurer.',
              ],
              [
                '**Income statement ou déclaration d’impôts**',
                'La liste parle encore de « group certificates » et de « payment summaries ». Aujourd’hui, la plupart des employeurs déclarent à l’ATO et [ton income statement est dans myGov](https://www.ato.gov.au/individuals-and-families/jobs-and-employment-types/working-as-an-employee/income-statements/access-your-income-statement).',
              ],
              [
                '**Accord sur les retenues**',
                'Si le logement ou le transport était retiré de ta paie, le papier signé qui le détaille. Il explique pourquoi le virement est plus bas.',
              ],
            ],
          },
          { type: 'p', text: 'Si tu as été bénévole après des incendies ou des inondations, la preuve est différente : une lettre signée du coordinateur ou de l’hôte avec ton identité et ton numéro de passeport, ce que tu as fait, les codes postaux et le nombre de jours.' },
          { type: 'h2', text: 'Ce qu’est devenu le Form 1263' },
          { type: 'p', text: 'Le Form 1263 était l’« Employment verification » que signait ton employeur. Beaucoup de guides le demandent encore, mais **Home Affairs ne le propose plus au téléchargement et sa liste de preuves n’en parle pas** (vérifié le 28 décembre 2026). C’est pour ça qu’il n’y a pas de lien ici : la dernière version que nous avons trouvée date de 2018.' },
          { type: 'p', text: 'Si un employeur t’en a déjà signé un, garde-le : ça reste une déclaration signée de sa part. Si tu n’en as pas, inutile de le chercher. Demande une lettre.' },
          { type: 'h2', text: 'La lettre à demander à ton employeur' },
          { type: 'p', text: 'Demande-la pendant ta dernière semaine, quand ton chef a encore tes dates sous la main. Envoie-lui ce texte : il n’a plus qu’à remplir les blancs et à signer.' },
          { type: 'embed', component: 'employerLetterTemplate' },
          { type: 'p', text: 'Avant de la ranger, vérifie trois choses : les dates correspondent à tes fiches de paie, le code postal est celui du lieu de travail et non du siège, et l’ABN est bien celui de cette entreprise. Tu peux le chercher gratuitement sur [ABN Lookup](https://abr.business.gov.au/).' },
          { type: 'h2', text: 'S’il te manque quelque chose' },
          { type: 'p', text: '**On me paie en espèces, sans fiche de paie.** Demande-les maintenant, par écrit. Payer en espèces ne dispense pas ton employeur : [selon Fair Work, la fiche de paie t’est due quand même](https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips). Demande à être payé par virement à partir de maintenant et dépose ce que tu reçois en espèces. S’il refuse, ces jours seront difficiles à prouver : demande-toi si ce job vaut le coup pour ton visa.' },
          { type: 'p', text: '**J’ai perdu mes fiches de paie, ou on ne m’en a pas donné certaines.** Les employeurs doivent garder les registres pendant 7 ans et t’en donner une copie si tu la demandes, même après ton départ. Fair Work propose une [lettre toute prête pour les demander](https://portal.fairwork.gov.au/templates/request-for-records).' },
          { type: 'p', text: '**C’est une agence ou un sous-traitant qui m’a payé, pas la ferme.** C’est le nom de l’agence qui figurera sur tes fiches de paie et tes virements. Demande une lettre qui nomme l’agence et aussi l’exploitation où tu as travaillé, avec l’adresse et le code postal. Sinon, rien ne relie ta paie au lieu.' },
          { type: 'p', text: '**Le virement ne correspond pas à la fiche de paie.** Compare-le au net, pas au brut. S’il est quand même plus bas, cherche des retenues comme le logement ou le transport et garde l’accord que tu as signé. Si tu n’as rien signé, demande à ton employeur d’expliquer l’écart par écrit.' },
          { type: 'p', text: '**Mon employeur ne veut pas signer de lettre.** La lettre est une option parmi d’autres, pas une obligation. Les fiches de paie, les relevés bancaires et l’income statement pèsent le plus. Pour montrer où tu as travaillé, garde les messages avec l’adresse, ton contrat ou le planning.' },
          { type: 'h2', text: 'Comment tout réunir sans courir à la fin' },
          {
            type: 'steps',
            items: [
              { title: 'Avant de commencer', text: 'Vérifie que le [code postal et le travail comptent](/fr/blog/specified-work-eligible-postcodes-australia) pour ta sous-classe. Demande qui va te payer et s’il y a des fiches de paie.' },
              { title: 'À chaque paie', text: 'Enregistre la fiche de paie en PDF ailleurs que dans tes e-mails. Compare les heures à celles que tu as notées et signale tout écart la semaine même.' },
              { title: 'Ta dernière semaine', text: 'Demande la lettre signée et les fiches de paie manquantes. Note un téléphone et un e-mail de la personne qui a signé.' },
              { title: 'Avant de déposer', text: 'Fais un fichier par employeur, dans l’ordre des dates, et cherche les trous. Chaque période déclarée doit reposer sur quelque chose.' },
            ],
          },
          { type: 'h2', text: 'Le PDF d’Orary : tous tes jours dans un seul document' },
          { type: 'p', text: 'Si tu enregistres tes services dans Orary, tu peux télécharger un PDF, en anglais, avec le résumé du travail qui compte pour ton visa. Il contient :' },
          {
            type: 'ul',
            items: [
              'Ton **total de jours** pour le visa que tu vas demander, et combien il en exige.',
              '**Chaque semaine travaillée** : jours, heures payées, jours de visa et total cumulé.',
              '**Chaque service** : date, heure de début et de fin, employeur, code postal et heures payées.',
              '**Chaque employeur** avec son ABN, son code postal, son secteur et ton premier et dernier service.',
              'Les **fiches de paie** que tu as importées pour ces dates, et la façon dont les jours ont été comptés.',
            ],
          },
          { type: 'p', text: 'C’est gratuit. Il t’aide à remplir ta demande sans additionner les semaines à la main et à voir quelles fiches de paie il te manque. Ce n’est pas un document officiel : joins-le à tes fiches de paie et relevés, pas à leur place.' },
          { type: 'h2', text: 'Questions fréquentes' },
          {
            type: 'faq',
            items: [
              { q: 'Combien de jours dois-je prouver ?', a: 'Pour un deuxième visa, 120 jours à partir du 1er mars 2027, ou 88 si tu les termines et déposes avant le 28 février 2027 inclus. Pour un troisième, 179. À partir de mars, il faut aussi [t’inscrire et recevoir une invitation](/fr/blog/working-holiday-visa-ballot-second-third-year) avant de déposer.' },
              { q: 'Mon propre relevé d’heures suffit-il ?', a: 'Non. Home Affairs ne l’inclut pas dans sa liste. Il t’aide à repérer les fiches de paie manquantes et à remplir tes dates sans deviner, mais il accompagne les documents, il ne les remplace pas.' },
              { q: 'Les preuves sont-elles différentes pour le 462 ?', a: 'La liste est presque la même. Ce qui change, ce sont [les travaux et les zones qui comptent](/fr/blog/subclass-417-vs-462-working-holiday).' },
            ],
          },
          { type: 'cta', text: 'Note tes services, garde tes fiches de paie à côté et vois ce qu’il te manque avant de déposer.', label: 'Commence gratuitement', to: '/register' },
          {
            type: 'sources',
            title: 'Sources',
            items: [
              { label: 'Department of Home Affairs — Deuxième visa Working Holiday (sous-classe 417)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/second-working-holiday-417' },
              { label: 'Department of Home Affairs — Deuxième visa Work and Holiday (sous-classe 462)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/second-work-holiday-462' },
              { label: 'Fair Work Ombudsman — Fiches de paie', url: 'https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips' },
              { label: 'Fair Work Ombudsman — Registres de l’employeur', url: 'https://www.fairwork.gov.au/pay-and-wages/paying-wages/record-keeping' },
              { label: 'Australian Taxation Office — Consulter ton income statement', url: 'https://www.ato.gov.au/individuals-and-families/jobs-and-employment-types/working-as-an-employee/income-statements/access-your-income-statement' },
            ],
          },
          { type: 'note', text: 'Dernière vérification le 28 décembre 2026. Ceci est une information générale, pas un conseil en immigration. Vérifie sur immi.homeaffairs.gov.au ou auprès d’un agent de migration agréé avant de déposer.' },
        ],
      },
    },
  },

  {
    slug: 'working-holiday-visa-mistakes',
    rulesNotice: 'whm2027',
    title: '6 Mistakes That Ruin Your Second-Year Working Holiday Visa',
    description:
      'Most second-year visa problems come down to a handful of avoidable mistakes — from miscounting days to losing evidence. Here are the six biggest, with a real example of each.',
    date: '2026-06-15',
    updated: '2026-12-28',
    readingTime: 7,
    topic: 'visa',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: 'After 88 days of hard regional work, the last thing you want is a refusal over something avoidable. Almost every second-year problem traces back to one of these six mistakes — and all of them are easy to dodge if you know about them early.',
      },
      { type: 'h2', text: '1. Counting your days the wrong way' },
      {
        type: 'p',
        text: 'Two errors pull in opposite directions. A full-time week counts all **7 days**, weekend included, so counting only the shifts you did undercounts it. Part-time work counts only the days you worked, and a long shift is never two days, so an hours table that turns one 7.5-hour shift into 2 days overcounts. Example: Liam worked four 9-hour days a week and logged each week as 7 days. He was over-counting by 3 days every week.',
      },
      { type: 'h2', text: '2. Working in the wrong postcode or job type' },
      {
        type: 'p',
        text: 'Both the category and the location must qualify. Hospitality in a major city doesn’t count. Check before you start, not after.',
      },
      { type: 'h2', text: '3. No payslips (the cash-in-hand trap)' },
      {
        type: 'p',
        text: 'Cash with no paperwork means no proof. Those days are the most commonly rejected. Always get payslips and bank deposits.',
      },
      { type: 'h2', text: '4. Letting light weeks pile up' },
      {
        type: 'p',
        text: 'Part-time weeks only count the days you actually worked, so a run of light weeks can quietly add months to your 88. When you can, string together full-time weeks: each one counts all 7 days.',
      },
      { type: 'h2', text: '5. Leaving without a letter from your employer' },
      {
        type: 'p',
        text: 'A payslip doesn’t always say where you worked. A letter signed by your employer does: dates, tasks and postcode. Get it before you leave the job, while the employer still remembers you. It replaces Form 1263, which Home Affairs no longer offers. [Copy the template](/blog/working-holiday-visa-evidence-payslips).',
      },
      { type: 'h2', text: '6. Leaving it to the last minute' },
      {
        type: 'p',
        text: 'The work for a second visa has to be done during your first one. If it expires before you reach your days (120, or 88 if you lodge by 28 February 2027), you can’t complete the rest afterwards. Track from your very first shift so you always know exactly how many days you have — and how many to go.',
      },
      {
        type: 'cta',
        text: 'Never miscount again — Orary tracks your real visa-day total automatically.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'General guidance only. Verify current rules at immi.homeaffairs.gov.au.',
      },
    ],
    related: ['track-88-days-working-holiday-visa', 'working-holiday-visa-days-calculator'],
  },

  {
    slug: 'how-to-calculate-your-pay',
    title: 'How to Calculate Your Pay: hourly, overtime & penalty rates',
    description:
      'Your pay is more than hours × rate once nights, weekends and overtime come in. Here is how to calculate what you should actually earn, with a worked example of a full mixed week.',
    date: '2026-06-15',
    readingTime: 7,
    topic: 'earnings',
    countries: [],
    content: [
      {
        type: 'p',
        text: "If you're casual or part-time, \"hours × rate\" only tells half the story. Nights, weekends and public holidays often pay **penalty rates** (a higher multiplier), and overtime stacks on top. Knowing how to calculate your real pay is the only way to spot when you've been short-changed.",
      },
      { type: 'h2', text: 'The base formula' },
      {
        type: 'p',
        text: 'Start simple: **base pay = hours worked × your base hourly rate.** A 6-hour shift at $28/hour = $168. That’s your foundation before any penalties.',
      },
      { type: 'h2', text: 'Penalty rates (the part people miss)' },
      {
        type: 'p',
        text: 'Many awards pay more outside normal hours. The exact multipliers depend on your industry award, but a typical pattern looks like this:',
      },
      {
        type: 'table',
        headers: ['When', 'Typical multiplier', '$28 base becomes'],
        rows: [
          ['Weekday day', '1.0× (base)', '$28.00'],
          ['Evening / night', '1.15–1.3×', '~$32–$36'],
          ['Saturday', '1.25–1.5×', '~$35–$42'],
          ['Sunday', '1.5–2.0×', '~$42–$56'],
          ['Public holiday', '2.0–2.5×', '~$56–$70'],
        ],
      },
      { type: 'h2', text: 'Worked example — a full mixed week' },
      {
        type: 'ul',
        items: [
          'Mon–Wed: 3 × 6 h day shifts at $28 = $504',
          'Fri night: 6 h at $36 (1.3×) = $216',
          'Sun: 5 h at $42 (1.5×) = $210',
        ],
      },
      {
        type: 'p',
        text: 'Total gross for the week = $504 + $216 + $210 = **$930** for 23 hours. At a flat $28 you’d have calculated only $644 — the penalty rates added almost **$286**. If your payslip shows the flat number, you may be underpaid.',
      },
      { type: 'h2', text: 'Gross vs net' },
      {
        type: 'p',
        text: 'That $930 is **gross**. Your take-home (**net**) is after tax is withheld. Working holiday makers, for example, pay 15% on the first $45,000 — so always separate "what I earned" from "what hits my account".',
      },
      {
        type: 'cta',
        text: 'Set your day/night/weekend rates once and let Orary do the maths for every shift.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Multipliers are illustrative — your real penalty rates come from your industry award. Check yours at fairwork.gov.au.',
      },
    ],
    related: ['understand-australian-payslip', 'how-to-track-work-shifts', 'orary-vs-generic-time-tracking-apps', 'how-orary-calculates-earnings', 'budgeting-irregular-income'],
    translations: {
      es: {
        title: 'Cómo calcular tu sueldo: tarifa por hora, horas extra y recargos',
        description:
          'Tu sueldo es más que horas × tarifa cuando entran noches, fines de semana y horas extra. Acá está cómo calcular lo que deberías ganar de verdad, con un ejemplo trabajado de una semana mixta completa.',
        content: [
          { type: 'p', text: 'Si sos casual o part-time, "horas × tarifa" cuenta solo la mitad de la historia. Las noches, los fines de semana y los feriados suelen pagar **recargos** (un multiplicador más alto), y las horas extra se suman encima. Saber calcular tu sueldo real es la única forma de detectar cuándo te pagaron de menos.' },
          { type: 'h2', text: 'La fórmula base' },
          { type: 'p', text: 'Arrancá simple: **sueldo base = horas trabajadas × tu tarifa base por hora.** Un turno de 6 horas a $28/hora = $168. Esa es tu base antes de cualquier recargo.' },
          { type: 'h2', text: 'Recargos (la parte que la gente pasa por alto)' },
          { type: 'p', text: 'Muchos awards pagan más fuera del horario normal. Los multiplicadores exactos dependen del award de tu industria, pero un patrón típico se ve así:' },
          { type: 'table', headers: ['Cuándo', 'Multiplicador típico', '$28 base pasa a ser'], rows: [
            ['Día de semana', '1.0× (base)', '$28.00'],
            ['Tarde / noche', '1.15–1.3×', '~$32–$36'],
            ['Sábado', '1.25–1.5×', '~$35–$42'],
            ['Domingo', '1.5–2.0×', '~$42–$56'],
            ['Feriado', '2.0–2.5×', '~$56–$70'],
          ] },
          { type: 'h2', text: 'Ejemplo trabajado — una semana mixta completa' },
          { type: 'ul', items: [
            'Lun–Mié: 3 × 6 h de día a $28 = $504',
            'Vie noche: 6 h a $36 (1.3×) = $216',
            'Dom: 5 h a $42 (1.5×) = $210',
          ] },
          { type: 'p', text: 'Total bruto de la semana = $504 + $216 + $210 = **$930** por 23 horas. A un plano de $28 habrías calculado solo $644 — los recargos sumaron casi **$286**. Si tu payslip muestra el número plano, puede que te estén pagando de menos.' },
          { type: 'h2', text: 'Bruto vs neto' },
          { type: 'p', text: 'Esos $930 son **brutos**. Lo que te llevás a casa (**neto**) es después de la retención de impuestos. Los working holiday makers, por ejemplo, pagan 15% sobre los primeros $45,000 — así que separá siempre "lo que gané" de "lo que entra a mi cuenta".' },
          { type: 'cta', text: 'Configurá tus tarifas de día/noche/finde una vez y dejá que Orary haga las cuentas de cada turno.', label: 'Probá Orary gratis', to: '/register' },
          { type: 'note', text: 'Los multiplicadores son ilustrativos — tus recargos reales salen del award de tu industria. Revisá el tuyo en fairwork.gov.au.' },
        ],
      },
      fr: {
        title: 'Comment calculer ta paie : taux horaire, heures sup et majorations',
        description:
          'Ta paie, c’est plus que heures × taux dès que les nuits, week-ends et heures sup entrent en jeu. Voici comment calculer ce que tu devrais vraiment gagner, avec un exemple chiffré d’une semaine mixte complète.',
        content: [
          { type: 'p', text: "Si tu es casual ou à temps partiel, « heures × taux » ne raconte que la moitié de l'histoire. Les nuits, week-ends et jours fériés paient souvent des **majorations** (un multiplicateur plus élevé), et les heures sup s'ajoutent par-dessus. Savoir calculer ta vraie paie est le seul moyen de repérer quand on t'a sous-payé." },
          { type: 'h2', text: 'La formule de base' },
          { type: 'p', text: 'Commence simple : **paie de base = heures travaillées × ton taux horaire de base.** Un service de 6 heures à $28/heure = $168. C’est ta fondation avant toute majoration.' },
          { type: 'h2', text: 'Les majorations (la partie qu’on oublie)' },
          { type: 'p', text: 'Beaucoup d’awards paient plus en dehors des heures normales. Les multiplicateurs exacts dépendent de l’award de ton secteur, mais un schéma typique ressemble à ceci :' },
          { type: 'table', headers: ['Quand', 'Multiplicateur typique', '$28 de base devient'], rows: [
            ['Jour de semaine', '1,0× (base)', '$28.00'],
            ['Soir / nuit', '1,15–1,3×', '~$32–$36'],
            ['Samedi', '1,25–1,5×', '~$35–$42'],
            ['Dimanche', '1,5–2,0×', '~$42–$56'],
            ['Jour férié', '2,0–2,5×', '~$56–$70'],
          ] },
          { type: 'h2', text: 'Exemple chiffré — une semaine mixte complète' },
          { type: 'ul', items: [
            'Lun–Mer : 3 × 6 h de jour à $28 = $504',
            'Ven nuit : 6 h à $36 (1,3×) = $216',
            'Dim : 5 h à $42 (1,5×) = $210',
          ] },
          { type: 'p', text: 'Total brut de la semaine = $504 + $216 + $210 = **$930** pour 23 heures. À un taux plat de $28 tu n’aurais calculé que $644 — les majorations ont ajouté presque **$286**. Si ta fiche de paie affiche le chiffre plat, tu es peut-être sous-payé.' },
          { type: 'h2', text: 'Brut vs net' },
          { type: 'p', text: 'Ces $930 sont **bruts**. Ce que tu touches (**net**) est après retenue d’impôt. Les working holiday makers, par exemple, paient 15% sur les premiers $45,000 — alors sépare toujours « ce que j’ai gagné » de « ce qui arrive sur mon compte ».' },
          { type: 'cta', text: 'Règle tes taux jour/nuit/week-end une fois et laisse Orary faire les calculs pour chaque service.', label: 'Essaie Orary gratuitement', to: '/register' },
          { type: 'note', text: 'Les multiplicateurs sont illustratifs — tes vraies majorations viennent de l’award de ton secteur. Vérifie le tien sur fairwork.gov.au.' },
        ],
      },
    },
  },

  {
    slug: 'understand-australian-payslip',
    title: 'Understanding Your Australian Payslip, Line by Line',
    description:
      'Gross, tax, super, net — your Australian payslip has more going on than the final number. Here is what every line means, including the 12% super rate, with an annotated example.',
    date: '2026-06-15',
    readingTime: 6,
    topic: 'earnings',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "Your payslip is a receipt for your work — and the only way to check you've been paid correctly. But between gross, PAYG, super and net, it can look like code. Here's every part decoded.",
      },
      { type: 'h2', text: 'The main lines on a payslip' },
      {
        type: 'table',
        headers: ['Line', 'What it means'],
        rows: [
          ['Gross pay', 'Total earned before any tax is taken out.'],
          ['PAYG tax withheld', 'Income tax your employer sends to the ATO on your behalf.'],
          ['Superannuation', 'Retirement money paid ON TOP of your wage (not deducted from it).'],
          ['Net pay', 'What actually lands in your bank account (gross − tax).'],
          ['YTD totals', 'Year-to-date running totals for each of the above.'],
        ],
      },
      { type: 'h2', text: 'Superannuation: the 12% on top' },
      {
        type: 'p',
        text: 'From **1 July 2025** the super guarantee rate is **12%**. Crucially, super is paid *on top* of your wage — it’s not taken out of your pay. On $930 of gross wages, your employer should add **$111.60** of super (12%) into your super fund. As a working holiday maker you can later claim this back when you leave Australia (DASP).',
      },
      { type: 'h2', text: 'Worked example' },
      {
        type: 'p',
        text: 'A week shows: **Gross $930**, **PAYG $139.50** (15% WHM rate), **Net $790.50**, and **Super $111.60** sitting separately. If the super line is missing or the hours don’t match what you worked, that’s a red flag worth raising.',
      },
      { type: 'h2', text: 'How to check it’s right' },
      {
        type: 'ul',
        items: [
          'Hours and rate match what you actually worked.',
          'Penalty rates applied for nights/weekends.',
          'Super is present and ≈12% of gross.',
          'Net = gross − tax (super is separate, not subtracted).',
        ],
      },
      {
        type: 'cta',
        text: 'Upload a payslip and let Orary read the figures and check them against your shifts.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'General information only. Confirm current rates at ato.gov.au and your pay rate at fairwork.gov.au.',
      },
    ],
    related: ['how-to-calculate-your-pay', 'working-holiday-maker-tax-refund-australia', 'penalty-rates-australia-explained', 'export-shift-data-tax-time'],
  },

  {
    slug: 'tax-delivery-gig-workers-australia',
    title: 'Tax for Delivery & Gig Workers in Australia: ABN, GST & Deductions',
    description:
      'Delivery and gig work means you are a contractor — with an ABN, your own tax to set aside, and deductions to claim. Here is how it works, with a worked example of a rider’s return.',
    date: '2026-06-15',
    updated: '2026-12-28',
    readingTime: 7,
    topic: 'tax',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "When you deliver for Uber Eats, DoorDash or Menulog, you're not an employee — you're a **sole trader**. That changes everything about tax: no one withholds it for you, you need an ABN, and you can claim deductions. Get it right and you keep more; get it wrong and you get a bill.",
      },
      { type: 'h2', text: 'You need an ABN' },
      {
        type: 'p',
        text: 'Gig platforms require an **Australian Business Number (ABN)** because you’re running a small business. It’s free to get and means your delivery income is business income you report at tax time.',
      },
      { type: 'h2', text: 'GST — the $75,000 rule' },
      {
        type: 'p',
        text: 'For **food delivery**, you only need to register for GST once your business turnover passes **$75,000/year** — most part-time riders never reach it. (Note: rideshare like Uber driving is different — GST applies from the first dollar. Food delivery follows the $75k threshold.)',
      },
      { type: 'h2', text: 'Deductions you can claim' },
      {
        type: 'ul',
        items: [
          'By car: cents per km, or a logbook with your actual costs. By motorbike or bike: the work share of your actual costs (see our mileage guide).',
          'Phone and data (the work-use portion).',
          'Bags, helmet and other equipment.',
          'Platform/service fees taken by the app.',
        ],
      },
      { type: 'h2', text: "Worked example — a rider's return" },
      {
        type: 'p',
        text: 'Sam earns **$18,000** delivering over the year. He claims **$3,200** in deductions (kilometres, phone, equipment). His taxable income is $18,000 − $3,200 = **$14,800**. As a working holiday maker he’d pay 15% on that = **$2,220** — instead of $2,700 without the deductions. Tracking expenses saved him **$480**.',
      },
      { type: 'h2', text: 'Set aside tax as you go' },
      {
        type: 'p',
        text: 'Because no tax is withheld, put aside roughly **15–20% of each payout** so you’re not caught short at tax time. Tracking income and expenses through the year makes that automatic.',
      },
      {
        type: 'cta',
        text: 'Track delivery income, kilometres and expenses for an effortless tax time.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'General information only, not tax advice. Confirm current thresholds and rules at ato.gov.au.',
      },
    ],
    related: ['mileage-deduction-delivery-riders', 'is-delivery-driving-worth-it', 'delivery-rider-tax-deductions', 'export-shift-data-tax-time'],
  },

  {
    slug: 'mileage-deduction-delivery-riders',
    title: 'Mileage Deductions for Delivery Riders (AU, UK, US, Canada & Ireland)',
    description:
      'What delivery riders can claim per kilometre in 2026–27: the ATO’s 91c rate and its 5,000 km cap, why motorbikes and e-bikes work differently, the rules in the UK, US, Canada and Ireland, and a worked example.',
    date: '2026-06-15',
    updated: '2026-12-28',
    readingTime: 7,
    topic: 'tax',
    countries: ['AU', 'GB', 'US', 'CA', 'IE'],
    content: [
      { type: 'p', text: 'If you deliver as a contractor, the distance you ride or drive for work lowers the income you pay tax on. How much depends on two things people often miss: **your country’s method** and **your vehicle**. The per-kilometre rate everyone quotes in Australia, for example, is only for cars.' },
      { type: 'h2', text: 'Rates and methods by country' },
      {
        type: 'table',
        headers: ['Country', 'If you are self-employed', 'Watch out for'],
        rows: [
          ['Australia', '**91c/km** in 2026–27 (88c in 2025–26), or a logbook', 'Cars only, up to 5,000 km per car'],
          ['United Kingdom', '**55p/mile** for the first 10,000 miles, then 25p. Motorcycles: **24p/mile**', '55p applies from 6 April 2026; it was 45p before'],
          ['United States', '**76¢/mile** from 1 July 2026, 72.5¢ from January to June, or actual costs', 'For cars, vans, pickups and panel trucks'],
          ['Canada', 'The business share of your actual costs', 'The 73¢/km rate is for allowances employers pay, not a deduction for the self-employed'],
          ['Ireland', 'The business share of your actual costs', 'The civil service rates are for employees, not sole traders'],
        ],
      },
      { type: 'h2', text: 'Australia by car: cents per kilometre' },
      { type: 'p', text: 'Multiply your **work kilometres** by the rate. The rate already includes fuel, servicing, registration, insurance and loss of value, so you can’t claim any of those on top. You don’t need receipts, but you do need to show how you worked out the kilometres: a record of each session is the simplest way.' },
      { type: 'p', text: 'The limit is **5,000 km per car per year**. At 91c, the most you can claim this way in 2026–27 is **$4,550**.' },
      { type: 'h2', text: 'Australia by car: the logbook' },
      { type: 'p', text: 'You record every trip, work and private, for **at least 12 weeks in a row**. That gives your work-use percentage, which you apply to everything the car cost you in the year. There’s no kilometre limit, and the same logbook works for five years unless your situation changes. You need the receipts and the odometer readings.' },
      { type: 'h2', text: 'Motorbike, scooter or e-bike in Australia' },
      { type: 'note', text: 'A motorbike is not a car for the ATO: you can’t use the cents-per-kilometre rate.' },
      { type: 'p', text: 'You claim the work share of what you **actually spent**: fuel, repairs, registration, insurance. The ATO’s own example is a rider who logs 800 km, 600 of them for work, and claims 75% of the costs. Bicycles and e-bikes aren’t cars either, so keep the receipts for repairs, tyres and batteries, and ask the ATO or a tax agent how to claim the bike itself. In every case the kilometres still matter: they prove your work share.' },
      { type: 'h2', text: 'Worked example: 200 km a week by car' },
      { type: 'p', text: 'You deliver by car in Sydney, **200 km a week for 40 weeks**: 8,000 work kilometres. Your car cost you $9,000 in the year and the logbook shows 60% work use.' },
      {
        type: 'table',
        headers: ['Method', 'Calculation', 'Deduction', 'Tax saved at 15%'],
        rows: [
          ['Cents per km', '5,000 km (the cap) × $0.91', '$4,550', '$682.50'],
          ['Logbook', '60% of $9,000', '$5,400', '$810'],
        ],
      },
      { type: 'p', text: 'The 15% is the working holiday maker rate on the first $45,000. Below 5,000 km a year the per-kilometre rate is usually the easy choice. Above it, every extra kilometre is worth nothing without a logbook.' },
      { type: 'h2', text: 'What to write down each session' },
      {
        type: 'ul',
        items: [
          'The date and the app you worked for.',
          'Kilometres driven for work, from the odometer or your phone.',
          'What you spent: fuel, tolls, repairs. Keep the receipt.',
          'The odometer on 1 July and 30 June, if you use a logbook.',
        ],
      },
      { type: 'cta', text: 'Log kilometres and fuel with each delivery session, and have the record ready at tax time.', label: 'Try Orary free', to: '/register' },
      { type: 'h2', text: 'Common questions' },
      {
        type: 'faq',
        items: [
          { q: 'Can I claim fuel as well as the cents-per-kilometre rate?', a: 'No. The rate already includes fuel and every other running cost of the car. To claim fuel by its receipts, use the logbook method.' },
          { q: 'I drove more than 5,000 km. Can I claim the rest?', a: 'Not with cents per kilometre: it stops at 5,000 km per car. With a logbook there is no kilometre limit.' },
          { q: 'I use two cars. Is the cap shared?', a: 'No, the 5,000 km limit is per car.' },
          { q: 'Do I need receipts?', a: 'For cents per kilometre, no, only a record of how you got to your kilometres. For the logbook, a motorbike or a bike, yes.' },
        ],
      },
      {
        type: 'sources',
        title: 'Sources',
        items: [
          { label: 'ATO: cents per kilometre method', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/cars-transport-and-travel/motor-vehicle-and-car-expenses/expenses-for-a-car-you-own-or-lease/cents-per-kilometre-method' },
          { label: 'ATO: logbook method', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/cars-transport-and-travel/motor-vehicle-and-car-expenses/expenses-for-a-car-you-own-or-lease/logbook-method' },
          { label: 'ATO: expenses for a vehicle that isn’t a car', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/cars-transport-and-travel/motor-vehicle-and-car-expenses/expenses-for-a-vehicle-that-isn-t-yours-or-isn-t-a-car' },
          { label: 'GOV.UK: simplified expenses for vehicles', url: 'https://www.gov.uk/simpler-income-tax-simplified-expenses/vehicles' },
          { label: 'IRS: standard mileage rates', url: 'https://www.irs.gov/tax-professionals/standard-mileage-rates' },
          { label: 'CRA: calculating motor vehicle expenses', url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/sole-proprietorships-partnerships/report-business-income-expenses/completing-form-t2125/calculating-motor-vehicle-expenses.html' },
          { label: 'Revenue: claiming a deduction for expenses', url: 'https://www.revenue.ie/en/starting-a-business/claiming-a-deduction-for-expenses/index.aspx' },
        ],
      },
      { type: 'note', text: 'General information, not tax advice. Rates checked in December 2026; they change every year, so confirm them with your tax office before you lodge.' },
    ],
    related: ['tax-delivery-gig-workers-australia', 'is-delivery-driving-worth-it', 'track-delivery-earnings-multiple-apps', 'how-to-calculate-your-pay', 'delivery-rider-tax-deductions', 'best-vehicle-for-delivery'],
    translations: {
      es: {
        title: 'Deducción por kilómetros para riders de delivery (AU, UK, US, Canadá e Irlanda)',
        description:
          'Cuánto podés deducir por kilómetro en 2026–27 si hacés delivery: la tasa de 91c de la ATO y su tope de 5.000 km, por qué las motos y e-bikes van por otro lado, las reglas de otros cuatro países y un ejemplo con números.',
        content: [
          { type: 'p', text: 'Si hacés delivery como independiente, la distancia que recorrés por trabajo baja el ingreso sobre el que pagás impuestos. Cuánto depende de dos cosas que muchos pasan por alto: **el método de tu país** y **tu vehículo**. La tasa por kilómetro que todos citan en Australia, por ejemplo, es solo para autos.' },
          { type: 'h2', text: 'Tasas y métodos por país' },
          { type: 'table', headers: ['País', 'Si trabajás como independiente', 'Atención'], rows: [
            ['Australia', '**91c/km** en 2026–27 (88c en 2025–26), o logbook', 'Solo autos, hasta 5.000 km por auto'],
            ['Reino Unido', '**55p/milla** las primeras 10.000 millas, después 25p. Motos: **24p/milla**', 'Los 55p rigen desde el 6 de abril de 2026; antes eran 45p'],
            ['Estados Unidos', '**76¢/milla** desde el 1 de julio de 2026, 72,5¢ de enero a junio, o costos reales', 'Para autos, vans, pickups y camionetas de reparto'],
            ['Canadá', 'La parte laboral de tus costos reales', 'Los 73¢/km son para lo que reintegra un empleador, no una deducción para independientes'],
            ['Irlanda', 'La parte laboral de tus costos reales', 'Las tasas del servicio civil son para empleados, no para independientes'],
          ] },
          { type: 'h2', text: 'Australia en auto: centavos por kilómetro' },
          { type: 'p', text: 'Multiplicás tus **kilómetros de trabajo** por la tasa. Ya incluye combustible, service, registración, seguro y pérdida de valor del auto, así que no podés sumar nada de eso aparte. No te piden recibos, pero sí que muestres cómo calculaste los kilómetros: anotarlos en cada sesión es lo más simple.' },
          { type: 'p', text: 'El límite es de **5.000 km por auto por año**. A 91c, lo máximo que podés deducir así en 2026–27 son **$4.550**.' },
          { type: 'h2', text: 'Australia en auto: el logbook' },
          { type: 'p', text: 'Anotás todos los viajes, de trabajo y personales, durante **al menos 12 semanas seguidas**. De ahí sale tu porcentaje de uso laboral, que aplicás a todo lo que te costó el auto en el año. No hay límite de kilómetros y el mismo logbook sirve cinco años, salvo que cambie tu situación. Necesitás los recibos y las lecturas del odómetro.' },
          { type: 'h2', text: 'Moto, scooter o e-bike en Australia' },
          { type: 'note', text: 'Para la ATO una moto no es un auto: no podés usar la tasa de centavos por kilómetro.' },
          { type: 'p', text: 'Deducís la parte laboral de lo que **gastaste de verdad**: combustible, reparaciones, registración, seguro. El ejemplo de la propia ATO es alguien que anota 800 km en moto, 600 de ellos por trabajo, y deduce el 75% de los costos. Las bicis y e-bikes tampoco son autos: guardá los recibos de reparaciones, cubiertas y baterías, y consultá con la ATO o un tax agent cómo deducir la bici en sí. En todos los casos los kilómetros importan, porque prueban tu parte laboral.' },
          { type: 'h2', text: 'Ejemplo: 200 km por semana en auto' },
          { type: 'p', text: 'Repartís en auto en Sídney, **200 km por semana durante 40 semanas**: 8.000 kilómetros de trabajo. El auto te costó $9.000 en el año y el logbook muestra un 60% de uso laboral.' },
          { type: 'table', headers: ['Método', 'Cuenta', 'Deducción', 'Impuesto que ahorrás al 15%'], rows: [
            ['Centavos por km', '5.000 km (el tope) × $0,91', '$4.550', '$682,50'],
            ['Logbook', '60% de $9.000', '$5.400', '$810'],
          ] },
          { type: 'p', text: 'El 15% es la tasa de working holiday sobre los primeros $45.000. Por debajo de 5.000 km al año, la tasa por kilómetro suele ser lo más práctico. Por encima, cada kilómetro extra no vale nada sin un logbook.' },
          { type: 'h2', text: 'Qué anotar en cada sesión' },
          { type: 'ul', items: [
            'La fecha y la app para la que trabajaste.',
            'Los kilómetros de trabajo, del odómetro o del celular.',
            'Lo que gastaste: combustible, peajes, reparaciones. Guardá el recibo.',
            'El odómetro el 1 de julio y el 30 de junio, si usás logbook.',
          ] },
          { type: 'cta', text: 'Anotá kilómetros y combustible en cada sesión de delivery y tené el registro listo para los impuestos.', label: 'Probá Orary gratis', to: '/register' },
          { type: 'h2', text: 'Preguntas frecuentes' },
          { type: 'faq', items: [
            { q: '¿Puedo deducir el combustible además de los centavos por kilómetro?', a: 'No. La tasa ya incluye el combustible y los demás costos del auto. Para deducir el combustible con recibos, usá el logbook.' },
            { q: 'Hice más de 5.000 km. ¿Puedo deducir el resto?', a: 'Con centavos por kilómetro no: el tope es de 5.000 km por auto. Con logbook no hay límite de kilómetros.' },
            { q: 'Uso dos autos. ¿El tope se comparte?', a: 'No, el límite de 5.000 km es por auto.' },
            { q: '¿Necesito recibos?', a: 'Para centavos por kilómetro no, solo un registro de cómo llegaste a tus kilómetros. Para el logbook, una moto o una bici, sí.' },
          ] },
          { type: 'sources', title: 'Fuentes', items: [
            { label: 'ATO: método de centavos por kilómetro', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/cars-transport-and-travel/motor-vehicle-and-car-expenses/expenses-for-a-car-you-own-or-lease/cents-per-kilometre-method' },
            { label: 'ATO: método del logbook', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/cars-transport-and-travel/motor-vehicle-and-car-expenses/expenses-for-a-car-you-own-or-lease/logbook-method' },
            { label: 'ATO: gastos de un vehículo que no es un auto', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/cars-transport-and-travel/motor-vehicle-and-car-expenses/expenses-for-a-vehicle-that-isn-t-yours-or-isn-t-a-car' },
            { label: 'GOV.UK: gastos simplificados de vehículos', url: 'https://www.gov.uk/simpler-income-tax-simplified-expenses/vehicles' },
            { label: 'IRS: tasas estándar por milla', url: 'https://www.irs.gov/tax-professionals/standard-mileage-rates' },
            { label: 'CRA: cálculo de gastos del vehículo', url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/sole-proprietorships-partnerships/report-business-income-expenses/completing-form-t2125/calculating-motor-vehicle-expenses.html' },
            { label: 'Revenue: deducción de gastos', url: 'https://www.revenue.ie/en/starting-a-business/claiming-a-deduction-for-expenses/index.aspx' },
          ] },
          { type: 'note', text: 'Información general, no asesoría fiscal. Tasas revisadas en diciembre de 2026; cambian cada año, así que confirmalas con tu oficina fiscal antes de presentar la declaración.' },
        ],
      },
      fr: {
        title: 'Déduction kilométrique pour les livreurs (AU, UK, US, Canada et Irlande)',
        description:
          'Ce qu’un livreur peut déduire au kilomètre en 2026–27 : le taux de 91c de l’ATO et son plafond de 5 000 km, pourquoi les motos et vélos électriques suivent d’autres règles, quatre autres pays et un exemple chiffré.',
        content: [
          { type: 'p', text: 'Si tu livres comme indépendant, la distance que tu parcours pour le travail réduit le revenu sur lequel tu paies l’impôt. De combien ? Cela dépend de deux choses qu’on oublie souvent : **la méthode de ton pays** et **ton véhicule**. Le taux au kilomètre que tout le monde cite en Australie, par exemple, ne vaut que pour les voitures.' },
          { type: 'h2', text: 'Taux et méthodes par pays' },
          { type: 'table', headers: ['Pays', 'Si tu es indépendant', 'Attention'], rows: [
            ['Australie', '**91c/km** en 2026–27 (88c en 2025–26), ou un carnet de bord', 'Voitures seulement, jusqu’à 5 000 km par voiture'],
            ['Royaume-Uni', '**55p/mile** pour les 10 000 premiers miles, puis 25p. Motos : **24p/mile**', 'Les 55p s’appliquent depuis le 6 avril 2026 ; c’était 45p avant'],
            ['États-Unis', '**76¢/mile** depuis le 1er juillet 2026, 72,5¢ de janvier à juin, ou les frais réels', 'Pour les voitures, vans, pick-up et fourgonnettes'],
            ['Canada', 'La part professionnelle de tes frais réels', 'Les 73¢/km concernent ce que rembourse un employeur, pas une déduction pour indépendants'],
            ['Irlande', 'La part professionnelle de tes frais réels', 'Les taux de la fonction publique sont pour les salariés, pas pour les indépendants'],
          ] },
          { type: 'h2', text: 'L’Australie en voiture : le taux au kilomètre' },
          { type: 'p', text: 'Tu multiplies tes **kilomètres professionnels** par le taux. Il comprend déjà le carburant, l’entretien, l’immatriculation, l’assurance et la perte de valeur : tu ne peux rien ajouter de tout cela. Pas besoin de reçus, mais tu dois pouvoir montrer comment tu as calculé tes kilomètres. Les noter à chaque session reste le plus simple.' },
          { type: 'p', text: 'La limite est de **5 000 km par voiture et par an**. À 91c, le maximum déductible ainsi en 2026–27 est de **$4 550**.' },
          { type: 'h2', text: 'L’Australie en voiture : le carnet de bord' },
          { type: 'p', text: 'Tu notes tous tes trajets, professionnels et privés, pendant **au moins 12 semaines d’affilée**. Tu obtiens ta part d’usage professionnel, que tu appliques à tout ce que la voiture t’a coûté dans l’année. Il n’y a pas de limite de kilomètres, et le même carnet sert cinq ans sauf si ta situation change. Il te faut les reçus et les relevés du compteur.' },
          { type: 'h2', text: 'Moto, scooter ou vélo électrique en Australie' },
          { type: 'note', text: 'Pour l’ATO, une moto n’est pas une voiture : tu ne peux pas utiliser le taux au kilomètre.' },
          { type: 'p', text: 'Tu déduis la part professionnelle de ce que tu as **réellement dépensé** : carburant, réparations, immatriculation, assurance. L’exemple de l’ATO est celui d’un motard qui note 800 km, dont 600 pour le travail, et déduit 75 % des frais. Les vélos, électriques ou non, ne sont pas des voitures non plus : garde les reçus des réparations, pneus et batteries, et demande à l’ATO ou à un tax agent comment déduire le vélo lui-même. Dans tous les cas, les kilomètres comptent : ils prouvent ta part professionnelle.' },
          { type: 'h2', text: 'Exemple : 200 km par semaine en voiture' },
          { type: 'p', text: 'Tu livres en voiture à Sydney, **200 km par semaine pendant 40 semaines** : 8 000 kilomètres professionnels. La voiture t’a coûté $9 000 dans l’année et le carnet de bord montre 60 % d’usage professionnel.' },
          { type: 'table', headers: ['Méthode', 'Calcul', 'Déduction', 'Impôt économisé à 15 %'], rows: [
            ['Taux au km', '5 000 km (le plafond) × $0,91', '$4 550', '$682,50'],
            ['Carnet de bord', '60 % de $9 000', '$5 400', '$810'],
          ] },
          { type: 'p', text: 'Les 15 % sont le taux working holiday sur les premiers $45 000. En dessous de 5 000 km par an, le taux au kilomètre est en général le plus pratique. Au-dessus, chaque kilomètre de plus ne vaut rien sans carnet de bord.' },
          { type: 'h2', text: 'Quoi noter à chaque session' },
          { type: 'ul', items: [
            'La date et l’appli pour laquelle tu as travaillé.',
            'Les kilomètres professionnels, au compteur ou avec ton téléphone.',
            'Ce que tu as dépensé : carburant, péages, réparations. Garde le reçu.',
            'Le compteur au 1er juillet et au 30 juin, si tu tiens un carnet de bord.',
          ] },
          { type: 'cta', text: 'Note kilomètres et carburant à chaque session de livraison, et garde le relevé prêt pour les impôts.', label: 'Essaie Orary gratuitement', to: '/register' },
          { type: 'h2', text: 'Questions fréquentes' },
          { type: 'faq', items: [
            { q: 'Puis-je déduire le carburant en plus du taux au kilomètre ?', a: 'Non. Le taux comprend déjà le carburant et tous les autres frais de la voiture. Pour déduire le carburant avec des reçus, utilise le carnet de bord.' },
            { q: 'J’ai fait plus de 5 000 km. Puis-je déduire le reste ?', a: 'Pas avec le taux au kilomètre : il s’arrête à 5 000 km par voiture. Avec un carnet de bord, il n’y a pas de limite.' },
            { q: 'J’utilise deux voitures. Le plafond est-il partagé ?', a: 'Non, la limite de 5 000 km est par voiture.' },
            { q: 'Faut-il des reçus ?', a: 'Pour le taux au kilomètre, non, seulement un relevé qui explique tes kilomètres. Pour le carnet de bord, une moto ou un vélo, oui.' },
          ] },
          { type: 'sources', title: 'Sources', items: [
            { label: 'ATO : méthode au kilomètre', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/cars-transport-and-travel/motor-vehicle-and-car-expenses/expenses-for-a-car-you-own-or-lease/cents-per-kilometre-method' },
            { label: 'ATO : méthode du carnet de bord', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/cars-transport-and-travel/motor-vehicle-and-car-expenses/expenses-for-a-car-you-own-or-lease/logbook-method' },
            { label: 'ATO : frais d’un véhicule qui n’est pas une voiture', url: 'https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/cars-transport-and-travel/motor-vehicle-and-car-expenses/expenses-for-a-vehicle-that-isn-t-yours-or-isn-t-a-car' },
            { label: 'GOV.UK : frais simplifiés pour les véhicules', url: 'https://www.gov.uk/simpler-income-tax-simplified-expenses/vehicles' },
            { label: 'IRS : taux standard au mile', url: 'https://www.irs.gov/tax-professionals/standard-mileage-rates' },
            { label: 'ARC : calcul des frais de véhicule', url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/sole-proprietorships-partnerships/report-business-income-expenses/completing-form-t2125/calculating-motor-vehicle-expenses.html' },
            { label: 'Revenue : déduction des frais', url: 'https://www.revenue.ie/en/starting-a-business/claiming-a-deduction-for-expenses/index.aspx' },
          ] },
          { type: 'note', text: 'Information générale, pas un conseil fiscal. Taux vérifiés en décembre 2026 ; ils changent chaque année, alors confirme-les auprès de ton administration fiscale avant ta déclaration.' },
        ],
      },
    },
  },

  {
    slug: 'track-delivery-earnings-multiple-apps',
    title: 'How to Track Delivery Earnings Across Uber Eats, DoorDash & Menulog',
    description:
      'Running multiple delivery apps splits your money across three dashboards and none of them show your real total. Here is exactly what to track, a real multi-app week broken down day by day, and the numbers that reveal which app is actually worth your time.',
    date: '2026-06-15',
    readingTime: 9,
    topic: 'delivery',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "You finish a ten-hour day on the bike, legs aching, and you *feel* like you smashed it. Uber Eats says you earned **$182**. DoorDash says **$116**. Menulog says **$54**. Three numbers, three apps — and not one of them answers the only question that matters: how much did you actually make today, and which app was even worth opening?",
      },
      {
        type: 'p',
        text: "That blind spot is normal. Every platform shows you its own slice and hides the rest, so the more apps you run, the less you actually know about your own week. Here is how to fix it — what to track, how to read it, and a real week broken down so you can see exactly what the dashboards leave out.",
      },
      { type: 'h2', text: 'Why no single app shows your real total' },
      {
        type: 'p',
        text: 'Each app is built to keep you inside it, not to give you the full picture. Uber Eats will never tell you that DoorDash paid you more per hour last Tuesday. The only way to see your true total is to pull every platform into one place — and that is the one thing none of them will do for you.',
      },
      {
        type: 'table',
        headers: ['', 'Shows your earnings', 'Shows every app'],
        rows: [
          ['Uber Eats', '✓', '✗'],
          ['DoorDash', '✓', '✗'],
          ['Menulog', '✓', '✗'],
          ['**Your own log**', '**✓**', '**✓**'],
        ],
      },
      { type: 'h2', text: 'What to actually track per session' },
      {
        type: 'p',
        text: 'You can only improve what you measure, and "I think Uber is better" is not a measurement. For every session, on every app, capture these:',
      },
      {
        type: 'table',
        headers: ['Track this', 'Because it tells you'],
        rows: [
          ['Earnings (base + tips)', 'Your real income — not the headline figure the app pushes'],
          ['Online hours', 'The basis of your true hourly rate'],
          ['Orders', 'Your average pay per order'],
          ['Distance (km)', 'What you are really spending on fuel'],
          ['Fuel, tolls & parking', 'The costs that turn "earnings" into actual profit'],
          ['Platform', 'The single field that lets you compare apps side by side'],
        ],
      },
      { type: 'h2', text: 'The numbers worth calculating' },
      {
        type: 'p',
        text: 'Raw earnings lie. A $250 day can be worse than a $180 day once you count the hours and the fuel. These are the figures that actually tell you what is going on:',
      },
      {
        type: 'ul',
        items: [
          '**$/hour** — the single most honest number you have.',
          '**$/order** — lots of orders, low pay? You are being kept busy, not paid.',
          '**$/km** — short, dense runs beat long ones almost every time.',
          '**Best weekday and best peak** — when your effort is actually rewarded.',
        ],
      },
      {
        type: 'note',
        text: 'Your real hourly rate is **(earnings − fuel − tolls − parking) ÷ online hours**. Work it out once by hand and it stings. Orary does it for you after every session.',
      },
      { type: 'h2', text: 'A real multi-app week, day by day' },
      {
        type: 'p',
        text: 'Here is where the dashboards fall apart. Below is one rider running all three apps across five days. Each app only shows its own column — but line them up and the week finally makes sense.',
      },
      {
        type: 'table',
        headers: ['Day', 'Uber Eats', 'DoorDash', 'Menulog'],
        rows: [
          ['Mon', '$35', '$28', '$15'],
          ['Tue', '$40', '$22', '$20'],
          ['Thu', '$30', '$25', '$10'],
          ['Fri', '$60', '$45', '$30'],
          ['Sat', '$45', '$30', '$20'],
          ['**Total**', '**$210**', '**$150**', '**$95**'],
        ],
      },
      {
        type: 'p',
        text: 'On Friday, DoorDash looked like the star — $45 in one night. But spread across the whole week, Uber Eats quietly out-earned everything. One good night is not a trend, and only the combined view shows you that.',
      },
      {
        type: 'p',
        text: 'Now divide each total by the hours worked and the real ranking appears:',
      },
      {
        type: 'bars',
        items: [
          { label: 'Uber Eats — 9h', value: 23.3, display: '$23.3/h' },
          { label: 'Menulog — 5h', value: 19.0, display: '$19.0/h' },
          { label: 'DoorDash — 8h', value: 18.8, display: '$18.8/h' },
        ],
      },
      {
        type: 'p',
        text: 'Same week, completely different story: **$455** total at **$20.70/hour** overall — but Uber Eats paid almost 25% more per hour than DoorDash. Next week, this rider knows exactly which app to open first.',
      },
      { type: 'h2', text: 'Common mistakes that wreck your numbers' },
      {
        type: 'ul',
        items: [
          'Looking only at total earnings and ignoring the hours behind them.',
          'Forgetting fuel, tolls and parking — they come straight off your profit.',
          'Comparing one busy Friday against one dead Monday and calling it data.',
          'Writing off an app after a single bad shift instead of a few weeks.',
          'Running the wrong app at peak hours out of pure habit.',
        ],
      },
      {
        type: 'note',
        text: '**Pro tip:** never judge a platform on a single day. Track at least three to four weeks before deciding which app deserves more of your time — one good Friday is not a pattern.',
      },
      { type: 'h2', text: 'So which app is actually best for you?' },
      {
        type: 'p',
        text: 'It depends on your city, your hours and your day — there is no universal answer, and anyone who gives you one is guessing. The only reliable method is the one above: track a few weeks across every app you run, and let your own per-hour numbers settle the argument.',
      },
      { type: 'h2', text: 'Frequently asked questions' },
      {
        type: 'faq',
        items: [
          {
            q: 'Can I run Uber Eats and DoorDash at the same time?',
            a: 'Yes — multi-apping is allowed and most full-time riders do it to cut downtime. Just be ready to pause one when you accept on the other so you do not get double-booked.',
          },
          {
            q: 'Should I pause one app while I am mid-delivery on another?',
            a: 'Usually yes. Taking a second order across town mid-run wrecks your delivery time and your rating. Pause, finish, then go back online.',
          },
          {
            q: 'Which delivery app pays the most?',
            a: 'There is no single winner — it changes by city, day and hour. In the example above Uber Eats won on $/hour, but yours might not. The only honest answer comes from tracking your own weeks.',
          },
          {
            q: 'Should I count tips in my hourly rate?',
            a: 'Count them, but track them separately too. Tips tell you whether a promotion or a particular suburb is actually worth chasing.',
          },
          {
            q: 'How many weeks should I track before deciding?',
            a: 'Three to four. One week is noise — a single rainy Saturday or quiet holiday can flip the ranking. A month of data shows the real pattern.',
          },
        ],
      },
      {
        type: 'cta',
        text: 'You already have the data — it is just trapped in three apps. Add a platform to each session and Orary groups your whole week so you can finally see which app deserves your time.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Figures are illustrative examples — your real rates depend on your city and shifts.',
      },
    ],
    related: ['is-delivery-driving-worth-it', 'best-apps-casual-workers-2026', 'mileage-deduction-delivery-riders', 'how-to-track-work-shifts'],
    translations: {
      es: {
        title: 'Cómo registrar tus ganancias de delivery entre Uber Eats, DoorDash y Menulog',
        description:
          'Manejar varias apps de delivery reparte tus ganancias en tres paneles y ninguno muestra tu total real. Acá tenés exactamente qué registrar, una semana multi-app real desglosada día por día, y los números que revelan qué app realmente vale tu tiempo.',
        content: [
          { type: 'p', text: 'Terminás un día de diez horas arriba de la moto, las piernas destruidas, y *sentís* que la rompiste. Uber Eats dice que ganaste **$182**. DoorDash dice **$116**. Menulog dice **$54**. Tres números, tres apps — y ninguno responde la única pregunta que importa: ¿cuánto ganaste realmente hoy, y qué app valió la pena abrir?' },
          { type: 'p', text: 'Ese punto ciego es normal. Cada plataforma te muestra su parte y esconde el resto, así que mientras más apps manejás, menos sabés de tu propia semana. Acá está cómo arreglarlo: qué registrar, cómo leerlo, y una semana real desglosada para que veas exactamente lo que los paneles te ocultan.' },
          { type: 'h2', text: 'Por qué ninguna app sola muestra tu total real' },
          { type: 'p', text: 'Cada app está diseñada para retenerte adentro, no para darte la foto completa. Uber Eats nunca te va a decir que DoorDash te pagó más por hora el martes pasado. La única forma de ver tu total real es juntar todas las plataformas en un solo lugar — y eso es justo lo único que ninguna va a hacer por vos.' },
          { type: 'table', headers: ['', 'Muestra tus ganancias', 'Muestra todas las apps'], rows: [
            ['Uber Eats', '✓', '✗'],
            ['DoorDash', '✓', '✗'],
            ['Menulog', '✓', '✗'],
            ['**Tu propio registro**', '**✓**', '**✓**'],
          ] },
          { type: 'h2', text: 'Qué registrar realmente por sesión' },
          { type: 'p', text: 'Solo podés mejorar lo que medís, y "me parece que Uber es mejor" no es una medición. Por cada sesión, en cada app, anotá esto:' },
          { type: 'table', headers: ['Registrá esto', 'Porque te dice'], rows: [
            ['Ganancias (base + propinas)', 'Tu ingreso real — no el número grande que muestra la app'],
            ['Horas online', 'La base de tu tarifa por hora real'],
            ['Pedidos', 'Tu pago promedio por pedido'],
            ['Distancia (km)', 'Lo que realmente estás gastando en combustible'],
            ['Combustible, peajes y estacionamiento', 'Los costos que convierten "ganancias" en ganancia real'],
            ['Plataforma', 'El único campo que te deja comparar apps lado a lado'],
          ] },
          { type: 'h2', text: 'Los números que vale la pena calcular' },
          { type: 'p', text: 'Las ganancias en bruto mienten. Un día de $250 puede ser peor que uno de $180 una vez que contás las horas y el combustible. Estas son las cifras que de verdad te dicen qué está pasando:' },
          { type: 'ul', items: [
            '**$/hora** — el número más honesto que tenés.',
            '**$/pedido** — ¿muchos pedidos, poco dinero? Te tienen ocupado, no bien pago.',
            '**$/km** — los recorridos cortos y densos le ganan a los largos casi siempre.',
            '**Mejor día y mejor pico** — cuándo tu esfuerzo realmente se paga.',
          ] },
          { type: 'note', text: 'Tu tarifa por hora real es **(ganancias − combustible − peajes − estacionamiento) ÷ horas online**. Calculala una vez a mano y duele. Orary lo hace por vos después de cada sesión.' },
          { type: 'h2', text: 'Una semana real con varias apps, día por día' },
          { type: 'p', text: 'Acá es donde los paneles se caen a pedazos. Abajo hay un rider manejando las tres apps durante cinco días. Cada app muestra solo su columna — pero alinealas y la semana por fin tiene sentido.' },
          { type: 'table', headers: ['Día', 'Uber Eats', 'DoorDash', 'Menulog'], rows: [
            ['Lun', '$35', '$28', '$15'],
            ['Mar', '$40', '$22', '$20'],
            ['Jue', '$30', '$25', '$10'],
            ['Vie', '$60', '$45', '$30'],
            ['Sáb', '$45', '$30', '$20'],
            ['**Total**', '**$210**', '**$150**', '**$95**'],
          ] },
          { type: 'p', text: 'El viernes, DoorDash parecía la estrella — $45 en una noche. Pero repartido en toda la semana, Uber Eats ganó callado por encima de todo. Una buena noche no es una tendencia, y solo la vista combinada te lo muestra.' },
          { type: 'p', text: 'Ahora dividí cada total por las horas trabajadas y aparece el ranking real:' },
          { type: 'bars', items: [
            { label: 'Uber Eats — 9h', value: 23.3, display: '$23.3/h' },
            { label: 'Menulog — 5h', value: 19.0, display: '$19.0/h' },
            { label: 'DoorDash — 8h', value: 18.8, display: '$18.8/h' },
          ] },
          { type: 'p', text: 'Misma semana, historia totalmente distinta: **$455** en total a **$20.70/hora** en general — pero Uber Eats pagó casi 25% más por hora que DoorDash. La semana que viene, este rider sabe exactamente qué app abrir primero.' },
          { type: 'h2', text: 'Errores comunes que arruinan tus números' },
          { type: 'ul', items: [
            'Mirar solo las ganancias totales e ignorar las horas detrás.',
            'Olvidar combustible, peajes y estacionamiento — salen directo de tu ganancia.',
            'Comparar un viernes movido contra un lunes muerto y llamarlo dato.',
            'Descartar una app después de un solo turno malo en vez de unas semanas.',
            'Manejar la app equivocada en hora pico por pura costumbre.',
          ] },
          { type: 'note', text: '**Pro tip:** nunca juzgues una plataforma por un solo día. Registrá al menos tres o cuatro semanas antes de decidir qué app merece más de tu tiempo — un buen viernes no es un patrón.' },
          { type: 'h2', text: 'Entonces, ¿qué app es realmente la mejor para vos?' },
          { type: 'p', text: 'Depende de tu ciudad, tus horas y tu día — no hay respuesta universal, y quien te dé una está adivinando. El único método confiable es el de arriba: registrá unas semanas entre todas las apps que manejás, y dejá que tus propios números por hora terminen la discusión.' },
          { type: 'h2', text: 'Preguntas frecuentes' },
          { type: 'faq', items: [
            { q: '¿Puedo manejar Uber Eats y DoorDash al mismo tiempo?', a: 'Sí — usar varias apps está permitido y la mayoría de los riders full-time lo hace para reducir los tiempos muertos. Solo tené listo pausar una cuando aceptás en la otra para no quedar sobre-agendado.' },
            { q: '¿Debería pausar una app mientras estoy en medio de una entrega de otra?', a: 'Casi siempre sí. Tomar un segundo pedido del otro lado de la ciudad en medio de un recorrido te arruina el tiempo de entrega y tu calificación. Pausá, terminá, y volvé a conectarte.' },
            { q: '¿Qué app de delivery paga más?', a: 'No hay un único ganador — cambia según la ciudad, el día y la hora. En el ejemplo de arriba Uber Eats ganó en $/hora, pero la tuya puede que no. La única respuesta honesta sale de registrar tus propias semanas.' },
            { q: '¿Debería contar las propinas en mi tarifa por hora?', a: 'Contalas, pero registralas aparte también. Las propinas te dicen si una promoción o un barrio puntual realmente vale la pena perseguir.' },
            { q: '¿Cuántas semanas debería registrar antes de decidir?', a: 'Tres o cuatro. Una semana es ruido — un solo sábado lluvioso o un feriado tranquilo puede dar vuelta el ranking. Un mes de datos muestra el patrón real.' },
          ] },
          { type: 'cta', text: 'Ya tenés los datos — solo están atrapados en tres apps. Agregá una plataforma a cada sesión y Orary agrupa toda tu semana para que por fin veas qué app merece tu tiempo.', label: 'Probá Orary gratis', to: '/register' },
          { type: 'note', text: 'Las cifras son ejemplos ilustrativos — tus tarifas reales dependen de tu ciudad y tus turnos.' },
        ],
      },
      fr: {
        title: 'Comment suivre tes revenus de livraison entre Uber Eats, DoorDash et Menulog',
        description:
          "Faire tourner plusieurs apps de livraison éparpille ton argent sur trois tableaux de bord, et aucun ne montre ton vrai total. Voici exactement quoi suivre, une vraie semaine multi-apps décortiquée jour par jour, et les chiffres qui révèlent quelle app vaut vraiment ton temps.",
        content: [
          { type: 'p', text: "Tu termines une journée de dix heures sur le vélo, les jambes en compote, et tu *sens* que tu as tout déchiré. Uber Eats dit que tu as gagné **$182**. DoorDash dit **$116**. Menulog dit **$54**. Trois chiffres, trois apps — et aucun ne répond à la seule question qui compte : combien as-tu vraiment gagné aujourd'hui, et quelle app valait même la peine d'être ouverte ?" },
          { type: 'p', text: "Cet angle mort est normal. Chaque plateforme te montre sa part et cache le reste, donc plus tu fais tourner d'apps, moins tu connais ta propre semaine. Voici comment régler ça : quoi suivre, comment le lire, et une vraie semaine décortiquée pour que tu voies exactement ce que les tableaux de bord te cachent." },
          { type: 'h2', text: 'Pourquoi aucune app seule ne montre ton vrai total' },
          { type: 'p', text: "Chaque app est conçue pour te garder dedans, pas pour te donner la vue d'ensemble. Uber Eats ne te dira jamais que DoorDash t'a payé davantage par heure mardi dernier. La seule façon de voir ton vrai total est de rassembler toutes les plateformes au même endroit — et c'est précisément la seule chose qu'aucune ne fera pour toi." },
          { type: 'table', headers: ['', 'Montre tes revenus', 'Montre toutes les apps'], rows: [
            ['Uber Eats', '✓', '✗'],
            ['DoorDash', '✓', '✗'],
            ['Menulog', '✓', '✗'],
            ['**Ton propre relevé**', '**✓**', '**✓**'],
          ] },
          { type: 'h2', text: 'Quoi suivre vraiment par session' },
          { type: 'p', text: "Tu ne peux améliorer que ce que tu mesures, et « je pense qu'Uber est mieux » n'est pas une mesure. Pour chaque session, sur chaque app, note ceci :" },
          { type: 'table', headers: ['Suis ceci', 'Parce que ça te dit'], rows: [
            ['Revenus (base + pourboires)', "Ton vrai revenu — pas le gros chiffre que l'app met en avant"],
            ['Heures en ligne', 'La base de ton vrai taux horaire'],
            ['Commandes', 'Ton paiement moyen par commande'],
            ['Distance (km)', 'Ce que tu dépenses vraiment en carburant'],
            ['Carburant, péages et stationnement', "Les coûts qui transforment les « revenus » en vrai profit"],
            ['Plateforme', 'Le seul champ qui te permet de comparer les apps côte à côte'],
          ] },
          { type: 'h2', text: "Les chiffres qui valent la peine d'être calculés" },
          { type: 'p', text: "Les revenus bruts mentent. Une journée à $250 peut être pire qu'une à $180 une fois que tu comptes les heures et le carburant. Voici les chiffres qui te disent vraiment ce qui se passe :" },
          { type: 'ul', items: [
            '**$/heure** — le chiffre le plus honnête que tu aies.',
            "**$/commande** — beaucoup de commandes, peu d'argent ? On te garde occupé, pas bien payé.",
            '**$/km** — les courses courtes et denses battent les longues presque à chaque fois.',
            '**Meilleur jour et meilleur pic** — quand ton effort est réellement récompensé.',
          ] },
          { type: 'note', text: "Ton vrai taux horaire, c'est **(revenus − carburant − péages − stationnement) ÷ heures en ligne**. Fais-le une fois à la main et ça pique. Orary le fait pour toi après chaque session." },
          { type: 'h2', text: 'Une vraie semaine multi-apps, jour par jour' },
          { type: 'p', text: "C'est là que les tableaux de bord s'effondrent. Ci-dessous, un livreur fait tourner les trois apps sur cinq jours. Chaque app ne montre que sa colonne — mais aligne-les et la semaine prend enfin du sens." },
          { type: 'table', headers: ['Jour', 'Uber Eats', 'DoorDash', 'Menulog'], rows: [
            ['Lun', '$35', '$28', '$15'],
            ['Mar', '$40', '$22', '$20'],
            ['Jeu', '$30', '$25', '$10'],
            ['Ven', '$60', '$45', '$30'],
            ['Sam', '$45', '$30', '$20'],
            ['**Total**', '**$210**', '**$150**', '**$95**'],
          ] },
          { type: 'p', text: "Le vendredi, DoorDash avait l'air d'être la star — $45 en une soirée. Mais réparti sur toute la semaine, Uber Eats a gagné tranquillement au-dessus de tout. Une bonne soirée n'est pas une tendance, et seule la vue combinée te le montre." },
          { type: 'p', text: 'Maintenant divise chaque total par les heures travaillées et le vrai classement apparaît :' },
          { type: 'bars', items: [
            { label: 'Uber Eats — 9h', value: 23.3, display: '$23.3/h' },
            { label: 'Menulog — 5h', value: 19.0, display: '$19.0/h' },
            { label: 'DoorDash — 8h', value: 18.8, display: '$18.8/h' },
          ] },
          { type: 'p', text: "Même semaine, histoire totalement différente : **$455** au total à **$20.70/heure** au global — mais Uber Eats a payé près de 25 % de plus par heure que DoorDash. La semaine prochaine, ce livreur sait exactement quelle app ouvrir en premier." },
          { type: 'h2', text: 'Erreurs courantes qui faussent tes chiffres' },
          { type: 'ul', items: [
            'Ne regarder que les revenus totaux en ignorant les heures derrière.',
            'Oublier carburant, péages et stationnement — ils sortent direct de ton profit.',
            'Comparer un vendredi chargé à un lundi mort et appeler ça des données.',
            "Rayer une app après un seul mauvais service au lieu de quelques semaines.",
            'Faire tourner la mauvaise app aux heures de pointe par pure habitude.',
          ] },
          { type: 'note', text: "**Astuce de pro :** ne juge jamais une plateforme sur une seule journée. Suis au moins trois à quatre semaines avant de décider quelle app mérite plus de ton temps — un bon vendredi n'est pas un schéma." },
          { type: 'h2', text: 'Alors quelle app est vraiment la meilleure pour toi ?' },
          { type: 'p', text: "Ça dépend de ta ville, de tes heures et de ton jour — il n'y a pas de réponse universelle, et quiconque t'en donne une devine. La seule méthode fiable est celle ci-dessus : suis quelques semaines sur toutes les apps que tu utilises, et laisse tes propres chiffres horaires trancher." },
          { type: 'h2', text: 'Questions fréquentes' },
          { type: 'faq', items: [
            { q: 'Puis-je faire tourner Uber Eats et DoorDash en même temps ?', a: "Oui — le multi-apps est autorisé et la plupart des livreurs à plein temps le font pour réduire les temps morts. Sois juste prêt à mettre l'une en pause quand tu acceptes sur l'autre pour ne pas être doublement réservé." },
            { q: 'Dois-je mettre une app en pause pendant une livraison sur une autre ?', a: "Presque toujours oui. Prendre une deuxième commande à l'autre bout de la ville en pleine course ruine ton temps de livraison et ta note. Mets en pause, termine, puis reconnecte-toi." },
            { q: 'Quelle app de livraison paie le plus ?', a: "Il n'y a pas de gagnant unique — ça change selon la ville, le jour et l'heure. Dans l'exemple ci-dessus Uber Eats a gagné en $/heure, mais la tienne peut-être pas. La seule réponse honnête vient du suivi de tes propres semaines." },
            { q: 'Dois-je compter les pourboires dans mon taux horaire ?', a: 'Compte-les, mais suis-les aussi séparément. Les pourboires te disent si une promo ou un quartier précis vaut vraiment la peine.' },
            { q: 'Combien de semaines dois-je suivre avant de décider ?', a: "Trois à quatre. Une semaine, c'est du bruit — un seul samedi pluvieux ou un jour férié calme peut renverser le classement. Un mois de données montre le vrai schéma." },
          ] },
          { type: 'cta', text: "Tu as déjà les données — elles sont juste piégées dans trois apps. Ajoute une plateforme à chaque session et Orary regroupe toute ta semaine pour que tu voies enfin quelle app mérite ton temps.", label: 'Essaie Orary gratuitement', to: '/register' },
          { type: 'note', text: 'Les chiffres sont des exemples illustratifs — tes vrais taux dépendent de ta ville et de tes services.' },
        ],
      },
    },
  },

  {
    slug: 'how-to-track-work-shifts',
    title: 'How to Track Your Work Shifts (and Why Spreadsheets Fail)',
    description:
      'Tracking your own shifts is the simplest way to catch underpayment and know your real earnings. Here is what to record, why spreadsheets break, and a real example of an error they hide.',
    date: '2026-06-15',
    updated: '2026-12-28',
    readingTime: 6,
    topic: 'shifts',
    countries: [],
    content: [
      {
        type: 'p',
        text: "If you don't track your own shifts, you're trusting that every employer always gets it right — and underpayment is more common than most workers think. Keeping your own record is the simplest insurance you can have, and it takes seconds per shift.",
      },
      { type: 'h2', text: 'What to record for every shift' },
      {
        type: 'ul',
        items: [
          'Date and the job/employer.',
          'Start and finish time (and any unpaid break).',
          'Your rate, including night/weekend penalty rates.',
          'Total hours and expected pay.',
        ],
      },
      { type: 'h2', text: 'Why spreadsheets break down' },
      {
        type: 'ul',
        items: [
          'One wrong formula silently miscalculates every row after it.',
          "They don't handle penalty rates or shifts crossing midnight well.",
          'Editing on your phone between shifts is painful.',
          'No reminders, no automatic weekly/monthly totals.',
        ],
      },
      { type: 'h2', text: 'Example — the error a spreadsheet hides' },
      {
        type: 'p',
        text: 'Maya logs a Sunday shift but forgets to apply the 1.5× rate in her sheet, recording it at the base $28 instead of $42. Her spreadsheet "balances" and looks correct — so when the employer also underpays that shift, nothing flags it. She’s out **$84** and never notices. A system that knows your Sunday rate would have caught it instantly.',
      },
      { type: 'h2', text: 'What a good record looks like' },
      {
        type: 'table',
        headers: ['Day', 'Time', 'Unpaid break', 'Hours', 'Rate', 'Expected pay'],
        rows: [
          ['Friday', '09:00–17:30', '30 min', '8', '$28', '$224'],
          ['Saturday', '10:00–16:30', '30 min', '6', '$35', '$210'],
          ['Sunday', '09:00–15:00', 'None', '6', '$42', '$252'],
          ['Total', '', '', '20', '', '$686'],
        ],
      },
      { type: 'p', text: 'With the week written down like this, checking takes a minute: the payslip should say **20 hours and $686 gross**. If it says $602, you know straight away that Sunday was paid at the base rate ($84 less).' },
      { type: 'h2', text: 'When your record and the payslip don’t match' },
      {
        type: 'steps',
        items: [
          { title: 'Find the shift', text: 'Compare hours first, then rates. A difference in hours is usually a break or a finish time; a difference in rate is usually a weekend, a night or a public holiday.' },
          { title: 'Ask in writing', text: 'Send a short message with the date, your hours, your rate and the amount missing. Most differences are mistakes and get fixed in the next pay.' },
          { title: 'Know what they must keep', text: 'In Australia your employer has to give you a payslip within one working day of paying you, keep time and wage records for seven years, and show you yours if you ask.' },
          { title: 'Get help', text: 'If it isn’t fixed, the Fair Work Ombudsman helps for free, whatever your visa. The clearer your record, the easier the conversation.' },
        ],
      },
      { type: 'h2', text: 'Three habits that keep it going' },
      {
        type: 'ul',
        items: [
          '**Write it down when you finish**, not on Sunday night. After three days nobody remembers whether it was 16:30 or 17:00.',
          '**Note the break even when you didn’t get one.** An unpaid half hour deducted every day adds up to 2.5 hours a week.',
          '**Check every payslip**, not only the odd-looking ones. Small differences are the ones that go unnoticed for months.',
        ],
      },
      { type: 'h2', text: 'A better system' },
      {
        type: 'p',
        text: 'The fix is a tool that knows your rates, applies penalties automatically, totals your weeks and months, and lives on your phone. Log the shift once and the maths — and the cross-check against your payslip — happens for you.',
      },
      {
        type: 'cta',
        text: 'Track every shift in seconds and catch pay mistakes automatically.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Check your correct pay rates and entitlements at fairwork.gov.au.',
      },
    ],
    related: ['best-apps-casual-workers-2026', 'how-to-calculate-your-pay', 'track-delivery-earnings-multiple-apps', 'orary-vs-spreadsheet-shift-tracking'],
    translations: {
      es: {
        title: 'Cómo registrar tus turnos de trabajo (y por qué las planillas fallan)',
        description:
          'Registrar tus propios turnos es la forma más simple de detectar pagos de menos y conocer tus ganancias reales. Acá está qué anotar, por qué las planillas fallan y un ejemplo real de un error que esconden.',
        content: [
          { type: 'p', text: 'Si no registrás tus propios turnos, estás confiando en que cada empleador siempre lo hace bien — y el pago de menos es más común de lo que la mayoría cree. Llevar tu propio registro es el seguro más simple que podés tener, y lleva segundos por turno.' },
          { type: 'h2', text: 'Qué anotar en cada turno' },
          { type: 'ul', items: [
            'Fecha y el trabajo/empleador.',
            'Hora de inicio y fin (y cualquier pausa no paga).',
            'Tu tarifa, incluyendo recargos de noche/fin de semana.',
            'Horas totales y pago esperado.',
          ] },
          { type: 'h2', text: 'Por qué las planillas se desarman' },
          { type: 'ul', items: [
            'Una fórmula mal puesta calcula mal, en silencio, cada fila que sigue.',
            'No manejan bien los recargos ni los turnos que cruzan la medianoche.',
            'Editar en el celular entre turnos es un dolor.',
            'Sin recordatorios, sin totales semanales/mensuales automáticos.',
          ] },
          { type: 'h2', text: 'Ejemplo — el error que esconde una planilla' },
          { type: 'p', text: 'Maya registra un turno de domingo pero se olvida de aplicar la tarifa 1.5× en su planilla, anotándolo al base de $28 en vez de $42. Su planilla "cuadra" y parece correcta — así que cuando el empleador también le paga de menos ese turno, nada lo marca. Pierde **$84** y nunca se entera. Un sistema que conoce tu tarifa de domingo lo habría detectado al instante.' },
          { type: 'h2', text: 'Cómo se ve un buen registro' },
          { type: 'table', headers: ['Día', 'Horario', 'Pausa no paga', 'Horas', 'Tarifa', 'Pago esperado'], rows: [
            ['Viernes', '09:00–17:30', '30 min', '8', '$28', '$224'],
            ['Sábado', '10:00–16:30', '30 min', '6', '$35', '$210'],
            ['Domingo', '09:00–15:00', 'Ninguna', '6', '$42', '$252'],
            ['Total', '', '', '20', '', '$686'],
          ] },
          { type: 'p', text: 'Con la semana anotada así, revisarla lleva un minuto: el payslip tiene que decir **20 horas y $686 brutos**. Si dice $602, enseguida sabés que el domingo se pagó a la tarifa base ($84 menos).' },
          { type: 'h2', text: 'Cuando tu registro y el payslip no coinciden' },
          { type: 'steps', items: [
            { title: 'Encontrá el turno', text: 'Compará primero las horas y después las tarifas. Una diferencia de horas suele ser una pausa o la hora de salida; una de tarifa, un fin de semana, una noche o un feriado.' },
            { title: 'Preguntá por escrito', text: 'Mandá un mensaje corto con la fecha, tus horas, tu tarifa y el monto que falta. La mayoría son errores y se corrigen en el próximo pago.' },
            { title: 'Conocé lo que tienen que guardar', text: 'En Australia tu empleador tiene que darte el payslip dentro de un día hábil después de pagarte, guardar los registros de horas y sueldo durante siete años y mostrarte los tuyos si los pedís.' },
            { title: 'Pedí ayuda', text: 'Si no lo corrigen, el Fair Work Ombudsman ayuda gratis, tengas la visa que tengas. Cuanto más claro sea tu registro, más fácil es la conversación.' },
          ] },
          { type: 'h2', text: 'Tres hábitos para sostenerlo' },
          { type: 'ul', items: [
            '**Anotalo cuando terminás**, no el domingo a la noche. A los tres días nadie se acuerda si fue 16:30 o 17:00.',
            '**Anotá la pausa aunque no la hayas tenido.** Media hora descontada por día son 2,5 horas por semana.',
            '**Revisá todos los payslips**, no solo los que parecen raros. Las diferencias chicas son las que pasan meses sin que nadie las vea.',
          ] },
          { type: 'h2', text: 'Un sistema mejor' },
          { type: 'p', text: 'La solución es una herramienta que conoce tus tarifas, aplica los recargos automáticamente, suma tus semanas y meses, y vive en tu celular. Registrás el turno una vez y las cuentas — y el cruce contra tu payslip — pasan solas.' },
          { type: 'cta', text: 'Registrá cada turno en segundos y detectá errores de pago automáticamente.', label: 'Probá Orary gratis', to: '/register' },
          { type: 'note', text: 'Consultá tus tarifas y derechos correctos en fairwork.gov.au.' },
        ],
      },
      fr: {
        title: 'Comment suivre tes services de travail (et pourquoi les tableurs échouent)',
        description:
          'Suivre tes propres services est le moyen le plus simple de repérer les sous-paiements et de connaître tes vrais revenus. Voici quoi noter, pourquoi les tableurs craquent et un exemple réel d’une erreur qu’ils cachent.',
        content: [
          { type: 'p', text: "Si tu ne suis pas tes propres services, tu fais confiance au fait que chaque employeur fait toujours les choses bien — et le sous-paiement est plus courant que la plupart des travailleurs ne le pensent. Tenir ton propre relevé est l'assurance la plus simple qui soit, et ça prend quelques secondes par service." },
          { type: 'h2', text: 'Quoi noter pour chaque service' },
          { type: 'ul', items: [
            'La date et le poste/employeur.',
            'L’heure de début et de fin (et toute pause non payée).',
            'Ton taux, y compris les majorations de nuit/week-end.',
            'Les heures totales et la paie attendue.',
          ] },
          { type: 'h2', text: 'Pourquoi les tableurs craquent' },
          { type: 'ul', items: [
            'Une seule formule fausse calcule mal, en silence, chaque ligne suivante.',
            'Ils gèrent mal les majorations et les services qui passent minuit.',
            'Modifier sur ton téléphone entre deux services est pénible.',
            'Pas de rappels, pas de totaux hebdomadaires/mensuels automatiques.',
          ] },
          { type: 'h2', text: 'Exemple — l’erreur qu’un tableur cache' },
          { type: 'p', text: 'Maya note un service du dimanche mais oublie d’appliquer le taux 1,5× dans sa feuille, l’enregistrant au taux de base de $28 au lieu de $42. Son tableur « tombe juste » et a l’air correct — alors quand l’employeur sous-paie aussi ce service, rien ne le signale. Elle perd **$84** sans jamais s’en rendre compte. Un système qui connaît ton taux du dimanche l’aurait détecté instantanément.' },
          { type: 'h2', text: 'À quoi ressemble un bon relevé' },
          { type: 'table', headers: ['Jour', 'Horaire', 'Pause non payée', 'Heures', 'Taux', 'Paie attendue'], rows: [
            ['Vendredi', '09:00–17:30', '30 min', '8', '$28', '$224'],
            ['Samedi', '10:00–16:30', '30 min', '6', '$35', '$210'],
            ['Dimanche', '09:00–15:00', 'Aucune', '6', '$42', '$252'],
            ['Total', '', '', '20', '', '$686'],
          ] },
          { type: 'p', text: 'Avec la semaine notée ainsi, la vérifier prend une minute : la fiche de paie doit indiquer **20 heures et $686 brut**. Si elle indique $602, tu sais tout de suite que le dimanche a été payé au taux de base ($84 de moins).' },
          { type: 'h2', text: 'Quand ton relevé et la fiche de paie ne concordent pas' },
          { type: 'steps', items: [
            { title: 'Trouve le service', text: 'Compare d’abord les heures, puis les taux. Un écart d’heures vient souvent d’une pause ou de l’heure de fin ; un écart de taux, d’un week-end, d’une nuit ou d’un jour férié.' },
            { title: 'Demande par écrit', text: 'Envoie un court message avec la date, tes heures, ton taux et le montant manquant. La plupart des écarts sont des erreurs, corrigées à la paie suivante.' },
            { title: 'Sache ce qu’ils doivent conserver', text: 'En Australie, ton employeur doit te remettre la fiche de paie dans le jour ouvrable qui suit le paiement, conserver les relevés d’heures et de salaire pendant sept ans et te montrer les tiens si tu les demandes.' },
            { title: 'Fais-toi aider', text: 'Si rien n’est corrigé, le Fair Work Ombudsman aide gratuitement, quel que soit ton visa. Plus ton relevé est clair, plus la discussion est simple.' },
          ] },
          { type: 'h2', text: 'Trois habitudes pour tenir dans la durée' },
          { type: 'ul', items: [
            '**Note-le en finissant**, pas le dimanche soir. Au bout de trois jours, personne ne sait plus si c’était 16:30 ou 17:00.',
            '**Note la pause même si tu ne l’as pas eue.** Une demi-heure déduite chaque jour, ce sont 2,5 heures par semaine.',
            '**Vérifie toutes les fiches de paie**, pas seulement celles qui semblent bizarres. Les petits écarts passent inaperçus pendant des mois.',
          ] },
          { type: 'h2', text: 'Un meilleur système' },
          { type: 'p', text: 'La solution, c’est un outil qui connaît tes taux, applique les majorations automatiquement, additionne tes semaines et tes mois, et vit sur ton téléphone. Enregistre le service une fois et les calculs — ainsi que le recoupement avec ta fiche de paie — se font pour toi.' },
          { type: 'cta', text: 'Suis chaque service en quelques secondes et repère les erreurs de paie automatiquement.', label: 'Essaie Orary gratuitement', to: '/register' },
          { type: 'note', text: 'Vérifie tes taux et droits corrects sur fairwork.gov.au.' },
        ],
      },
    },
  },

  {
    slug: 'working-holiday-visa-new-zealand-guide',
    title: 'Working Holiday Visa in New Zealand: countries, quotas and the 3-month extension',
    description:
      "New Zealand's Working Holiday Visa works differently from Australia's 88/120-day rule — and your exact rules depend on your passport. Check your country's age limit, length and annual cap, then see who can extend and what it costs.",
    date: '2026-06-15',
    updated: '2026-12-14',
    readingTime: 10,
    topic: 'visa',
    countries: ['NZ'],
    content: [
      {
        type: 'p',
        text: "If you've heard about Australia's 88 (now 120) days, forget it for New Zealand — the rules here are different. There's no second-year work requirement in the same way. Instead, you get up to **12 months** (longer for a few nationalities), and a one-time **3-month extension** if you do the right seasonal work.",
      },
      {
        type: 'p',
        text: "But here's the catch nobody tells you up front: the rules are not the same for everyone. New Zealand has agreements with **45 countries**, and your age limit, how long you can stay, and whether there's an annual cap all depend on your passport. Start by checking yours.",
      },
      { type: 'h2', text: 'Check your country' },
      {
        type: 'p',
        text: 'Pick your nationality below to see your exact age limit, maximum stay, and whether your scheme has a yearly quota that can sell out.',
      },
      { type: 'embed', component: 'nzWorkingHolidayFinder' },
      { type: 'h2', text: 'How long you can stay' },
      {
        type: 'p',
        text: 'Most Working Holidaymakers get a **12-month** visa. Two nationalities get longer: **Canada** can stay up to **23 months**, and the **United Kingdom** up to **36 months** since the 2023 scheme upgrade. If your total stay reaches 24 months or more, you will need to provide police certificates.',
      },
      { type: 'h2', text: 'Capped vs uncapped: why timing is everything' },
      {
        type: 'p',
        text: "Many schemes are **capped** — once the annual quota is filled, applications close until next year. Some caps are roomy (UK 15,000, South Korea 3,000, Spain 2,000), but others are tiny: Portugal, Luxembourg and Malta have just **50 places each**, and they can vanish within hours of opening. A handful of countries — including **Germany, France, Ireland, Italy, the Netherlands, Japan, Canada and the USA** — are **uncapped**, so you can apply any time you meet the rules. The finder above tells you which group you are in.",
      },
      { type: 'h2', text: 'The 3-month extension' },
      {
        type: 'p',
        text: 'If you work in the **horticulture or viticulture** industry for at least **3 months**, you can apply to stay another **3 months** (a "Working Holiday Extension"). The work does not need to be continuous or with the same employer — but you only get this extension **once**.',
      },
      { type: 'h2', text: 'What work qualifies for the extension (and what does not)' },
      {
        type: 'p',
        text: "Qualifying work is **planting, maintaining, harvesting or packing** crops in horticulture or viticulture. Work outside those tasks — like plant nurseries, or food processing and manufacturing — does **not** count. So picking and packing grapes counts; working on a winery's bottling line may not. Keep your payslips: you will need evidence to apply.",
      },
      { type: 'h2', text: 'What it costs and what you need' },
      {
        type: 'ul',
        items: [
          'Proof of funds — around **NZD $4,200** to support yourself on arrival.',
          'A return ticket, or enough money to buy one.',
          'Medical and **travel insurance** covering your whole stay.',
          'A passport valid for at least 3 months beyond your planned departure.',
          'The visa fee and the International Visitor Levy (IVL) — amounts vary by nationality.',
        ],
      },
      { type: 'h2', text: 'Australia vs New Zealand at a glance' },
      {
        type: 'table',
        headers: ['', 'Australia', 'New Zealand'],
        rows: [
          ['Standard length', '12 months', '12 months'],
          ['Extension trigger', '88 days of specified regional work (120 from 1 March 2027)', '3 months horticulture / viticulture'],
          ['Counts as', 'Full-time weeks count 7 days; otherwise days worked', 'Calendar months of work'],
          ['Repeatable', '2nd & 3rd year', 'One extension only'],
          ['Annual caps', 'Mostly uncapped', 'Many countries capped'],
        ],
      },
      { type: 'h2', text: 'Frequently asked questions' },
      {
        type: 'faq',
        items: [
          {
            q: 'Do I need a job lined up before I apply?',
            a: 'No. The Working Holiday Visa lets you arrive and look for work once you are there. You only need to show you can support yourself while you settle in.',
          },
          {
            q: 'How much money do I need to show?',
            a: 'Around NZD $4,200 in available funds, plus a return ticket or enough to buy one. Confirm the current figure for your nationality on immigration.govt.nz before you apply.',
          },
          {
            q: 'Can I study on a Working Holiday Visa?',
            a: 'Yes, but only one course of up to three months in total. Australian citizens are the exception and can study with no limit.',
          },
          {
            q: 'Can I do a second Working Holiday in New Zealand?',
            a: 'Generally the Working Holiday Visa is once per lifetime per country. The 3-month extension for horticulture or viticulture work is the main way to stay longer.',
          },
          {
            q: 'Can I bring my partner or children?',
            a: 'No — the Working Holiday Visa does not allow dependants. A partner would need to apply for their own visa.',
          },
        ],
      },
      {
        type: 'cta',
        text: 'Track your shifts and earnings in New Zealand, and log your horticulture days so your 3-month extension evidence is ready — free, no credit card.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'sources',
        title: 'Sources',
        items: [
          { label: 'Immigration New Zealand — Who can apply for a working holiday visa', url: 'https://www.immigration.govt.nz/work/working-holiday-visas/who-can-apply-for-a-working-holiday-visa/' },
          { label: 'Immigration New Zealand — Working holiday visas', url: 'https://www.immigration.govt.nz/work/working-holiday-visas/' },
          { label: 'New Zealand Working Holiday Visa 2026 opening dates and quotas', url: 'https://www.newzealandshores.com/news/news-new-zealand-working-holiday-visa-2026-opening-dates-quotas/' },
        ],
      },
      {
        type: 'note',
        text: 'General guidance only. Quotas, ages and costs change every year — confirm the current rules for your nationality at immigration.govt.nz before applying.',
      },
    ],
    related: ['track-88-days-working-holiday-visa', 'new-zealand-ird-tax-backpackers', 'canada-iec-working-holiday-guide'],
    translations: {
      es: {
        title: 'Working Holiday Visa en Nueva Zelanda: países, cupos y la extensión de 3 meses',
        description:
          'La Working Holiday Visa de Nueva Zelanda funciona distinto a la regla de los 88/120 días de Australia — y tus reglas exactas dependen de tu pasaporte. Mirá el límite de edad, la duración y el cupo anual de tu país, y quién puede extender y cuánto cuesta.',
        content: [
          { type: 'p', text: 'Si escuchaste hablar de los 88 (ahora 120) días de Australia, olvidate de eso para Nueva Zelanda — acá las reglas son distintas. No hay un requisito de trabajo para el segundo año de la misma forma. En cambio, tenés hasta **12 meses** (más para algunas nacionalidades), y una **extensión única de 3 meses** si hacés el trabajo estacional correcto.' },
          { type: 'p', text: 'Pero acá está la trampa que nadie te aclara: las reglas no son iguales para todos. Nueva Zelanda tiene acuerdos con **45 países**, y tu límite de edad, cuánto podés quedarte y si hay un cupo anual dependen de tu pasaporte. Empezá chequeando el tuyo.' },
          { type: 'h2', text: 'Chequeá tu país' },
          { type: 'p', text: 'Elegí tu nacionalidad abajo para ver tu límite de edad exacto, tu estadía máxima, y si tu esquema tiene un cupo anual que se puede agotar.' },
          { type: 'embed', component: 'nzWorkingHolidayFinder' },
          { type: 'h2', text: 'Cuánto tiempo podés quedarte' },
          { type: 'p', text: 'La mayoría obtiene una visa de **12 meses**. Dos nacionalidades obtienen más: **Canadá** puede quedarse hasta **23 meses**, y el **Reino Unido** hasta **36 meses** desde la actualización del esquema en 2023. Si tu estadía total llega a 24 meses o más, vas a tener que presentar certificados de antecedentes policiales.' },
          { type: 'h2', text: 'Con cupo vs sin cupo: por qué el timing lo es todo' },
          { type: 'p', text: 'Muchos esquemas tienen **cupo** — una vez que se llena la cuota anual, las solicitudes cierran hasta el año siguiente. Algunos cupos son amplios (Reino Unido 15.000, Corea del Sur 3.000, España 2.000), pero otros son chiquitos: Portugal, Luxemburgo y Malta tienen apenas **50 lugares cada uno**, y pueden esfumarse a las horas de abrir. Un puñado de países — entre ellos **Alemania, Francia, Irlanda, Italia, Países Bajos, Japón, Canadá y EE.UU.** — son **sin cupo**, así que podés aplicar cuando quieras mientras cumplas las reglas. El buscador de arriba te dice en qué grupo estás.' },
          { type: 'h2', text: 'La extensión de 3 meses' },
          { type: 'p', text: 'Si trabajás en la industria de **horticultura o viticultura** durante al menos **3 meses**, podés aplicar para quedarte otros **3 meses** (una "Working Holiday Extension"). El trabajo no necesita ser continuo ni con el mismo empleador — pero esta extensión la tenés **una sola vez**.' },
          { type: 'h2', text: 'Qué trabajo califica para la extensión (y qué no)' },
          { type: 'p', text: 'El trabajo que califica es **plantar, mantener, cosechar o empacar** cultivos en horticultura o viticultura. El trabajo fuera de esas tareas — como viveros, o procesamiento y manufactura de alimentos — **no** cuenta. Así que cosechar y empacar uvas cuenta; trabajar en la línea de embotellado de una bodega puede que no. Guardá tus payslips: vas a necesitar evidencia para aplicar.' },
          { type: 'h2', text: 'Cuánto cuesta y qué necesitás' },
          { type: 'ul', items: [
            'Prueba de fondos — alrededor de **NZD $4.200** para mantenerte al llegar.',
            'Un pasaje de vuelta, o dinero suficiente para comprar uno.',
            '**Seguro médico y de viaje** que cubra toda tu estadía.',
            'Un pasaporte válido por al menos 3 meses después de tu salida prevista.',
            'La tasa de la visa y el International Visitor Levy (IVL) — los montos varían según la nacionalidad.',
          ] },
          { type: 'h2', text: 'Australia vs Nueva Zelanda de un vistazo' },
          { type: 'table', headers: ['', 'Australia', 'Nueva Zelanda'], rows: [
            ['Duración estándar', '12 meses', '12 meses'],
            ['Qué activa la extensión', '88 días de trabajo regional especificado (120 desde el 1/3/2027)', '3 meses de horticultura / viticultura'],
            ['Se cuenta como', 'Semana completa = 7 días; si no, días trabajados', 'Meses calendario de trabajo'],
            ['Repetible', '2º y 3º año', 'Una sola extensión'],
            ['Cupos anuales', 'Mayormente sin cupo', 'Muchos países con cupo'],
          ] },
          { type: 'h2', text: 'Preguntas frecuentes' },
          { type: 'faq', items: [
            { q: '¿Necesito un trabajo conseguido antes de aplicar?', a: 'No. La Working Holiday Visa te deja llegar y buscar trabajo una vez que estás ahí. Solo necesitás demostrar que podés mantenerte mientras te acomodás.' },
            { q: '¿Cuánto dinero tengo que mostrar?', a: 'Alrededor de NZD $4.200 en fondos disponibles, más un pasaje de vuelta o lo suficiente para comprarlo. Confirmá la cifra vigente para tu nacionalidad en immigration.govt.nz antes de aplicar.' },
            { q: '¿Puedo estudiar con una Working Holiday Visa?', a: 'Sí, pero solo un curso de hasta tres meses en total. Los ciudadanos australianos son la excepción y pueden estudiar sin límite.' },
            { q: '¿Puedo hacer una segunda Working Holiday en Nueva Zelanda?', a: 'En general la Working Holiday Visa es una vez en la vida por país. La extensión de 3 meses por trabajo en horticultura o viticultura es la principal forma de quedarte más tiempo.' },
            { q: '¿Puedo llevar a mi pareja o a mis hijos?', a: 'No — la Working Holiday Visa no permite dependientes. Una pareja tendría que aplicar a su propia visa.' },
          ] },
          { type: 'cta', text: 'Registrá tus turnos y ganancias en Nueva Zelanda, y anotá tus días de horticultura para tener lista la evidencia de tu extensión de 3 meses — gratis, sin tarjeta.', label: 'Empezá gratis', to: '/register' },
          { type: 'sources', title: 'Fuentes', items: [
            { label: 'Immigration New Zealand — Quién puede aplicar a una working holiday visa', url: 'https://www.immigration.govt.nz/work/working-holiday-visas/who-can-apply-for-a-working-holiday-visa/' },
            { label: 'Immigration New Zealand — Working holiday visas', url: 'https://www.immigration.govt.nz/work/working-holiday-visas/' },
            { label: 'Fechas de apertura y cupos 2026 de la Working Holiday Visa de Nueva Zelanda', url: 'https://www.newzealandshores.com/news/news-new-zealand-working-holiday-visa-2026-opening-dates-quotas/' },
          ] },
          { type: 'note', text: 'Solo orientación general. Los cupos, edades y costos cambian cada año — confirmá las reglas vigentes para tu nacionalidad en immigration.govt.nz antes de aplicar.' },
        ],
      },
      fr: {
        title: 'Working Holiday Visa en Nouvelle-Zélande : pays, quotas et l’extension de 3 mois',
        description:
          "Le Working Holiday Visa néo-zélandais fonctionne différemment de la règle des 88/120 jours en Australie — et tes règles exactes dépendent de ton passeport. Vois la limite d'âge, la durée et le quota annuel de ton pays, qui peut prolonger et combien ça coûte.",
        content: [
          { type: 'p', text: "Si tu as entendu parler des 88 (désormais 120) jours en Australie, oublie ça pour la Nouvelle-Zélande — ici les règles sont différentes. Il n'y a pas d'obligation de travail pour une deuxième année de la même manière. À la place, tu obtiens jusqu'à **12 mois** (plus pour quelques nationalités), et une **extension unique de 3 mois** si tu fais le bon travail saisonnier." },
          { type: 'p', text: "Mais voici le piège que personne ne t'annonce : les règles ne sont pas les mêmes pour tout le monde. La Nouvelle-Zélande a des accords avec **45 pays**, et ta limite d'âge, la durée de séjour et l'existence d'un quota annuel dépendent de ton passeport. Commence par vérifier le tien." },
          { type: 'h2', text: 'Vérifie ton pays' },
          { type: 'p', text: "Choisis ta nationalité ci-dessous pour voir ta limite d'âge exacte, ton séjour maximum, et si ton programme a un quota annuel qui peut être épuisé." },
          { type: 'embed', component: 'nzWorkingHolidayFinder' },
          { type: 'h2', text: 'Combien de temps tu peux rester' },
          { type: 'p', text: "La plupart obtiennent un visa de **12 mois**. Deux nationalités obtiennent plus : le **Canada** peut rester jusqu'à **23 mois**, et le **Royaume-Uni** jusqu'à **36 mois** depuis la mise à jour du programme en 2023. Si ton séjour total atteint 24 mois ou plus, tu devras fournir des certificats de police." },
          { type: 'h2', text: 'Avec ou sans quota : pourquoi le timing est primordial' },
          { type: 'p', text: "Beaucoup de programmes sont **plafonnés** — une fois le quota annuel atteint, les demandes ferment jusqu'à l'année suivante. Certains quotas sont larges (Royaume-Uni 15 000, Corée du Sud 3 000, Espagne 2 000), mais d'autres sont minuscules : le Portugal, le Luxembourg et Malte n'ont que **50 places chacun**, et elles peuvent disparaître en quelques heures après l'ouverture. Une poignée de pays — dont l'**Allemagne, la France, l'Irlande, l'Italie, les Pays-Bas, le Japon, le Canada et les États-Unis** — sont **sans quota**, donc tu peux postuler à tout moment tant que tu remplis les conditions. Le sélecteur ci-dessus te dit dans quel groupe tu es." },
          { type: 'h2', text: "L'extension de 3 mois" },
          { type: 'p', text: "Si tu travailles dans l'industrie de l'**horticulture ou de la viticulture** pendant au moins **3 mois**, tu peux demander à rester **3 mois** de plus (une « Working Holiday Extension »). Le travail n'a pas besoin d'être continu ni chez le même employeur — mais tu n'obtiens cette extension qu'**une seule fois**." },
          { type: 'h2', text: "Quel travail compte pour l'extension (et lequel ne compte pas)" },
          { type: 'p', text: "Le travail qui compte, c'est **planter, entretenir, récolter ou emballer** des cultures en horticulture ou viticulture. Le travail hors de ces tâches — comme les pépinières, ou la transformation et la fabrication alimentaires — ne compte **pas**. Donc cueillir et emballer du raisin compte ; travailler sur la ligne d'embouteillage d'un domaine peut-être pas. Garde tes fiches de paie : il te faudra des preuves pour postuler." },
          { type: 'h2', text: 'Combien ça coûte et ce qu’il te faut' },
          { type: 'ul', items: [
            'Une preuve de fonds — environ **NZD $4 200** pour subvenir à tes besoins à l’arrivée.',
            'Un billet retour, ou assez d’argent pour en acheter un.',
            'Une **assurance médicale et voyage** couvrant tout ton séjour.',
            'Un passeport valide au moins 3 mois après ta date de départ prévue.',
            "Les frais de visa et l'International Visitor Levy (IVL) — les montants varient selon la nationalité.",
          ] },
          { type: 'h2', text: 'Australie vs Nouvelle-Zélande en un coup d’œil' },
          { type: 'table', headers: ['', 'Australie', 'Nouvelle-Zélande'], rows: [
            ['Durée standard', '12 mois', '12 mois'],
            ["Déclencheur de l'extension", '88 jours de travail régional spécifié (120 dès le 1/3/2027)', '3 mois horticulture / viticulture'],
            ['Compté comme', 'Semaine à temps plein = 7 jours ; sinon jours travaillés', 'Mois calendaires de travail'],
            ['Renouvelable', '2e et 3e année', 'Une seule extension'],
            ['Quotas annuels', 'Surtout sans quota', 'Beaucoup de pays plafonnés'],
          ] },
          { type: 'h2', text: 'Questions fréquentes' },
          { type: 'faq', items: [
            { q: 'Dois-je avoir un emploi avant de postuler ?', a: "Non. Le Working Holiday Visa te permet d'arriver et de chercher du travail une fois sur place. Tu dois seulement prouver que tu peux subvenir à tes besoins le temps de t'installer." },
            { q: 'Combien d’argent dois-je montrer ?', a: 'Environ NZD $4 200 de fonds disponibles, plus un billet retour ou de quoi en acheter un. Confirme le montant en vigueur pour ta nationalité sur immigration.govt.nz avant de postuler.' },
            { q: 'Puis-je étudier avec un Working Holiday Visa ?', a: "Oui, mais un seul cours de trois mois maximum au total. Les citoyens australiens font exception et peuvent étudier sans limite." },
            { q: 'Puis-je faire un deuxième Working Holiday en Nouvelle-Zélande ?', a: "En général le Working Holiday Visa est une fois par vie et par pays. L'extension de 3 mois pour le travail en horticulture ou viticulture est le principal moyen de rester plus longtemps." },
            { q: 'Puis-je amener mon ou ma partenaire ou mes enfants ?', a: "Non — le Working Holiday Visa n'autorise pas les personnes à charge. Un ou une partenaire devrait demander son propre visa." },
          ] },
          { type: 'cta', text: "Suis tes services et tes revenus en Nouvelle-Zélande, et enregistre tes jours d'horticulture pour avoir prête la preuve de ton extension de 3 mois — gratuit, sans carte.", label: 'Commence gratuitement', to: '/register' },
          { type: 'sources', title: 'Sources', items: [
            { label: 'Immigration New Zealand — Qui peut demander un working holiday visa', url: 'https://www.immigration.govt.nz/work/working-holiday-visas/who-can-apply-for-a-working-holiday-visa/' },
            { label: 'Immigration New Zealand — Working holiday visas', url: 'https://www.immigration.govt.nz/work/working-holiday-visas/' },
            { label: 'Dates d’ouverture et quotas 2026 du Working Holiday Visa néo-zélandais', url: 'https://www.newzealandshores.com/news/news-new-zealand-working-holiday-visa-2026-opening-dates-quotas/' },
          ] },
          { type: 'note', text: 'Orientation générale uniquement. Les quotas, âges et coûts changent chaque année — confirme les règles en vigueur pour ta nationalité sur immigration.govt.nz avant de postuler.' },
        ],
      },
    },
  },

  {
    slug: 'canada-iec-working-holiday-guide',
    title: 'Working Holiday in Canada (IEC): how the program really works',
    description:
      "Canada's working holiday runs through International Experience Canada (IEC) — a pool-based system with three categories. Here is how the categories and the random selection work in 2026.",
    date: '2026-06-15',
    readingTime: 6,
    topic: 'visa',
    countries: ['CA'],
    content: [
      {
        type: 'p',
        text: "Canada doesn't hand out working holiday visas first-come, first-served. It runs through **International Experience Canada (IEC)**, a pool-based system with three categories — and for the most popular one, you're literally selected at random. Here's how it actually works.",
      },
      { type: 'h2', text: 'The three IEC categories' },
      {
        type: 'table',
        headers: ['Category', 'Work permit', 'Best for'],
        rows: [
          ['Working Holiday', 'Open — work for almost any employer, anywhere', 'Most travellers'],
          ['Young Professionals', 'Employer-specific (NOC TEER 0–3 job)', 'Those with a job offer in their field'],
          ['International Co-op', 'Employer-specific internship', 'Students needing a placement'],
        ],
      },
      { type: 'h2', text: 'How the pools work' },
      {
        type: 'p',
        text: 'There’s **one pool per country, per category**, and you can put your profile in more than one. The **Working Holiday** pool is the popular one — usually more candidates than spots — so candidates are **randomly selected** and sent an Invitation to Apply (ITA). Young Professionals and Co-op often have more spots than candidates, so an invitation is more likely there.',
      },
      { type: 'h2', text: 'How to apply' },
      {
        type: 'ul',
        items: [
          'Check you’re eligible (your country has an agreement and you meet the age/requirements).',
          'Create your IEC profile and choose your pool(s).',
          'Wait for an Invitation to Apply in the rounds of invitations.',
          'If invited, apply for the work permit within the deadline.',
        ],
      },
      {
        type: 'cta',
        text: 'Got your permit? Track your Canadian shifts and earnings free.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'General guidance only. The 2026 pools and rules are set by IRCC — confirm at canada.ca.',
      },
    ],
    related: ['working-holiday-visa-new-zealand-guide', 'track-88-days-working-holiday-visa', 'uk-ireland-tax-working-holiday'],
  },

  {
    slug: 'uk-ireland-tax-working-holiday',
    title: 'UK & Ireland Income Tax for Working Holiday Workers',
    description:
      'Working in the UK or Ireland on a youth-mobility or working-holiday scheme? Here are the income tax bands, how Irish tax credits work, and worked examples of what you would actually pay.',
    date: '2026-06-15',
    readingTime: 7,
    topic: 'tax',
    countries: ['GB', 'IE'],
    content: [
      {
        type: 'p',
        text: "Whether you're in the UK on the Youth Mobility Scheme or in Ireland on a working-holiday agreement, income tax works very differently in each — and Ireland's credit system in particular trips people up. Here's what you'll actually pay.",
      },
      { type: 'h2', text: 'UK income tax bands (2025/26)' },
      {
        type: 'table',
        headers: ['Income', 'Rate'],
        rows: [
          ['Up to £12,570 (Personal Allowance)', '0%'],
          ['£12,571 – £50,270', '20%'],
          ['£50,271 – £125,140', '40%'],
          ['Over £125,140', '45%'],
        ],
      },
      {
        type: 'p',
        text: 'On top of income tax there’s **National Insurance** (separate). Scotland has its own bands. **Example:** earn £25,000 → tax is 20% of (£25,000 − £12,570) = 20% × £12,430 = **£2,486** income tax for the year.',
      },
      { type: 'h2', text: 'Ireland: bands plus tax credits' },
      {
        type: 'p',
        text: 'Ireland (2025, single) charges **20%** up to €44,000 and **40%** above — but then subtracts **tax credits** (about €2,000 personal + €2,000 employee = **€4,000**). Those credits are the key: they can wipe out the tax on a modest income entirely.',
      },
      {
        type: 'p',
        text: '**Example:** earn €25,000 → 20% = €5,000, minus €4,000 credits = **€1,000** income tax. (USC and PRSI are separate.) Without understanding the credits, you’d wildly overestimate your bill.',
      },
      { type: 'h2', text: 'Getting a refund' },
      {
        type: 'p',
        text: 'Both countries over-withhold often, especially if you start mid-year or change jobs. In the UK check your **Personal Tax Account**; in Ireland use **Revenue myAccount** to claim back what you’re owed.',
      },
      {
        type: 'cta',
        text: 'Track your UK or Irish pay and get a running income-tax estimate.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Income tax only — excludes NI, USC and PRSI. General information, not advice. Confirm at gov.uk and revenue.ie.',
      },
    ],
    related: ['working-holiday-maker-tax-refund-australia', 'understand-australian-payslip', 'new-zealand-ird-tax-backpackers', 'canada-iec-working-holiday-guide'],
  },

  {
    slug: 'new-zealand-ird-tax-backpackers',
    title: 'New Zealand Tax for Backpackers: IRD rates, the IETC and refunds',
    description:
      'How income tax works for working holidaymakers in New Zealand — the IRD tax brackets (no tax-free threshold), the Independent Earner Tax Credit, ACC levy, and how to claim a refund.',
    date: '2026-06-15',
    readingTime: 6,
    topic: 'tax',
    countries: ['NZ'],
    content: [
      {
        type: 'p',
        text: "New Zealand taxes working holidaymakers from the first dollar — there's no tax-free threshold like Australia's. But there's also a credit that can put money back in your pocket, and many backpackers are owed a refund they never claim.",
      },
      { type: 'h2', text: 'NZ income tax brackets' },
      {
        type: 'table',
        headers: ['Income', 'Rate'],
        rows: [
          ['$0 – $14,000', '10.5%'],
          ['$14,001 – $48,000', '17.5%'],
          ['$48,001 – $70,000', '30%'],
          ['$70,001 – $180,000', '33%'],
          ['Over $180,000', '39%'],
        ],
      },
      {
        type: 'p',
        text: '**Example:** earn $30,000 → 10.5% on the first $14,000 ($1,470) + 17.5% on the next $16,000 ($2,800) = **$4,270** income tax.',
      },
      { type: 'h2', text: 'The Independent Earner Tax Credit (IETC)' },
      {
        type: 'p',
        text: 'If you earn between roughly $24,000 and $48,000 and aren’t getting certain benefits, you may qualify for the **IETC** — a small annual credit that reduces your tax. It’s easy to miss, so check whether you’re eligible when you file.',
      },
      { type: 'h2', text: 'Don’t forget the ACC levy' },
      {
        type: 'p',
        text: 'Separate from income tax, an **ACC earners’ levy** is deducted to fund accident cover. It’s small but it’s why your take-home is a little lower than the tax brackets alone suggest.',
      },
      { type: 'h2', text: 'Claiming a refund' },
      {
        type: 'p',
        text: 'If too much was deducted (wrong tax code, mid-year start, multiple jobs), you can get it back. Check your income tax assessment in **myIR** at the end of the tax year (31 March).',
      },
      {
        type: 'cta',
        text: 'Track your NZ earnings and tax through the year in one place.',
        label: 'Start tracking free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'General information only. Confirm current rates and the IETC at ird.govt.nz.',
      },
    ],
    related: ['working-holiday-maker-tax-refund-australia', 'working-holiday-visa-new-zealand-guide', 'uk-ireland-tax-working-holiday'],
  },

  {
    slug: 'penalty-rates-australia-explained',
    title: 'Penalty Rates in Australia: weekends, nights & public holidays',
    description:
      'Penalty rates can add 50–150% to your pay for weekends, nights and public holidays — and they are often underpaid. Here is how they work, with a worked Sunday-plus-holiday example.',
    date: '2026-06-15',
    readingTime: 6,
    topic: 'earnings',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "In Australia, working unsociable hours is supposed to pay more — sometimes a lot more. These **penalty rates** can add 50% to 150% on top of your base rate, but they're also one of the most commonly underpaid parts of a wage. Knowing yours is how you check you're getting them.",
      },
      { type: 'h2', text: 'What penalty rates are' },
      {
        type: 'p',
        text: 'A penalty rate is a **multiplier** on your base hourly rate for hours worked at certain times — evenings, weekends and public holidays. The exact multipliers come from your industry **award** or agreement, so they vary by sector.',
      },
      { type: 'h2', text: 'Typical multipliers' },
      {
        type: 'table',
        headers: ['When', 'Typical multiplier'],
        rows: [
          ['Weekday evening/night', '1.15× – 1.3×'],
          ['Saturday', '1.25× – 1.5×'],
          ['Sunday', '1.5× – 2.0×'],
          ['Public holiday', '2.0× – 2.5×'],
        ],
      },
      { type: 'h2', text: 'Worked example — a public-holiday Sunday' },
      {
        type: 'p',
        text: 'You earn $28/hour base and work 8 hours on a public holiday at 2.25×. That’s $28 × 2.25 = **$63/hour**, so 8 hours = **$504** for the day — versus $224 at the base rate. If your payslip shows anything close to the base for that shift, raise it.',
      },
      { type: 'h2', text: 'How to check your award' },
      {
        type: 'p',
        text: 'Find your award at fairwork.gov.au, note the exact multipliers for your role, and compare them to what your payslip actually paid for those hours.',
      },
      {
        type: 'cta',
        text: 'Set your penalty rates once and Orary applies them to every shift automatically.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Multipliers are illustrative — your exact rates come from your award. Check fairwork.gov.au.',
      },
    ],
    related: ['how-to-calculate-your-pay', 'am-i-being-underpaid-australia', 'casual-vs-part-time-pay-australia'],
  },

  {
    slug: 'casual-vs-part-time-pay-australia',
    title: 'Casual vs Part-Time vs Full-Time: what you really earn',
    description:
      'Casual loading, leave, security — the type of employment you take changes what you actually earn and keep. Here is a side-by-side comparison of the same role under each arrangement.',
    date: '2026-06-15',
    readingTime: 6,
    topic: 'earnings',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: 'Offered "casual" at a higher hourly rate, or "part-time" at a lower one? It’s not as simple as the bigger number wins. Casual loading, paid leave and job security all change what you really get. Here’s how the three compare.',
      },
      { type: 'h2', text: 'The three types, briefly' },
      {
        type: 'ul',
        items: [
          '**Casual:** higher hourly rate (casual loading, typically ~25%), but no paid leave, no guaranteed hours.',
          '**Part-time:** set hours each week, paid leave (pro-rata), more security, lower hourly rate.',
          '**Full-time:** ~38 hours/week, full leave entitlements, most security.',
        ],
      },
      { type: 'h2', text: 'Casual loading in action' },
      {
        type: 'p',
        text: 'Casual loading exists to compensate for the lack of leave and security. If a part-time base is $28/hour, the casual rate for the same role might be ~$35/hour (with 25% loading). More per hour — but you fund your own time off.',
      },
      { type: 'h2', text: 'Side by side (same role, 20 hours/week)' },
      {
        type: 'table',
        headers: ['', 'Casual', 'Part-time'],
        rows: [
          ['Hourly rate', '~$35 (with loading)', '$28'],
          ['Weekly (20h)', '$700', '$560'],
          ['Paid annual leave', 'No', 'Yes (pro-rata)'],
          ['Paid sick leave', 'No', 'Yes (pro-rata)'],
          ['Guaranteed hours', 'No', 'Yes'],
        ],
      },
      { type: 'h2', text: 'Which is better for you?' },
      {
        type: 'p',
        text: 'If you value flexibility and want the cash now, casual can pay more per hour. If you want stability, paid leave and predictable income, part-time often wins once you account for the leave you’d otherwise go without.',
      },
      {
        type: 'cta',
        text: 'Track every shift and see exactly what each arrangement earns you.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Loading and entitlements depend on your award/agreement. Check fairwork.gov.au.',
      },
    ],
    related: ['how-to-calculate-your-pay', 'am-i-being-underpaid-australia', 'penalty-rates-australia-explained'],
  },

  {
    slug: 'am-i-being-underpaid-australia',
    title: 'Am I Being Underpaid? How to check your real hourly rate',
    description:
      'Wage underpayment is widespread, especially for casual and migrant workers. Here are the warning signs, how to check your correct rate, and a worked example of spotting an underpayment.',
    date: '2026-06-15',
    readingTime: 6,
    topic: 'earnings',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "Wage theft isn't rare — it's common, and casual, young and migrant workers are hit hardest. The catch is that underpayment is easy to miss when you don't know your correct rate. Here's how to check whether you're actually being paid what you're owed.",
      },
      { type: 'h2', text: 'Warning signs' },
      {
        type: 'ul',
        items: [
          'A single flat rate with no extra for nights, weekends or public holidays.',
          'No payslips, or payslips that don’t show hours and rates.',
          '"Cash in hand" with no records.',
          'Pay that doesn’t change no matter when you work.',
          'A rate below the relevant award minimum.',
        ],
      },
      { type: 'h2', text: 'How to check' },
      {
        type: 'p',
        text: 'Find your award and minimum rates at fairwork.gov.au, note the correct base and penalty rates for your role, then compare them against what your payslip actually paid for each shift.',
      },
      { type: 'h2', text: 'Worked example — spotting it' },
      {
        type: 'p',
        text: 'You work 6 hours on a Sunday. Your award says Sunday is 1.75× a $28 base = $49/hour, so you should earn **$294**. Your payslip shows the flat $28 = **$168**. That’s a **$126 underpayment** for one shift — and if it happens every Sunday, it adds up to thousands a year.',
      },
      { type: 'h2', text: 'What to do' },
      {
        type: 'p',
        text: 'Keep your own shift records, raise it with your employer in writing, and if it isn’t fixed, contact the Fair Work Ombudsman. Your own log of dates, hours and rates is the evidence that makes your case.',
      },
      {
        type: 'cta',
        text: 'Keep your own shift record so underpayments can’t hide.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Check your correct pay and get help at fairwork.gov.au.',
      },
    ],
    related: ['how-to-calculate-your-pay', 'penalty-rates-australia-explained', 'casual-vs-part-time-pay-australia'],
  },

  {
    slug: 'best-vehicle-for-delivery',
    title: 'Best Vehicle for Delivery: bike vs e-bike vs motorbike vs car',
    description:
      'The vehicle you deliver on decides your costs, your range and your real hourly rate. Here is an honest cost-per-km comparison and when each one actually pays off.',
    date: '2026-06-15',
    readingTime: 6,
    topic: 'delivery',
    countries: [],
    content: [
      {
        type: 'p',
        text: "The vehicle you choose for delivery quietly decides how much you keep. A car earns more per hour in some cities but bleeds money on fuel and wear; a bike costs almost nothing but limits your range. Here's how they really compare.",
      },
      { type: 'h2', text: 'The cost-per-km question' },
      {
        type: 'p',
        text: 'What matters isn’t the headline earnings — it’s **earnings minus running costs**, and running costs are mostly about your vehicle. Lower cost per kilometre means more of every delivery stays in your pocket.',
      },
      { type: 'h2', text: 'Bike vs e-bike vs motorbike vs car' },
      {
        type: 'table',
        headers: ['Vehicle', 'Running cost', 'Range / speed', 'Best for'],
        rows: [
          ['Push bike', 'Almost $0/km', 'Short range, slow', 'Dense city centres, short trips'],
          ['E-bike', 'Very low (charging)', 'Medium', 'City delivery, good all-rounder'],
          ['Motorbike/scooter', 'Low-moderate (fuel)', 'Good range, fast', 'Spread-out suburbs'],
          ['Car', 'Highest (fuel + wear)', 'Best range, weather-proof', 'Long distances, big orders, bad weather'],
        ],
      },
      { type: 'h2', text: 'When a car actually pays off' },
      {
        type: 'p',
        text: 'A car only wins if the extra earnings beat the extra costs. **Example:** a car nets you $4/hour more than an e-bike, but costs ~$15/shift more in fuel and wear. Over a 5-hour shift that’s +$20 earnings vs +$15 costs — only $5 ahead. In a compact city, the e-bike often wins outright.',
      },
      {
        type: 'cta',
        text: 'Track cost and earnings per vehicle and see which one really pays.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Figures are illustrative — your real numbers depend on your city, vehicle and platform.',
      },
    ],
    related: ['is-delivery-driving-worth-it', 'mileage-deduction-delivery-riders'],
  },

  {
    slug: 'delivery-rider-tax-deductions',
    title: 'Tax Deductions Every Delivery Rider Should Claim',
    description:
      'As a delivery contractor, the right deductions can save you hundreds at tax time. Here is the full checklist with example amounts, and a worked total for a typical rider.',
    date: '2026-06-15',
    updated: '2026-12-28',
    readingTime: 6,
    topic: 'delivery',
    countries: ['AU'],
    content: [
      {
        type: 'p',
        text: "As a delivery rider you're a contractor, which means you pay your own tax — but it also means you can claim deductions most employees can't. Every dollar of legitimate deduction lowers your taxable income. Here's what to claim.",
      },
      { type: 'h2', text: 'The deductions checklist' },
      {
        type: 'table',
        headers: ['Deduction', 'Example/year'],
        rows: [
          ['Car: 3,300 work km × $0.91 (2026–27)', '$3,003'],
          ['Phone & data (work-use portion)', '$300'],
          ['Bags, helmet, hi-vis, equipment', '$200'],
          ['Motorbike or bike: work share of fuel and servicing', 'instead of the car rate'],
          ['Platform service fees', 'varies'],
        ],
      },
      { type: 'h2', text: 'Cents-per-km vs logbook' },
      {
        type: 'p',
        text: 'By car you have two ways: the simple **cents-per-km** method (work km × the set rate, up to 5,000 km a year; it already includes fuel and servicing), or a **logbook** (12 weeks of trips to get your work-use percentage, applied to your actual costs). On a motorbike or bike neither applies: you claim the work share of what you actually spent.',
      },
      { type: 'h2', text: 'Worked example — the total' },
      {
        type: 'p',
        text: 'You deliver by car and claim $3,003 (kilometres) + $300 (phone) + $200 (equipment) = **$3,503** in deductions. On a 15% working holiday tax rate, that’s about **$525 less tax** — money that would otherwise have gone to the ATO.',
      },
      { type: 'h2', text: 'Keep the records' },
      {
        type: 'p',
        text: 'Deductions only count if you can prove them. Log your kilometres per shift and keep receipts for gear and servicing throughout the year — not the night before you lodge.',
      },
      {
        type: 'cta',
        text: 'Track kilometres and expenses per shift for an effortless tax time.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'General information only, not tax advice. Confirm current rates and rules at ato.gov.au.',
      },
    ],
    related: ['tax-delivery-gig-workers-australia', 'mileage-deduction-delivery-riders'],
  },

  {
    slug: 'budgeting-irregular-income',
    title: 'Budgeting on an Irregular Income: a practical method',
    description:
      'When your pay changes every week, normal budgeting breaks. Here is the "average low" method that works for casual, shift and gig workers, with a worked three-month example.',
    date: '2026-06-15',
    readingTime: 6,
    topic: 'shifts',
    countries: [],
    content: [
      {
        type: 'p',
        text: "Most budgeting advice assumes a steady paycheck. If you're casual, shift-based or gig, your income swings week to week — and a budget built on a good week falls apart in a quiet one. Here's a method that actually fits irregular pay.",
      },
      { type: 'h2', text: 'The problem with variable pay' },
      {
        type: 'p',
        text: 'If you budget around your *best* weeks, you’ll overspend when the slow weeks hit. The fix is to base your spending on a **reliable low**, not an optimistic average — and to smooth the peaks into the troughs yourself.',
      },
      { type: 'h2', text: 'The "average low" method' },
      {
        type: 'ul',
        items: [
          'Track your income for 2–3 months.',
          'Find a conservative baseline — roughly your lower-end month, not the best one.',
          'Build your essential budget on that baseline.',
          'In good weeks, move the surplus into a buffer instead of spending it.',
        ],
      },
      { type: 'h2', text: 'Worked example — three months' },
      {
        type: 'p',
        text: 'Your months come in at $2,800, $3,600 and $2,400. The optimistic average is $2,933 — but budgeting your rent and bills around the **$2,400** low keeps you safe. In the $3,600 month, the extra $1,200 goes to your buffer, which then covers the next quiet stretch.',
      },
      { type: 'h2', text: 'Build the buffer' },
      {
        type: 'p',
        text: 'Aim for a small buffer (even 2–4 weeks of essentials) so a slow patch doesn’t become a crisis. Knowing your real monthly numbers — not guesses — is what makes this possible.',
      },
      {
        type: 'cta',
        text: 'See your real weekly and monthly income at a glance to budget with confidence.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'General guidance only, not financial advice.',
      },
    ],
    related: ['how-to-track-work-shifts', 'how-to-calculate-your-pay'],
  },

  {
    slug: 'how-orary-calculates-earnings',
    title: 'How Orary Calculates Your Earnings Automatically',
    description:
      'Set your rates once and Orary turns every shift into accurate earnings — base pay, penalty rates, breaks and totals — without a single formula. Here is how it works.',
    date: '2026-06-15',
    readingTime: 5,
    topic: 'shifts',
    countries: [],
    content: [
      {
        type: 'p',
        text: 'The whole point of Orary is that you should never do pay maths by hand again. You set up your jobs and rates once, log a shift in seconds, and the accurate earnings appear — penalty rates and all. Here’s what happens under the hood.',
      },
      { type: 'h2', text: 'Set your rates once' },
      {
        type: 'p',
        text: 'For each job you define your base rate and your day/afternoon/night/weekend rates (and breaks). From then on, Orary knows exactly how to value any shift you log for that job.',
      },
      { type: 'h2', text: 'It applies the right rate automatically' },
      {
        type: 'p',
        text: 'Log a Sunday evening shift and Orary applies your Sunday rate, splits hours across day/night bands if needed, subtracts unpaid breaks, and handles shifts that cross midnight — the things spreadsheets get wrong.',
      },
      { type: 'h2', text: 'Live totals across days, weeks and months' },
      {
        type: 'p',
        text: 'Every shift rolls up into running totals and statistics, so you always know what you’ve earned this week, this month and this year — across every job in one place.',
      },
      { type: 'h2', text: 'Example' },
      {
        type: 'p',
        text: 'You log Mon–Wed days, a Friday night and a Sunday. Orary shows the week at **$930** with each shift valued correctly — no formulas, no errors, no rebuilding a sheet.',
      },
      {
        type: 'cta',
        text: 'Set your rates once and never calculate pay by hand again.',
        label: 'Try Orary free',
        to: '/register',
      },
    ],
    related: ['how-to-calculate-your-pay', 'orary-vs-spreadsheet-shift-tracking'],
  },

  {
    slug: 'orary-vs-spreadsheet-shift-tracking',
    title: 'Orary vs a Spreadsheet for Tracking Shifts',
    description:
      'Spreadsheets are free and familiar, but they break in ways that cost you money and time. An honest side-by-side of tracking your shifts in a spreadsheet vs in Orary, and when a spreadsheet is enough.',
    date: '2026-06-15',
    updated: '2026-12-24',
    readingTime: 5,
    topic: 'shifts',
    countries: [],
    content: [
      {
        type: 'p',
        text: 'A spreadsheet is the default way people start tracking shifts: it’s free and you already know it. But the things that make casual work tricky (penalty rates, public holidays, midnight shifts, doing it on your phone) are exactly where spreadsheets fall over.',
      },
      { type: 'h2', text: 'Side by side' },
      {
        type: 'table',
        headers: ['', 'Spreadsheet', 'Orary'],
        rows: [
          ['Weekend, night and holiday rates', 'Formulas by hand', 'Automatic'],
          ['Shifts past midnight', 'Easy to get wrong', 'Handled'],
          ['Several jobs', 'Tabs that break', 'Each with its own rate'],
          ['Checking your payslip', 'By eye', 'Side by side'],
          ['Days for your next visa', 'Counting on a calendar', 'Counted for you'],
          ['On your phone', 'Fiddly', 'An app, offline too'],
          ['Price', 'Free', 'Free, Premium optional'],
        ],
      },
      { type: 'h2', text: 'Where spreadsheets cost you' },
      {
        type: 'p',
        text: 'One wrong formula miscalculates silently down the whole column, so an underpaid shift can hide in a sheet that "balances". And because editing a spreadsheet between shifts on your phone is a hassle, people stop updating it and lose the record entirely.',
      },
      { type: 'h2', text: 'When a spreadsheet is enough' },
      {
        type: 'p',
        text: 'If you have one job with one flat rate, no weekends, and you don’t need the record for a visa, a simple sheet works fine. The trouble starts with penalty rates, a second job or a visa application that asks for proof.',
      },
      { type: 'h2', text: 'Where Orary wins' },
      {
        type: 'p',
        text: 'Orary knows your rates, applies penalties and public holidays, totals everything, works on your phone in seconds and checks your payslips against your shifts. The free plan covers one hourly job and all your delivery apps; Premium adds more jobs and reports.',
      },
      {
        type: 'cta',
        text: 'Get shift tracking that does the maths for you.',
        label: 'Try Orary free',
        to: '/register',
      },
    ],
    related: ['orary-vs-generic-time-tracking-apps', 'how-to-track-work-shifts'],
    translations: {
      es: {
        title: 'Orary o una planilla para registrar tus turnos',
        description:
          'Las planillas son gratis y conocidas, pero fallan de formas que te cuestan tiempo y ganancias. Una comparación honesta entre registrar tus turnos en una planilla y en Orary, y cuándo alcanza con una planilla.',
        content: [
          { type: 'p', text: 'Casi todos empiezan a registrar sus turnos en una planilla: es gratis y ya sabés usarla. Pero lo que complica el trabajo casual (recargos, feriados, turnos que cruzan la medianoche, anotar desde el celular) es justo donde las planillas fallan.' },
          { type: 'h2', text: 'Lado a lado' },
          { type: 'table', headers: ['', 'Planilla', 'Orary'], rows: [
            ['Recargos de fin de semana, noche y feriados', 'Fórmulas a mano', 'Automáticos'],
            ['Turnos que cruzan la medianoche', 'Fácil equivocarse', 'Resuelto'],
            ['Varios trabajos', 'Pestañas que se rompen', 'Cada uno con su tarifa'],
            ['Comparar con el payslip', 'A ojo', 'Lado a lado'],
            ['Días para tu próxima visa', 'Contar en el calendario', 'Se cuentan solos'],
            ['En el celular', 'Incómodo', 'App, también sin conexión'],
            ['Precio', 'Gratis', 'Gratis, Premium opcional'],
          ] },
          { type: 'h2', text: 'Dónde te cuesta una planilla' },
          { type: 'p', text: 'Una fórmula mal puesta calcula mal, en silencio, toda la columna, así que un turno pagado de menos se esconde en una planilla que "cierra". Y como editarla en el celular entre turnos es incómodo, la gente deja de actualizarla y pierde el registro.' },
          { type: 'h2', text: 'Cuándo alcanza con una planilla' },
          { type: 'p', text: 'Si tenés un solo trabajo con una tarifa fija, sin fines de semana, y no necesitás el registro para una visa, una planilla simple funciona. El problema empieza con los recargos, un segundo trabajo o una visa que te pide pruebas.' },
          { type: 'h2', text: 'Dónde gana Orary' },
          { type: 'p', text: 'Orary conoce tus tarifas, aplica recargos y feriados, suma todo, funciona en el celular en segundos y compara tus payslips con tus turnos. El plan gratis cubre un trabajo por hora y todas tus apps de delivery; Premium suma más trabajos y reportes.' },
          { type: 'cta', text: 'Registrá tus turnos con las cuentas hechas.', label: 'Probá Orary gratis', to: '/register' },
        ],
      },
      fr: {
        title: 'Orary ou un tableur pour suivre tes services',
        description:
          'Les tableurs sont gratuits et familiers, mais ils cassent d’une façon qui te coûte du temps et de l’argent. Une comparaison honnête entre suivre tes services dans un tableur et dans Orary, et quand un tableur suffit.',
        content: [
          { type: 'p', text: 'Le tableur, c’est la façon dont presque tout le monde commence à suivre ses services : c’est gratuit et tu sais déjà t’en servir. Mais ce qui complique le travail occasionnel (majorations, jours fériés, services qui passent minuit, noter depuis ton téléphone) est justement là où les tableurs lâchent.' },
          { type: 'h2', text: 'Côte à côte' },
          { type: 'table', headers: ['', 'Tableur', 'Orary'], rows: [
            ['Majorations week-end, nuit et jours fériés', 'Formules à la main', 'Automatiques'],
            ['Services qui passent minuit', 'Facile de se tromper', 'Géré'],
            ['Plusieurs emplois', 'Des onglets qui cassent', 'Chacun avec son taux'],
            ['Vérifier la fiche de paie', 'À l’œil', 'Côte à côte'],
            ['Jours pour ton prochain visa', 'Compter sur un calendrier', 'Comptés pour toi'],
            ['Sur le téléphone', 'Pas pratique', 'Une appli, même hors ligne'],
            ['Prix', 'Gratuit', 'Gratuit, Premium en option'],
          ] },
          { type: 'h2', text: 'Ce que te coûte un tableur' },
          { type: 'p', text: 'Une seule formule fausse calcule mal, en silence, toute la colonne : un service sous-payé peut se cacher dans une feuille qui « tombe juste ». Et comme modifier un tableur sur ton téléphone entre deux services est pénible, on arrête de le tenir à jour et on perd le relevé.' },
          { type: 'h2', text: 'Quand un tableur suffit' },
          { type: 'p', text: 'Si tu as un seul emploi à taux fixe, sans week-end, et que tu n’as pas besoin du relevé pour un visa, une feuille simple fait l’affaire. Les ennuis commencent avec les majorations, un deuxième emploi ou un visa qui demande des preuves.' },
          { type: 'h2', text: 'Là où Orary gagne' },
          { type: 'p', text: 'Orary connaît tes taux, applique les majorations et les jours fériés, fait les totaux, marche sur ton téléphone en quelques secondes et compare tes fiches de paie à tes services. Le plan gratuit couvre un emploi à l’heure et toutes tes applis de livraison ; Premium ajoute plus d’emplois et des rapports.' },
          { type: 'cta', text: 'Suis tes services avec les calculs déjà faits.', label: 'Essaie Orary gratuitement', to: '/register' },
        ],
      },
    },
  },

  {
    slug: 'orary-vs-generic-time-tracking-apps',
    title: 'Orary vs a Generic Time Tracking App',
    description:
      'Most time tracking apps are built for freelancers billing clients, not for casual workers checking their pay. What a generic hours app does well, what it misses, and when Orary is the better fit.',
    date: '2026-12-24',
    readingTime: 5,
    topic: 'shifts',
    countries: [],
    content: [
      {
        type: 'p',
        text: 'Search for an hours tracker and you’ll find plenty: a start button, a stop button, a list of hours. They’re great at measuring time. The question for a casual worker is different: was I paid right for that time?',
      },
      { type: 'h2', text: 'Side by side' },
      {
        type: 'table',
        headers: ['', 'Generic hours app', 'Orary'],
        rows: [
          ['Start and stop a timer', 'Yes', 'Yes, with breaks (Live Mode)'],
          ['Weekend, night and holiday rates', 'Usually one rate', 'Each job with its own rates'],
          ['Public holidays where you work', 'No', 'Automatic'],
          ['Checking your payslip', 'No', 'Side by side'],
          ['Delivery apps and kilometres', 'No', 'Yes'],
          ['Days for your next visa', 'No', 'Counted for you'],
          ['Client invoices and team timesheets', 'Often', 'No'],
        ],
      },
      { type: 'h2', text: 'What a generic app misses' },
      {
        type: 'p',
        text: 'Hours are only half the story. A Sunday shift, a night shift and a public holiday can pay very differently for the same hours. An app that only multiplies hours by one rate can’t tell you when your pay is short.',
      },
      { type: 'h2', text: 'When a generic app is the better fit' },
      {
        type: 'p',
        text: 'If you freelance and invoice clients by the hour, or you manage a team’s timesheets, a generic tracker built for that job is the right tool. Orary is for people who work shifts for an employer or a delivery app and want to know their real pay.',
      },
      { type: 'h2', text: 'Where Orary wins' },
      {
        type: 'p',
        text: 'Orary knows your rates and the public holidays where you work, adds up your weeks and months, reads your payslip on your device and compares it with your shifts. If you’re on a working holiday visa, it also counts your specified-work days.',
      },
      {
        type: 'cta',
        text: 'Track your shifts and see if your pay adds up.',
        label: 'Try Orary free',
        to: '/register',
      },
    ],
    related: ['orary-vs-spreadsheet-shift-tracking', 'how-to-track-work-shifts'],
    translations: {
      es: {
        title: 'Orary o una app genérica de horas',
        description:
          'La mayoría de las apps de horas están pensadas para freelancers que le cobran a clientes, no para quien trabaja por turnos y quiere revisar su pago. Qué hace bien una app genérica, qué le falta y cuándo te conviene Orary.',
        content: [
          { type: 'p', text: 'Si buscás una app para registrar horas vas a encontrar muchas: un botón para empezar, otro para parar y una lista de horas. Miden muy bien el tiempo. Pero si trabajás por turnos la pregunta es otra: ¿me pagaron bien ese tiempo?' },
          { type: 'h2', text: 'Lado a lado' },
          { type: 'table', headers: ['', 'App genérica de horas', 'Orary'], rows: [
            ['Cronómetro para empezar y parar', 'Sí', 'Sí, con pausas (Modo Live)'],
            ['Recargos de fin de semana, noche y feriados', 'Casi siempre una sola tarifa', 'Cada trabajo con sus tarifas'],
            ['Feriados donde trabajás', 'No', 'Automáticos'],
            ['Comparar con el payslip', 'No', 'Lado a lado'],
            ['Apps de delivery y kilómetros', 'No', 'Sí'],
            ['Días para tu próxima visa', 'No', 'Se cuentan solos'],
            ['Facturas a clientes y horas de un equipo', 'A menudo', 'No'],
          ] },
          { type: 'h2', text: 'Lo que le falta a una app genérica' },
          { type: 'p', text: 'Las horas son solo la mitad. Un turno de domingo, uno de noche y uno en feriado pueden pagarse muy distinto con las mismas horas. Una app que solo multiplica horas por una tarifa no te puede avisar cuando te pagaron de menos.' },
          { type: 'h2', text: 'Cuándo te conviene una app genérica' },
          { type: 'p', text: 'Si sos freelancer y le facturás a clientes por hora, o llevás las horas de un equipo, una app pensada para eso es la herramienta correcta. Orary es para quien trabaja por turnos para un empleador o una app de delivery y quiere saber cuánto gana de verdad.' },
          { type: 'h2', text: 'Dónde gana Orary' },
          { type: 'p', text: 'Orary conoce tus tarifas y los feriados donde trabajás, suma tus semanas y meses, lee tu payslip en tu dispositivo y lo compara con tus turnos. Si tenés una Working Holiday, además cuenta tus días de trabajo específico.' },
          { type: 'cta', text: 'Registrá tus turnos y fijate si tu pago cierra.', label: 'Probá Orary gratis', to: '/register' },
        ],
      },
      fr: {
        title: 'Orary ou une appli générique de suivi d’heures',
        description:
          'La plupart des applis de suivi d’heures sont faites pour les freelances qui facturent des clients, pas pour ceux qui travaillent avec des horaires variables et veulent vérifier leur paie. Ce qu’une appli générique fait bien, ce qui lui manque, et quand Orary te convient mieux.',
        content: [
          { type: 'p', text: 'Cherche une appli pour suivre tes heures et tu en trouveras plein : un bouton pour démarrer, un pour arrêter, une liste d’heures. Elles mesurent très bien le temps. Mais quand tu travailles avec des horaires variables, la vraie question est autre : est-ce que ce temps m’a été bien payé ?' },
          { type: 'h2', text: 'Côte à côte' },
          { type: 'table', headers: ['', 'Appli générique', 'Orary'], rows: [
            ['Chrono pour démarrer et arrêter', 'Oui', 'Oui, avec les pauses (Mode Live)'],
            ['Majorations week-end, nuit et jours fériés', 'Souvent un seul taux', 'Chaque emploi avec ses taux'],
            ['Jours fériés là où tu travailles', 'Non', 'Automatiques'],
            ['Vérifier la fiche de paie', 'Non', 'Côte à côte'],
            ['Applis de livraison et kilomètres', 'Non', 'Oui'],
            ['Jours pour ton prochain visa', 'Non', 'Comptés pour toi'],
            ['Factures clients et heures d’une équipe', 'Souvent', 'Non'],
          ] },
          { type: 'h2', text: 'Ce qui manque à une appli générique' },
          { type: 'p', text: 'Les heures ne sont que la moitié de l’histoire. Un service du dimanche, un de nuit et un jour férié peuvent être payés très différemment pour les mêmes heures. Une appli qui multiplie juste les heures par un taux ne peut pas te dire quand ta paie est trop basse.' },
          { type: 'h2', text: 'Quand une appli générique te convient mieux' },
          { type: 'p', text: 'Si tu es freelance et que tu factures des clients à l’heure, ou si tu gères les heures d’une équipe, une appli faite pour ça est le bon outil. Orary est pour ceux qui travaillent avec des horaires variables pour un employeur ou une appli de livraison et veulent connaître leur vraie paie.' },
          { type: 'h2', text: 'Là où Orary gagne' },
          { type: 'p', text: 'Orary connaît tes taux et les jours fériés là où tu travailles, additionne tes semaines et tes mois, lit ta fiche de paie sur ton appareil et la compare à tes services. Si tu es en Working Holiday, il compte aussi tes jours de travail spécifique.' },
          { type: 'cta', text: 'Suis tes services et vérifie que ta paie tombe juste.', label: 'Essaie Orary gratuitement', to: '/register' },
        ],
      },
    },
  },

  {
    slug: 'export-shift-data-tax-time',
    title: 'Exporting Your Shift & Earnings Data for Tax Time',
    description:
      'Tax time is painless when your records are already in order. Here is why clean shift and earnings data matters and how to export a tidy PDF or Excel report from Orary.',
    date: '2026-06-15',
    readingTime: 5,
    topic: 'shifts',
    countries: [],
    content: [
      {
        type: 'p',
        text: 'The difference between a stressful tax time and a five-minute one is whether your records are already in order. If you’ve tracked your shifts and earnings through the year, exporting a clean report for your return — or your accountant — is the easy part.',
      },
      { type: 'h2', text: 'Why clean records matter' },
      {
        type: 'p',
        text: 'A tidy record of gross pay, tax withheld, hours and (for riders) kilometres and expenses is what backs up your return, supports your deductions, and — for working holidaymakers — doubles as evidence for your visa application.',
      },
      { type: 'h2', text: 'What Orary exports' },
      {
        type: 'ul',
        items: [
          'A professional **PDF report** with charts and a breakdown by month and job.',
          'An **Excel (XLSX)** export with every shift, for your accountant or your own analysis.',
          'Delivery totals including kilometres and your estimated mileage deduction.',
        ],
      },
      { type: 'h2', text: 'Example' },
      {
        type: 'p',
        text: 'At year end you export one PDF: total gross, tax withheld, monthly breakdown and delivery kilometres for deductions. You hand it to your accountant (or upload it yourself) and you’re done — no scrambling through screenshots and bank statements.',
      },
      {
        type: 'cta',
        text: 'Track all year, then export a clean report in one tap at tax time.',
        label: 'Try Orary free',
        to: '/register',
      },
      {
        type: 'note',
        text: 'Export is an Orary Premium feature. General information only — confirm what you need with your tax office or accountant.',
      },
    ],
    related: ['working-holiday-maker-tax-refund-australia', 'understand-australian-payslip'],
  },
];

export const getPost = (slug) => BLOG_POSTS.find((p) => p.slug === slug);

// Languages a post is available in (always English, plus any translations).
export const postLangs = (post) => ['en', ...Object.keys(post?.translations || {})];

// Returns a post with its localized fields (title/description/tag/content) merged
// in for `lang`. Falls back to English when no translation exists for that lang.
export const getLocalizedPost = (slug, lang = 'en') => {
  const post = getPost(slug);
  if (!post) return null;
  if (lang === 'en' || !post.translations?.[lang]) return post;
  return { ...post, ...post.translations[lang] };
};

// Posts that have a translation for `lang` (for the localized index). English
// returns all posts.
export const postsForLang = (lang = 'en') =>
  lang === 'en' ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.translations?.[lang]);
