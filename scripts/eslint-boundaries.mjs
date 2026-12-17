import path from 'node:path';

const publicEntry =
  /^(?:index|server)(?:\.[cm]?[jt]sx?)?$|^contracts(?:\/index(?:\.[cm]?[jt]sx?)?)?$/;
const rule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      privateImport: 'Import {{module}} through its public index, server or contracts entry point.',
    },
  },
  create(context) {
    const filename = context.filename.replaceAll('\\', '/');
    const ownModule = filename.match(/\/src\/modules\/([^/]+)\//)?.[1];
    function check(node, source) {
      if (typeof source !== 'string') return;
      const resolved = source.startsWith('@/')
        ? `/src/${source.slice(2)}`
        : source.startsWith('.')
          ? path.resolve(path.dirname(filename), source).replaceAll('\\', '/')
          : '';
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
