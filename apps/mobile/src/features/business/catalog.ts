export const days = [
  {
    icon: "☀",
    weather: ["Sunny", "Soleado"],
    event: ["Lunch rush", "Hora del almuerzo"],
    detail: [
      "Office workers will cross the square at noon.",
      "Los trabajadores cruzarán la plaza al mediodía.",
    ],
    factor: 1.18,
    bonus: 5,
  },
  {
    icon: "☁",
    weather: ["Cloudy", "Nublado"],
    event: ["Quiet morning", "Mañana tranquila"],
    detail: [
      "Fewer people are out. A good sign could help.",
      "Hay menos gente afuera. Un buen anuncio podría ayudar.",
    ],
    factor: 0.77,
    bonus: -2,
  },
  {
    icon: "☀",
    weather: ["Very hot", "Muy caluroso"],
    event: ["Heat wave", "Ola de calor"],
    detail: [
      "Cold drinks are on everyone's mind.",
      "Todos quieren una bebida fría.",
    ],
    factor: 1.46,
    bonus: 7,
  },
  {
    icon: "✦",
    weather: ["Warm", "Cálido"],
    event: ["Street fair", "Feria callejera"],
    detail: [
      "The square is busy with families today.",
      "La plaza está llena de familias hoy.",
    ],
    factor: 1.1,
    bonus: 9,
  },
  {
    icon: "☂",
    weather: ["Rainy", "Lluvioso"],
    event: ["Passing showers", "Lluvias pasajeras"],
    detail: [
      "People may hurry past your stand.",
      "La gente puede pasar de largo rápidamente.",
    ],
    factor: 0.63,
    bonus: -3,
  },
  {
    icon: "☀",
    weather: ["Sunny", "Soleado"],
    event: ["After-school crowd", "Salida de la escuela"],
    detail: [
      "Students are looking for an afternoon treat.",
      "Los estudiantes buscan algo rico por la tarde.",
    ],
    factor: 1.22,
    bonus: 6,
  },
  {
    icon: "✦",
    weather: ["Very hot", "Muy caluroso"],
    event: ["Finale festival", "Festival final"],
    detail: [
      "Your biggest chance to finish strong.",
      "Tu mejor oportunidad para terminar con fuerza.",
    ],
    factor: 1.4,
    bonus: 12,
  },
];
export const recipes = {
  classic: {
    name: ["Classic", "Clásica"],
    note: ["A familiar favorite", "La favorita de siempre"],
    cost: 0.72,
    icon: "✺",
  },
  sweet: {
    name: ["Sweet", "Dulce"],
    note: ["Great with families", "Ideal para familias"],
    cost: 0.88,
    icon: "♥",
  },
  tart: {
    name: ["Tart", "Ácida"],
    note: ["Made for hot days", "Ideal para días calurosos"],
    cost: 0.68,
    icon: "✧",
  },
};
