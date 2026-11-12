// Original bilingual companion to the fictional paper-trading market.
const sections = [
  [
    "Ownership",
    "Propiedad",
    "What does one share buy?",
    "¿Qué compras con una acción?",
    "Imagine a bakery split into 100 equal common shares. Owning one means owning 1% of the business, not the right to take 1% of the cash from its register. Your share can gain or lose value. A dividend is a payment the company chooses to distribute to shareholders.",
    "Imagina una panadería dividida en 100 acciones ordinarias iguales. Una acción representa el 1% del negocio; no te permite retirar el 1% del dinero de la caja. Su valor puede subir o bajar. Un dividendo es un pago que la empresa decide distribuir a sus accionistas.",
    "Common shares usually carry votes. Preferred shares typically give up that vote in exchange for priority over common shares when dividends are paid. In a liquidation, creditors generally come before either group. In the lab, compare BRPT (common) with HRBP (preferred). The simulator tracks prices, not voting rights or dividend payments.",
    "Las acciones ordinarias suelen dar derecho a voto. Las preferentes normalmente no lo dan, pero tienen prioridad sobre las ordinarias cuando se pagan dividendos. En una liquidación, los acreedores suelen cobrar primero. Compara BRPT (ordinaria) con HRBP (preferente). El simulador registra precios, no votos ni pagos de dividendos.",
  ],
  [
    "Styles",
    "Estilos",
    "Growth, value and income",
    "Crecimiento, valor e ingresos",
    "Growth describes a business investors expect to expand quickly. Value describes a stock that looks inexpensive relative to measures such as earnings; a low share price alone does not make it a bargain. Income investors look for dividends, which can be reduced or suspended. These are overlapping descriptions, not separate legal classes.",
    "Crecimiento describe un negocio que los inversionistas esperan que crezca rápido. Valor describe una acción que parece barata en relación con indicadores como las ganancias; un precio bajo por sí solo no significa que sea una ganga. Quien busca ingresos se fija en dividendos, que pueden reducirse o suspenderse. Estas categorías pueden coincidir.",
    "Try comparing LUMA, a fictional software growth company, with IRON, a fictional manufacturer used as a value example. Change the chart from 5D to 30D. Can you describe what happened without claiming you know what happens next?",
    "Compara LUMA, una empresa ficticia de software y crecimiento, con IRON, un fabricante que representa el estilo de valor. Cambia el gráfico de 5D a 30D. ¿Puedes describir lo que ocurrió sin afirmar que sabes qué pasará después?",
  ],
  [
    "Sectors",
    "Sectores",
    "Different businesses, different exposures",
    "Distintos negocios, distintos riesgos",
    "A sector tells you what a company does. A traveler can postpone a hotel stay more easily than a household can postpone buying groceries. That can make a travel company more sensitive to the business cycle than a food retailer. Neither business is protected from losses.",
    "Un sector indica a qué se dedica una empresa. Es más fácil posponer una estancia en un hotel que dejar de comprar alimentos. Por eso una empresa de viajes puede ser más sensible al ciclo económico que una tienda de comestibles. Ninguna está libre de pérdidas.",
    "In the watchlist, compare ROAM (travel), PTRY (groceries) and GRID (utilities). Write down one cost or change in demand that might affect each company. The simulated chart illustrates changing prices; it does not model those events.",
    "Compara ROAM (viajes), PTRY (alimentos) y GRID (servicios públicos). Anota un costo o cambio de demanda que podría afectar a cada empresa. El gráfico simulado muestra precios variables; no modela esos eventos.",
  ],
  [
    "Funds",
    "Fondos",
    "A company, a basket or a loan?",
    "¿Una empresa, una cesta o un préstamo?",
    "One stock ties your outcome to one company. A stock fund can hold shares in many companies. A bond is different: it represents a debt owed by an issuer. A bond fund holds a collection of those debts, and its share price can fall even when the bonds pay interest.",
    "Con una acción individual, tu resultado depende de una empresa. Un fondo de acciones puede tener participaciones en muchas. Un bono representa una deuda del emisor. Un fondo de bonos reúne varias deudas: su precio puede bajar aunque los bonos paguen intereses.",
    "TMKT represents a broad stock fund; SBD represents a bond fund. Neither is an individual company stock. Owning several similar companies still leaves you exposed to what they have in common. Diversification spreads exposure; it cannot guarantee a gain.",
    "TMKT representa un fondo amplio de acciones y SBD un fondo de bonos. Ninguno es una acción de una sola empresa. Tener varias empresas similares aún te expone a lo que tienen en común. Diversificar reparte el riesgo; no garantiza ganancias.",
  ],
  [
    "Practice",
    "Práctica",
    "Read your first trade",
    "Interpreta tu primera operación",
    "At a practice price of $20, two shares cost $40. Starting with $500, you would have $460 in buying power and a $40 position. The portfolio still totals $500. If the price then moved to $18, the position would be worth $36 and the portfolio $496. Selling at that price turns the position back into cash.",
    "A un precio de práctica de $20, dos acciones cuestan $40. Si empiezas con $500, quedan $460 disponibles y una posición de $40. El portafolio aún vale $500. Si el precio baja a $18, la posición vale $36 y el portafolio $496. Vender a ese precio convierte la posición de nuevo en efectivo.",
    "Try it with the prices on your screen: choose a ticker, enter whole shares, review the cost and confirm a paper order. Advance one market day. Before selling, use the new price to predict your cash balance, then compare your calculation with Recent orders.",
    "Pruébalo con los precios en pantalla: elige un símbolo, indica acciones enteras, revisa el costo y confirma la orden simulada. Avanza un día. Antes de vender, usa el nuevo precio para predecir tu saldo y compara el cálculo con Órdenes recientes.",
  ],
];
export function stockBook(es: boolean) {
  return {
    id: "ff-stock-guide",
    title: es
      ? "Acciones, fondos y tu primera operación"
      : "Stocks, Funds & Your First Trade",
    guide: true,
    sections: sections.map(([en, sp, h, hs, a, as, b, bs]) => ({
      label: es ? sp : en,
      title: es ? hs : h,
      blocks: [
        { kind: "body", text: es ? as : a },
        { kind: "body", text: es ? bs : b },
      ],
    })),
  };
}
