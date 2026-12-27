import type { ASTPath, Collection, Identifier, JSCodeshift } from "jscodeshift";

import { DOCUMENT_CLIENT, DYNAMODB, PACKAGE_NAME } from "../config";
import { getClientDeepImportPath } from "../utils";
import { getImportDeclarations, getImportSpecifiers } from "./importModule";

// Reuse the existing DynamoDB.DocumentClient transformation for named deep imports.
export const normalizeDocumentClientImport = (j: JSCodeshift, source: Collection<unknown>) => {
  const deepImportPath = getClientDeepImportPath(DYNAMODB);
  const declarations = getImportDeclarations(j, source, deepImportPath);
  if (declarations.size() === 0) return;

  const deepImport = getImportSpecifiers(j, source, deepImportPath).find(
    (specifier) => !specifier.importedName
  );
  const rootImport = getImportSpecifiers(j, source, PACKAGE_NAME).find(
    (specifier) => specifier.importedName === DYNAMODB
  );
  const existingImport = deepImport ?? rootImport;
  let clientName = existingImport?.localName ?? DYNAMODB;
  if (!existingImport) {
    // Avoid introducing a binding that conflicts with an existing identifier.
    let suffix = 0;
    while (source.find(j.Identifier, { name: clientName }).size() > 0) {
      clientName = `${DYNAMODB}Client${++suffix}`;
    }
  }
  let hasClientImport = Boolean(existingImport);

  declarations.forEach((declaration) => {
    for (const specifier of [...(declaration.node.specifiers ?? [])]) {
      if (specifier.type !== "ImportSpecifier" || specifier.imported.name !== DOCUMENT_CLIENT) {
        continue;
      }

      const localName = specifier.local?.name ?? DOCUMENT_CLIENT;
      if (typeof localName !== "string") continue;
      const references: { path: ASTPath<Identifier>; isType: boolean }[] = [];
      let supported = true;
      source.find(j.Identifier, { name: localName }).forEach((path) => {
        const parent = path.parent.node;
        if (j.ImportSpecifier.check(parent) || path.scope.lookup(localName) !== declaration.scope) {
          return;
        }

        // Property names are not references to the imported binding.
        if (
          (j.MemberExpression.check(parent) && path.name === "property" && !parent.computed) ||
          ((j.ObjectProperty.check(parent) || j.Property.check(parent)) &&
            path.name === "key" &&
            !parent.computed &&
            !parent.shorthand)
        ) {
          return;
        }

        if (existingImport && path.scope.lookup(clientName) !== declaration.scope) {
          supported = false;
        } else if (j.NewExpression.check(parent) && path.name === "callee") {
          references.push({ path, isType: false });
        } else if (
          (j.TSTypeReference.check(parent) && path.name === "typeName") ||
          (j.TSQualifiedName.check(parent) &&
            path.name === "left" &&
            j.TSTypeReference.check(path.parent.parent.node))
        ) {
          references.push({ path, isType: true });
        } else {
          // Do not partially rewrite a binding used in an unsupported context.
          supported = false;
        }
      });

      if (!supported || references.length === 0) {
        continue;
      }

      for (const { path, isType } of references) {
        const object = j.identifier(clientName);
        const property = j.identifier(DOCUMENT_CLIENT);
        path.replace(
          isType ? j.tsQualifiedName(object, property) : j.memberExpression(object, property)
        );
      }

      declaration.node.specifiers = (declaration.node.specifiers ?? []).filter(
        (item) => item !== specifier
      );
      if (!hasClientImport) {
        declaration.node.specifiers.unshift(j.importDefaultSpecifier(j.identifier(clientName)));
        // The synthetic binding is consumed by subsequent transformation steps.
        declaration.node.importKind = "value";
        hasClientImport = true;
      }
    }
  });
};
