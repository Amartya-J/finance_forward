const features = [
  { kicker: "BUILD THE KNOW-HOW", title: "Learn at your pace.", description: "Explore bite-sized lessons on budgeting, saving, and everyday money choices." },
  { kicker: "TEST AN IDEA", title: "See what you could build.", description: "Use the practice business space to think through a small idea before taking a real-world step." },
  { kicker: "PRACTICE FIRST", title: "Invest without the stakes.", description: "Try a sample portfolio and learn how choices can change over time. The demo uses pretend money." },
];
const items = [...document.querySelectorAll(".rack-item")];
const count = document.getElementById("rack-count");
const number = document.getElementById("feature-number");
const kicker = document.getElementById("feature-kicker");
const title = document.getElementById("feature-title");
const description = document.getElementById("feature-description");
const progress = document.getElementById("rack-progress-fill");
let selected = 0;
function selectFeature(index) {
  selected = (index + features.length) % features.length;
  items.forEach((item, i) => { item.classList.toggle("selected", i === selected); item.setAttribute("aria-pressed", String(i === selected)); });
  const feature = features[selected];
  count.textContent = number.textContent = `0${selected + 1} / 03`;
  kicker.textContent = feature.kicker;
  title.textContent = feature.title;
  description.textContent = feature.description;
  progress.style.width = `${((selected + 1) / features.length) * 100}%`;
  items[selected].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
}
items.forEach((item, i) => item.addEventListener("click", () => selectFeature(i)));
document.getElementById("prev-card")?.addEventListener("click", () => selectFeature(selected - 1));
document.getElementById("next-card")?.addEventListener("click", () => selectFeature(selected + 1));
