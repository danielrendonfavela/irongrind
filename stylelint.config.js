/** Fuera de tokens.css no se escriben colores ni medidas sueltas: solo var(--token). */
const MEDIDAS = ['font-size', 'padding', 'margin', 'gap', 'border-radius', 'line-height'];

export default {
  extends: ['stylelint-config-standard'],
  ignoreFiles: ['**/dist/**'],
  rules: {
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': [
      'rgb',
      'rgba',
      'hsl',
      'hsla',
      'oklch',
      'linear-gradient',
      'radial-gradient',
    ],
    'declaration-property-unit-disallowed-list': Object.fromEntries(
      MEDIDAS.map((p) => [`/^${p}/`, ['px', 'rem', 'em']]),
    ),
    'property-disallowed-list': ['box-shadow', 'backdrop-filter', 'text-shadow'],
    'selector-class-pattern': '^[a-z][a-zA-Z0-9]*$',
  },
  overrides: [
    {
      files: ['**/styles/tokens.css'],
      rules: {
        'color-no-hex': null,
        'custom-property-empty-line-before': null,
        'declaration-property-unit-disallowed-list': null,
      },
    },
  ],
};
