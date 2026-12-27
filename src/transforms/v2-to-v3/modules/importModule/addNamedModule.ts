import type { Collection, ImportSpecifier, JSCodeshift } from "jscodeshift";

import { getImportDeclarations } from "../importModule";
import { importSpecifierCompareFn } from "../importSpecifierCompareFn";
import type { ModulesOptions } from "../types";

export const addNamedModule = (
  j: JSCodeshift,
  source: Collection<unknown>,
  options: ModulesOptions
) => {
  const { localName, importedName = localName, packageName } = options;

  const declarations = getImportDeclarations(j, source, packageName).nodes();
  let promoted: ImportSpecifier | undefined;
  for (const declaration of declarations) {
    const specifiers = declaration.specifiers ?? [];
    const existing = specifiers.find(
      (s): s is ImportSpecifier =>
        j.ImportSpecifier.check(s) &&
        s.imported.name === importedName &&
        s.local?.name === localName
    );
    if (!existing) continue;
    if (options.isTypeReference) return;

    // Only promote the requested binding. Other names may have no runtime export.
    if (declaration.importKind === "type") {
      if (specifiers.length === 1) {
        declaration.importKind = "value";
        return;
      }
      // Move the original node so comments stay attached to the binding.
      promoted = existing;
      specifiers.splice(specifiers.indexOf(existing), 1);
      break;
    }
    if ("importKind" in existing && existing.importKind === "type") {
      existing.importKind = "value";
    }
    return;
  }

  const specifier =
    promoted ?? j.importSpecifier(j.identifier(importedName), j.identifier(localName));
  const target = declarations.find(({ importKind, specifiers }) => {
    if (importKind === "type") {
      return options.isTypeReference && specifiers?.every((s) => j.ImportSpecifier.check(s));
    }
    return !specifiers?.some((s) => j.ImportNamespaceSpecifier.check(s));
  });
  if (target?.specifiers) {
    target.specifiers.push(specifier);
    target.specifiers.sort(importSpecifierCompareFn);
    return;
  }

  // Build a new import declaration.
  const v3ImportDeclaration = j.importDeclaration([specifier], j.stringLiteral(packageName));

  const v2importDeclarations = getImportDeclarations(j, source);

  if (v2importDeclarations.size()) {
    // Insert it after the last import declaration.
    v2importDeclarations.at(0).insertAfter(v3ImportDeclaration);
    return;
  }

  // Insert it at the top of the document.
  source.get().node.program.body.unshift(v3ImportDeclaration);
};
