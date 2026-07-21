const prices = { diagnostic: 1500, oil: 2000, suspension: 1200, detail: 8000 };
const total = document.querySelector('#total');
const brand = document.querySelector('#brand');
const checks = [...document.querySelectorAll('input[name="service"]')];
const days = document.querySelector('#days');
const times = document.querySelector('#times');
const selectedDay = document.querySelector('#selected-day');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const dialog = document.querySelector('#service-dialog');
const toast = document.querySelector('#toast');

function updateTotal() {
  const base = checks.filter((item) => item.checked).reduce((sum, item) => sum + prices[item.value], 0);
  const amount = Math.round(base * Number(brand.value));
  total.textContent = amount ? `от ${amount.toLocaleString('ru-RU')} ₽` : 'Выберите услуги';
}
checks.forEach((item) => item.addEventListener('change', updateTotal));
brand.addEventListener('change', updateTotal);

const availability = [
  ['Ср', '22', ['10:00', '12:30', '16:00']],
  ['Чт', '23', ['09:30', '11:00', '14:30', '18:00']],
  ['Пт', '24', ['10:00', '13:00', '15:30']],
  ['Сб', '25', ['11:00', '12:30', '16:30']],
  ['Вс', '26', ['10:30', '14:00']],
  ['Пн', '27', ['09:00', '11:30', '17:00']],
  ['Вт', '28', ['10:00', '13:30', '18:30']],
  ['Ср', '29', ['09:30', '12:00', '15:00']],
];
function renderTimes(day) {
  selectedDay.textContent = `${day[0]}, ${day[1]} июля`;
  times.innerHTML = day[2].map((time) => `<button type="button" class="time">${time}</button>`).join('');
  times.querySelectorAll('.time').forEach((button) => button.addEventListener('click', () => {
    times.querySelectorAll('.time').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
  }));
}
availability.forEach((day, index) => {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'day';
  button.innerHTML = `<small>${day[0]}</small><strong>${day[1]}</strong>`;
  button.addEventListener('click', () => {
    document.querySelectorAll('.day').forEach((item) => item.classList.remove('active'));
    button.classList.add('active'); renderTimes(day);
  });
  days.append(button);
  if (index === 0) { button.classList.add('active'); renderTimes(day); }
});

menu.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); }));

const serviceCopy = {
  'Диагностика': 'Проверим основные системы автомобиля, найдём причину неисправности и предложим понятный следующий шаг.',
  'Техническое обслуживание': 'Подберём регламентные работы под ваш автомобиль и заменим расходные материалы по согласованию.',
  'Ремонт ходовой': 'Проверим подвеску, тормоза и рулевое управление, чтобы определить необходимый объём работ.',
  'Детейлинг': 'Подберём деликатный уход за кузовом и салоном: от глубокой очистки до защитного покрытия.'
};
document.querySelectorAll('.service-more').forEach((button) => button.addEventListener('click', () => {
  const name = button.dataset.service;
  document.querySelector('#dialog-title').textContent = name;
  document.querySelector('#dialog-copy').textContent = serviceCopy[name];
  dialog.showModal();
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.querySelector('.pill').addEventListener('click', () => dialog.close());

document.querySelector('#booking-form').addEventListener('submit', (event) => {
  event.preventDefault();
  toast.classList.add('show');
  event.currentTarget.reset();
  checks[0].checked = true;
  updateTotal();
  setTimeout(() => toast.classList.remove('show'), 4500);
});
