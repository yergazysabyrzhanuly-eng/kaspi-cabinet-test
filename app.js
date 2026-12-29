// Демо на вымышленных данных. Правило как в сервисе: местная доставка сама попадает в колонку «Заказы».
const $ = (id) => document.getElementById(id);
const KINDS = { local: "Местная", region: "По региону", pickup: "Самовывоз" };
const COLUMNS = ["Заказы", "30.12", "31.12"];
const money = (value) => `${value.toLocaleString("ru-RU")} ₸`;

const orders = [
  { product: "Чай чёрный, 100 пакетиков", address: "ул. Примерная, 12", client: "Клиент А", sum: 2490, kind: "local", column: 1 },
  { product: "Кофе в зёрнах, 1 кг", address: "Самовывоз", client: "Клиент Б", sum: 8900, kind: "pickup" },
  { product: "Набор кружек, 4 шт", address: "ул. Образцовая, 7", client: "Клиент В", sum: 5600, kind: "local", column: 0 },
];
const incoming = [
  { product: "Френч-пресс, 800 мл", address: "ул. Условная, 3", client: "Клиент Г", sum: 6200, kind: "local" },
  { product: "Кофе в зёрнах, 1 кг", address: "Другой город", client: "Клиент Д", sum: 8900, kind: "region" },
  { product: "Сироп карамельный, 1 л", address: "ул. Примерная, 40", client: "Клиент Е", sum: 3100, kind: "local" },
  { product: "Чай зелёный, 200 г", address: "Самовывоз", client: "Клиент Ж", sum: 2700, kind: "pickup" },
];

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function draw(fresh) {
  const type = $("type").value;
  const shown = orders.filter((order) => !type || order.kind === type);
  $("orders").replaceChildren(...shown.map((order) => {
    const item = el("li", "", order === fresh ? "fresh" : "");
    item.append(el("b", order.product), el("span", money(order.sum), "sum"),
      el("span", `${order.address}, ${order.client}`), el("span", KINDS[order.kind], `kind ${order.kind}`));
    return item;
  }));
  if (!shown.length) $("orders").append(el("li", "Заказов пока нет", "empty"));

  $("columns").replaceChildren(...COLUMNS.map((name, index) => {
    const column = el("div", "", "column");
    const tasks = orders.filter((order) => order.column === index);
    column.append(el("h4", `${name}, ${tasks.length}`));
    for (const order of tasks) {
      const task = el("div", "", order === fresh ? "task fresh" : "task");
      task.append(el("i", "Kaspi"), el("div", `${order.address}: ${order.product}, ${money(order.sum)}`));
      if (index < COLUMNS.length - 1) {
        const move = el("button", `Перенести на ${COLUMNS[index + 1]}`);
        move.type = "button";
        move.addEventListener("click", () => { order.column += 1; draw(); });
        task.append(move);
      }
      column.append(task);
    }
    if (!tasks.length) column.append(el("p", "Карточек нет", "empty"));
    return column;
  }));
}

$("type").addEventListener("change", () => draw());
$("add").addEventListener("click", () => {
  const order = incoming.shift();
  if (order.kind === "local") order.column = 0;
  orders.unshift(order);
  $("type").value = "";
  $("event").textContent = order.kind === "local"
    ? `${order.product}: местная доставка, карточка создана в колонке «Заказы».`
    : `${order.product}: ${KINDS[order.kind].toLowerCase()}, на доску не попадает.`;
  if (!incoming.length) { $("add").disabled = true; $("add").textContent = "Новых заказов нет"; }
  draw(order);
});

const SALES = [["Кофе в зёрнах, 1 кг", 21, 8900], ["Френч-пресс, 800 мл", 14, 6200], ["Набор кружек, 4 шт", 11, 5600],
  ["Чай чёрный, 100 пакетиков", 24, 2490], ["Сироп карамельный, 1 л", 9, 3100], ["Чай зелёный, 200 г", 8, 2700], ["Фильтры бумажные", 12, 900]];

function pareto(by) {
  const rows = SALES.map(([name, count, price]) => ({ name, value: by === "sum" ? count * price : count })).sort((a, b) => b.value - a.value);
  const all = rows.reduce((total, row) => total + row.value, 0);
  let running = 0, key = 0;
  $("pareto").replaceChildren(...rows.map((row) => {
    const isKey = running / all < 0.8;
    running += row.value;
    key += isKey;
    const line = el("div", "", isKey ? "key" : "");
    const track = el("span", "", "track"), fill = el("span", "", "fill");
    fill.style.width = `${row.value / rows[0].value * 100}%`;
    track.append(fill);
    line.append(el("b", row.name), track, el("span", by === "sum" ? money(row.value) : `${row.value} шт`, "value"),
      el("span", `всего ${Math.round(running / all * 100)}%`, "total"));
    return line;
  }));
  $("pareto-text").textContent = `${key} из ${rows.length} товаров дают 80% ${by === "sum" ? "выручки" : "проданных штук"}. Они выделены цветом.`;
  for (const button of document.querySelectorAll("[data-by]")) button.setAttribute("aria-pressed", button.dataset.by === by);
}
for (const button of document.querySelectorAll("[data-by]")) button.addEventListener("click", () => pareto(button.dataset.by));

draw();
pareto("sum");
