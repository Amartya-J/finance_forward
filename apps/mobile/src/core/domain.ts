import { calculateDebtPayoff } from "../../../../packages/shared/src/index";
export type Language = "en" | "es";
export type Role = "mom" | "ambassador" | "admin";
export interface Row {
  id: string;
  [key: string]: any;
}
export interface Profile extends Row {
  name: string;
  role: Role;
  city: string;
  kids_count: number;
  goals: string[];
}
export const cities = [
  "Austin",
  "Leander",
  "Dallas",
  "Fort Worth",
  "Houston",
  "San Antonio",
];
export const tables = [
  "budgets",
  "savings_goals",
  "debts",
  "bill_reminders",
  "courses",
  "course_progress",
  "videos",
  "brochures",
  "newsletters",
  "workshops",
  "registrations",
  "forum_posts",
  "forum_comments",
  "forum_likes",
  "success_stories",
  "resources",
  "ambassador_certifications",
  "badges",
  "user_badges",
  "notifications",
  "community_blocks",
] as const;
export type Table = (typeof tables)[number];
export type Data = Record<Table, Row[]>;
export const uid = () =>
  `demo-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
export const month = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
};
export const money = (n: number, lang: Language) =>
  new Intl.NumberFormat(lang === "es" ? "es-US" : "en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n || 0);
export function amount(value: string, allowZero = false) {
  const n = Number(value);
  if (!value.trim() || !Number.isFinite(n) || (allowZero ? n < 0 : n <= 0))
    throw new Error(
      "Enter a valid positive amount / Ingresa un importe válido.",
    );
  return n;
}
export function payoff(
  debts: Row[],
  extra: number,
  strategy: "snowball" | "avalanche",
) {
  const result = calculateDebtPayoff(
    debts.map((d) => ({
      name: d.name,
      balance: Number(d.balance),
      interestRate: Number(d.interest_rate),
      minPayment: Number(d.min_payment),
    })),
    extra,
    strategy,
  );
  const points = [
    debts.reduce((sum, d) => sum + Number(d.balance), 0),
    ...result.schedule
      .filter((_, i) => i % 6 === 5 || i === result.schedule.length - 1)
      .map((p) => p.balance),
  ];
  return {
    months: result.months,
    interest: result.totalInterest,
    points,
    paid: result.paidOff,
  };
}

export function seed(): Data {
  const d = Object.fromEntries(tables.map((t) => [t, []])) as unknown as Data;
  d.budgets = [
    {
      id: "b1",
      category: "Income / Ingresos",
      amount: 3400,
      type: "income",
      month: month(),
    },
    {
      id: "b2",
      category: "Home / Hogar",
      amount: 1250,
      type: "expense",
      month: month(),
    },
    {
      id: "b3",
      category: "Groceries / Comida",
      amount: 420,
      type: "expense",
      month: month(),
    },
    {
      id: "b4",
      category: "Transport / Transporte",
      amount: 180,
      type: "expense",
      month: month(),
    },
  ];
  d.savings_goals = [
    {
      id: "s1",
      name: "Rainy day fund / Fondo de emergencia",
      target_amount: 2000,
      current_amount: 850,
    },
  ];
  d.debts = [
    {
      id: "d1",
      name: "Credit card / Tarjeta",
      balance: 1800,
      interest_rate: 18,
      min_payment: 75,
    },
  ];
  d.bill_reminders = [
    {
      id: "bill1",
      name: "Internet",
      amount: 55,
      due_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    },
  ];
  d.courses = [
    {
      id: "c1",
      title: "Your money, your plan",
      title_es: "Tu dinero, tu plan",
      description: "Build a budget that makes room for real life.",
      description_es: "Crea un presupuesto para la vida real.",
      lessons: [
        {
          title: "Start with what comes in",
          title_es: "Comienza con tus ingresos",
          body: "List your take-home income. Then separate essential expenses, flexible spending, and savings. A budget is a plan you can adjust, not a test.",
          body_es:
            "Anota tus ingresos netos. Separa gastos esenciales, gastos flexibles y ahorros. Un presupuesto es un plan que puedes ajustar.",
        },
        {
          title: "Give savings a place",
          title_es: "Incluye tus ahorros",
          body: "Choose a small, repeatable savings amount. Review your plan every month and adjust when life changes.",
          body_es:
            "Elige una cantidad pequeña para ahorrar regularmente. Revisa tu plan cada mes y ajústalo cuando cambie tu vida.",
        },
      ],
      quiz: [
        {
          question: "Which amount belongs in your income plan?",
          question_es: "¿Qué cantidad debes incluir como ingresos?",
          options: ["Take-home pay", "Credit limit", "Money you hope to earn"],
          options_es: [
            "Ingreso neto",
            "Límite de crédito",
            "Ingresos que esperas recibir",
          ],
          correct: 0,
        },
      ],
    },
  ];
  d.courses[0].quiz.push({
    question: "When should you review your budget?",
    question_es: "¿Cuándo debes revisar tu presupuesto?",
    options: [
      "Never",
      "Every month and when life changes",
      "Only after a missed payment",
    ],
    options_es: [
      "Nunca",
      "Cada mes y cuando cambie tu vida",
      "Solo después de omitir un pago",
    ],
    correct: 1,
  });
  d.courses.push({
    id: "c2",
    title: "A moment to plan",
    title_es: "Un momento para planificar",
    description: "A short reflection. No quiz required.",
    description_es: "Una reflexión breve. Sin cuestionario.",
    lessons: [
      {
        title: "Your next small step",
        title_es: "Tu próximo pequeño paso",
        body: "Write down one money goal that matters to you and one small action you can take this week.",
        body_es:
          "Anota una meta financiera importante para ti y una pequeña acción para esta semana.",
      },
    ],
    quiz: [],
  });
  d.courses.push({
    id: "training-1",
    is_ambassador_training: true,
    title: "Welcome participants with confidence",
    title_es: "Da la bienvenida con confianza",
    description: "Ambassador orientation and participant privacy.",
    description_es: "Orientación para embajadoras y privacidad.",
    lessons: [
      {
        title: "Listen and protect privacy",
        title_es: "Escucha y protege la privacidad",
        body: "Welcome every participant respectfully. Keep attendee details private, ask before sharing information, and refer difficult questions to the Finance Forward team.",
        body_es:
          "Da la bienvenida con respeto. Protege los datos de asistentes, pide permiso antes de compartir información y consulta al equipo sobre preguntas difíciles.",
      },
    ],
    quiz: [],
  });
  d.videos = [
    {
      id: "sample-video",
      title: "Making a budget · Consumer.gov",
      title_es: "Crear un presupuesto · Consumer.gov",
      topic: "budgeting",
      description:
        "External sample: opens the FTC educational page with its budgeting video. English content; not produced by Finance Forward.",
      description_es:
        "Ejemplo externo: abre la página educativa de la FTC con su video en inglés. No producido por Finance Forward.",
      video_url: "https://consumer.gov/your-money/making-budget",
    },
  ];
  d.brochures = [
    {
      id: "sample-brochure",
      title: "Make a budget worksheet · Consumer.gov",
      title_es: "Hoja de presupuesto · Consumer.gov",
      topic: "budgeting",
      description:
        "External sample: free English-language PDF worksheet from the FTC. Opens in your browser.",
      description_es:
        "Ejemplo externo: hoja PDF gratuita en inglés de la FTC. Se abre en el navegador.",
      pdf_url:
        "https://www.consumer.gov/sites/www.consumer.gov/files/pdf-1020-make-budget-worksheet_form.pdf",
    },
  ];
  d.workshops = cities.map((city, i) => ({
    id: `w${i}`,
    title:
      i % 2
        ? "Growing your savings / Cultiva tus ahorros"
        : "Money confidence circle / Círculo de confianza",
    city,
    date: new Date(Date.now() + (i + 4) * 86400000).toISOString(),
    location: `${city} community center (demo)`,
    description:
      "A welcoming, hands-on money workshop. / Un taller práctico y acogedor.",
    lat: 30.2672,
    lng: -97.7431,
  }));
  d.forum_posts = [
    {
      id: "p1",
      user_id: "neighbor",
      title: "Small steps count / Cada paso cuenta",
      body: "I packed lunch three days this week and saved $30. What is your win? / Ahorré $30 preparando mi almuerzo. ¿Cuál fue tu logro?",
      category: "saving",
      created_at: new Date().toISOString(),
    },
  ];
  d.success_stories = [
    {
      id: "story1",
      title: "A fresh start / Un nuevo comienzo",
      body: "A sample story: Maya built her first $500 emergency fund, one week at a time. / Historia de ejemplo: Maya ahorró sus primeros $500, una semana a la vez.",
    },
  ];
  d.resources = cities.map((city, i) => ({
    id: `r${i}`,
    name: "Community support / Apoyo comunitario",
    city,
    category: "Family support / Apoyo familiar",
    address: `${city}, TX`,
    phone: "211",
    lat: 30.2672 + i * 0.05,
    lng: -97.7431,
    description:
      "Demo directory entry. Call 211 to ask about local services. / Ejemplo. Llama al 211 para consultar servicios locales.",
  }));
  d.newsletters = [
    {
      id: "n1",
      title: "A little progress, every week / Un poco de progreso cada semana",
      body: "This week, choose one bill to review, one meal to plan, and one savings goal to celebrate. / Esta semana revisa una factura, planifica una comida y celebra una meta de ahorro.",
    },
  ];
  d.notifications = [
    {
      id: "n1",
      title: "Welcome to your next chapter / Bienvenida a tu próximo capítulo",
      body: "Your demo changes stay on this device. / Tus cambios de demostración se guardan en este dispositivo.",
      read: false,
    },
  ];
  d.badges = [
    { id: "badge1", name: "First lesson / Primera lección" },
    { id: "badge2", name: "Savings starter / Primer ahorro" },
  ];
  return d;
}
