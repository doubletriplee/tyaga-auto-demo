export const schemaTypes = [
  { name: 'siteSettings', title: 'Настройки сайта', type: 'document', fields: [
    { name: 'heroKicker', title: 'Надзаголовок первого экрана', type: 'string' },
    { name: 'heroTitle', title: 'Главный заголовок', type: 'string' },
    { name: 'heroAccent', title: 'Акцент в заголовке', type: 'string' },
    { name: 'heroText', title: 'Текст первого экрана', type: 'text', rows: 3 },
    { name: 'address', title: 'Адрес', type: 'string' },
    { name: 'schedule', title: 'Режим работы', type: 'string' },
    { name: 'phone', title: 'Телефон', type: 'string' },
    { name: 'email', title: 'Почта', type: 'string' },
  ] },
  { name: 'service', title: 'Услуга', type: 'document', fields: [
    { name: 'title', title: 'Название', type: 'string', validation: (Rule) => Rule.required() },
    { name: 'description', title: 'Описание', type: 'text', rows: 3 },
    { name: 'order', title: 'Порядок', type: 'number', initialValue: 10 },
  ] },
  { name: 'galleryItem', title: 'Работа в галерее', type: 'document', fields: [
    { name: 'title', title: 'Название', type: 'string', validation: (Rule) => Rule.required() },
    { name: 'subtitle', title: 'Подпись', type: 'string' },
    { name: 'image', title: 'Изображение', type: 'image', options: { hotspot: true }, validation: (Rule) => Rule.required() },
    { name: 'order', title: 'Порядок', type: 'number', initialValue: 10 },
  ] },
];
