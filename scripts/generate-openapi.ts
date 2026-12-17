import { z } from 'zod';
import { writeFile } from 'node:fs/promises';
import { familyInput } from '../src/modules/families/contracts';
import { childInput } from '../src/modules/children/contracts';
async function main() {
  const mutation = (name: string) => ({
    post: {
      security: [{ parentCookie: [] }],
      parameters: [
        {
          in: 'header',
          name: 'Idempotency-Key',
          required: true,
          schema: { type: 'string', minLength: 8, maxLength: 128, pattern: '^[A-Za-z0-9._:-]+$' },
        },
      ],
      requestBody: {
        required: true,
        content: { 'application/json': { schema: { $ref: `#/components/schemas/${name}` } } },
      },
      responses: {
        '201': { description: 'Created or idempotent replay; data.id UUID' },
        '401': { description: 'Verified parent required' },
        '403': { description: 'Trusted origin required' },
        '409': { description: 'State, quota or idempotency conflict' },
        '413': { description: 'JSON body exceeds 64 KiB' },
        '422': { description: 'Strict DTO validation failed' },
        '503': { description: 'Local/test platform not configured' },
      },
    },
  });
  const document = {
    openapi: '3.1.0',
    info: { title: 'Ruqio local foundation API', version: '0.1.0' },
    servers: [{ url: 'http://127.0.0.1:3000/api/v1' }],
    paths: { '/families': mutation('FamilyInput'), '/children': mutation('ChildInput') },
    components: {
      securitySchemes: {
        parentCookie: { type: 'apiKey', in: 'cookie', name: 'better-auth.session_token' },
      },
      schemas: { FamilyInput: z.toJSONSchema(familyInput), ChildInput: z.toJSONSchema(childInput) },
    },
  };
  await writeFile('docs/api-foundation.openapi.json', JSON.stringify(document, null, 2) + '\n');
}
void main();
