/**
 * La regla de dependencias de clean architecture, verificada en cada PR.
 * Las flechas solo apuntan hacia adentro: presentation/infrastructure -> application -> domain.
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: 'domain-es-puro',
      comment: 'El dominio no conoce casos de uso, frameworks, Firebase ni el navegador.',
      severity: 'error',
      from: { path: '^packages/core/src/domain/', pathNot: '\\.test\\.ts$' },
      to: { pathNot: '^packages/core/src/domain/' },
    },
    {
      name: 'application-solo-usa-domain',
      comment: 'Los casos de uso dependen de contratos propios, nunca de librerías externas.',
      severity: 'error',
      from: { path: '^packages/core/src/application/', pathNot: '\\.test\\.ts$' },
      to: { pathNot: '^packages/core/src/(application|domain|esquemas)/' },
    },
    {
      name: 'esquemas-solo-usan-domain',
      comment:
        'Los esquemas validan datos de afuera contra el dominio, con zod como única librería.',
      severity: 'error',
      from: { path: '^packages/core/src/esquemas/', pathNot: '\\.test\\.ts$' },
      to: { pathNot: '^(packages/core/src/(esquemas|domain)/|node_modules/zod/)' },
    },
    {
      name: 'core-no-conoce-apps',
      severity: 'error',
      from: { path: '^packages/core/' },
      to: { path: '^apps/' },
    },
    {
      name: 'presentation-no-usa-infrastructure',
      comment: 'La UI recibe la infraestructura inyectada desde main.tsx, no la importa.',
      severity: 'error',
      from: { path: '^apps/[^/]+/src/presentation/' },
      to: { path: '^apps/[^/]+/src/infrastructure/' },
    },
    {
      name: 'mcp-no-usa-web',
      comment: 'El servidor comparte reglas con la app solo a través de core.',
      severity: 'error',
      from: { path: '^apps/mcp/' },
      to: { path: '^apps/web/' },
    },
    {
      name: 'sin-ciclos',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'sin-imports-rotos',
      severity: 'error',
      from: {},
      // `virtual:` son módulos que genera Vite al compilar.
      to: { couldNotResolve: true, pathNot: '^virtual:' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(^|/)dist/' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.base.json' },
    combinedDependencies: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      mainFields: ['module', 'main', 'types'],
    },
  },
};
