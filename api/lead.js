const telegram = (method, body) => fetch(
  `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`,
  {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  },
);

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

async function resolveChatId() {
  if (process.env.TELEGRAM_CHAT_ID) return process.env.TELEGRAM_CHAT_ID;

  const response = await telegram('getUpdates', { limit: 20 });
  const data = await response.json();
  const update = data.result?.slice().reverse().find((item) => item.message?.chat?.id);
  return update?.message?.chat?.id;
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const { name, phone, brand, services, date, time, estimate } = request.body || {};
  if (!name || !phone || !process.env.TELEGRAM_BOT_TOKEN) {
    return response.status(400).json({ error: 'Недостаточно данных для отправки заявки.' });
  }

  try {
    const chatId = await resolveChatId();
    if (!chatId) {
      return response.status(503).json({ error: 'Откройте бота и отправьте ему команду /start, затем повторите заявку.' });
    }

    const text = [
      '<b>Новая заявка с сайта «Тяга»</b>',
      '',
      `<b>Имя:</b> ${escapeHtml(name)}`,
      `<b>Телефон:</b> ${escapeHtml(phone)}`,
      `<b>Автомобиль:</b> ${escapeHtml(brand || 'Не выбран')}`,
      `<b>Услуги:</b> ${escapeHtml((services || []).join(', ') || 'Не выбраны')}`,
      `<b>Стоимость:</b> ${escapeHtml(estimate || 'Не рассчитана')}`,
      `<b>Запись:</b> ${escapeHtml([date, time].filter(Boolean).join(', ') || 'Время не выбрано')}`,
    ].join('\n');

    const telegramResponse = await telegram('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML' });
    const telegramData = await telegramResponse.json();
    if (!telegramData.ok) throw new Error(telegramData.description || 'Telegram error');

    return response.status(200).json({ ok: true });
  } catch (error) {
    console.error('Lead delivery failed:', error.message);
    return response.status(502).json({ error: 'Не удалось отправить заявку. Попробуйте ещё раз.' });
  }
}
