import type { JsonElement, JsonNode } from 'test-renderer';

// Test-only helper: walks the native tree returned by `toJSON()` (react-native
// testing-library) and collects nodes by their react-native-svg host type
// (e.g. "RNSVGPath", "RNSVGRect"). Used by the icon tests to assert exact
// path/shape data against Plan.md §8, since react-native-svg elements aren't
// queryable by text/role.

export function findSvgNodes(tree: JsonElement | JsonElement[] | null, type: string): JsonElement[] {
  const found: JsonElement[] = [];

  function walk(node: JsonNode | null | undefined) {
    if (!node || typeof node === 'string') {
      return;
    }
    if (node.type === type) {
      found.push(node);
    }
    (node.children ?? []).forEach(walk);
  }

  if (Array.isArray(tree)) {
    tree.forEach(walk);
  } else {
    walk(tree);
  }

  return found;
}
