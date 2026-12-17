import { RuleTester } from 'eslint';
import boundaries from '../scripts/eslint-boundaries.mjs';

const tester = new RuleTester({ languageOptions: { ecmaVersion: 2022, sourceType: 'module' } });
const filename = '/project/src/modules/families/server.js';
const errors = [{ messageId: 'privateImport' }];
tester.run('public module boundaries', boundaries.rules['public-modules'], {
  valid: [
    { filename, code: "import x from '@/modules/children';" },
    { filename, code: "import x from '@/modules/children/contracts';" },
    { filename, code: "import x from '../children/server';" },
    { filename, code: "import x from './infrastructure/private';" },
    { filename: '/project/src/app/page.js', code: "import x from '@/modules/families/index';" },
  ],
  invalid: [
    {
      filename: '/project/src/app/client.js',
      code: "'use client'; import x from '@/modules/identity/server';",
      errors: [{ messageId: 'serverImport' }],
    },
    {
      filename: '/project/src/app/client.js',
      code: "'use client'; import x from '@/server/runtime';",
      errors: [{ messageId: 'serverImport' }],
    },
    {
      filename: '/project/src/app/client.js',
      code: "'use client'; import x from '../db/transaction';",
      errors: [{ messageId: 'serverImport' }],
    },
    { filename, code: "import x from '@/modules/children/infrastructure/private';", errors },
    { filename, code: "import x from '../children/infrastructure/private';", errors },
    { filename, code: "export * from '../children/domain/rules';", errors },
    { filename, code: "export { x } from '@/modules/children/ui/card';", errors },
    { filename, code: "const x = import('@/modules/children/infrastructure/private');", errors },
    { filename, code: "const x = require('@/modules/children/domain/rules');", errors },
    {
      filename: '/project/src/app/page.js',
      code: "import x from '@/modules/families/domain/private';",
      errors,
    },
  ],
});
