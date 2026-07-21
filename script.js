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
let selectedSlot = { date: 'Ср, 22 июля', time: '10:00' };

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
  selectedSlot = { date: `${day[0]}, ${day[1]} июля`, time: day[2][0] };
  times.querySelectorAll('.time').forEach((button) => button.addEventListener('click', () => {
    times.querySelectorAll('.time').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    selectedSlot.time = button.textContent;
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
function bindServiceButtons(root = document) {
  root.querySelectorAll('.service-more').forEach((button) => button.addEventListener('click', () => {
    const name = button.dataset.service;
    document.querySelector('#dialog-title').textContent = name;
    document.querySelector('#dialog-copy').textContent = serviceCopy[name] || 'Расскажем, что входит в услугу, и сориентируем по стоимости после уточнения задачи.';
    dialog.showModal();
  }));
}
bindServiceButtons();
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.querySelector('.pill').addEventListener('click', () => dialog.close());

document.querySelector('#booking-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  const services = checks.filter((item) => item.checked).map((item) => item.closest('label').innerText.replace(/от\s[\d\s]+₽/, '').trim());
  submit.disabled = true;
  submit.textContent = 'Отправляем…';

  try {
    const result = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: form.elements.name.value,
        phone: form.elements.phone.value,
        brand: brand.options[brand.selectedIndex].text,
        services,
        date: selectedSlot.date,
        time: selectedSlot.time,
        estimate: total.textContent,
      }),
    });
    const data = await result.json();
    if (!result.ok) throw new Error(data.error);
    toast.textContent = 'Заявка отправлена. Мы свяжемся с вами для подтверждения.';
    form.reset(); checks[0].checked = true; updateTotal();
  } catch (error) {
    toast.textContent = error.message || 'Не удалось отправить заявку. Попробуйте ещё раз.';
  } finally {
    toast.classList.add('show');
    submit.disabled = false;
    submit.innerHTML = 'Оставить заявку <span>↗</span>';
    setTimeout(() => toast.classList.remove('show'), 5000);
  }
});

const escapeHtml = (value = '') => String(value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);

async function loadSanityContent() {
  try {
    const response = await fetch('/api/content');
    if (!response.ok) return;
    const { settings, services, gallery } = await response.json();

    if (settings) {
      const heroKicker = document.querySelector('.hero-copy .eyebrow');
      const heroTitle = document.querySelector('.hero-copy h1');
      const heroText = document.querySelector('.hero-text');
      const contactDetails = document.querySelector('.contact-details p');
      if (settings.address) {
        heroKicker.innerHTML = `<span></span> Автосервис в Москве · ${escapeHtml(settings.address)}`;
        contactDetails.innerHTML = `${escapeHtml(settings.address)}<br>${escapeHtml(settings.schedule || '')}`;
      }
      if (settings.heroTitle || settings.heroAccent) {
        const isLegacyBrokenTitle = settings.heroTitle === 'Тяга, которая' && settings.heroAccent === 'держит курс';
        heroTitle.innerHTML = isLegacyBrokenTitle
          ? 'Тяга — когда<br>автомобиль в <em>надёжных</em> руках.'
          : `${escapeHtml(settings.heroTitle || 'Автомобиль')}<br>в <em>${escapeHtml(settings.heroAccent || 'надёжных')}</em> руках.`;
      }
      if (settings.heroText) heroText.textContent = settings.heroText;
      document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
        if (settings.phone) { link.href = `tel:${settings.phone.replace(/[^+\d]/g, '')}`; link.textContent = settings.phone; }
      });
      document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
        if (settings.email) { link.href = `mailto:${settings.email}`; link.textContent = settings.email; }
      });
    }

    if (services?.length) {
      const grid = document.querySelector('#services .service-grid');
      grid.innerHTML = services.map((service, index) => `<article class="service-card"><span>${String(index + 1).padStart(2, '0')}</span><div class="service-icon">${['◉', '⌁', '↻', '✦'][index % 4]}</div><h3>${escapeHtml(service.title)}</h3><p>${escapeHtml(service.description || '')}</p><button class="service-more" data-service="${escapeHtml(service.title)}">Подробнее <b>↗</b></button></article>`).join('');
      bindServiceButtons(grid);
    }

    if (gallery?.length) {
      const grid = document.querySelector('.gallery-grid');
      grid.innerHTML = gallery.map((item, index) => `<figure class="${index === 0 ? 'gallery-main' : ''}"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}"><figcaption><span>${escapeHtml(item.title)}</span><b>${escapeHtml(item.subtitle || '')}</b></figcaption></figure>`).join('');
    }
  } catch (error) {
    console.warn('Sanity content unavailable', error);
  }
}

loadSanityContent();
