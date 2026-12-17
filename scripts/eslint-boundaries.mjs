import path from 'node:path';

const publicEntry =
  /^(?:index|server)(?:\.[cm]?[jt]sx?)?$|^contracts(?:\/index(?:\.[cm]?[jt]sx?)?)?$/;
const rule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      serverImport: 'Client components cannot import server-only entry points or infrastructure.',
      privateImport: 'Import {{module}} through its public index, server or contracts entry point.',
    },
  },
  create(context) {
    const isClient = context.sourceCode.ast.body.some(
      (node) => node.type === 'ExpressionStatement' && node.directive === 'use client',
    );
    const filename = context.filename.replaceAll('\\', '/');
    const ownModule = filename.match(/\/src\/modules\/([^/]+)\//)?.[1];
    function check(node, source) {
      if (typeof source !== 'string') return;
      const resolved = source.startsWith('@/')
        ? `/src/${source.slice(2)}`
        : source.startsWith('.')
          ? path.resolve(path.dirname(filename), source).replaceAll('\\', '/')
          : '';
      if (
        isClient &&
        (/\/src\/(?:db|server)\//.test(resolved) || /\/server(?:\.[cm]?[jt]sx?)?$/.test(resolved))
      ) {
        context.report({ node, messageId: 'serverImport' });
        return;
      }
      const target = resolved.match(/\/src\/modules\/([^/]+)(?:\/(.*))?$/);
      if (!target || target[1] === ownModule) return;
      if (target[2] && !publicEntry.test(target[2])) {
        context.report({ node, messageId: 'privateImport', data: { module: target[1] } });
      }
    }
    return {
      ImportDeclaration: (node) => check(node, node.source.value),
      ExportNamedDeclaration: (node) => node.source && check(node, node.source.value),
      ExportAllDeclaration: (node) => check(node, node.source.value),
      ImportExpression: (node) => check(node, node.source.value),
      CallExpression: (node) => {
        if (node.callee.type === 'Identifier' && node.callee.name === 'require') {
          check(node, node.arguments[0]?.value);
        }
      },
    };
  },
};
const plugin = { rules: { 'public-modules': rule } };
export default plugin;
