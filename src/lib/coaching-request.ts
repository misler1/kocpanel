export const expectations = [
  'Haftalık program ve takip',
  'Deneme analizi ve eksikler',
  'Zaman yönetimi',
  'Motivasyon ve çalışma alışkanlığı',
  'Sınav kaygısıyla baş etme',
  'Diğer konuları görüşmede anlatmak istiyorum',
];

export function parseRequest(body: Record<string, unknown>) {
  const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
  const digits = typeof body.phone === 'string' ? body.phone.replace(/[ ()-]/g, '') : '';
  const phone = digits.replace(/^(?:\+?90|0)?(5\d{9})$/, '0$1');
  const choices = body.expectations;
  if (name.length < 2 || name.length > 80 || !/^05\d{9}$/.test(phone)
    || body.consent !== true || !Array.isArray(choices) || !choices.length
    || choices.length > expectations.length || !choices.every(x => expectations.includes(x))) return null;
  return { name, phone, expectations: expectations.filter(x => choices.includes(x)) };
}
