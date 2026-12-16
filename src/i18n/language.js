export function resolveLanguage(value) {
  return /^tr(?:-|$)/i.test(value || '') ? 'tr' : 'en';
}
