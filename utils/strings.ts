const ruPluralRules = new Intl.PluralRules('ru-RU');

export function pluralize(count: number, forms: [string, string, string]): string {
  const category = ruPluralRules.select(Math.abs(count));

  switch (category) {
    case 'one':
      return forms[0];
    case 'few':
      return forms[1];
    default:
      return forms[2];
  }
}
