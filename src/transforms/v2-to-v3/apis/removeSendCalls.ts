import type { Collection, Identifier, JSCodeshift } from "jscodeshift";

import type { ClientIdentifier } from "../types";
import { removeSendForCallExpression } from "./removeSendForCallExpression";

export interface RemoveSendCallsOptions {
  v2GlobalName?: string;
  v2ClientName: string;
  v2ClientLocalName: string;
  clientIdentifiers: ClientIdentifier[];
}

import type { ASTPath, CallExpression } from "jscodeshift";

const removeSendIfNoArguments = (j: JSCodeshift, callExpression: ASTPath<CallExpression>) => {
  if (callExpression.value.arguments.length > 0) {
    // v3 client API calls do not accept a callback, so the call cannot be rewritten automatically.
    const comments = callExpression.node.comments || [];
    comments.push(j.commentLine(" The `.send()` call with a callback has no v3 equivalent."));
    comments.push(j.commentLine(" Use the returned promise instead, and remove this comment."));
    callExpression.node.comments = comments;
    return;
  }
  removeSendForCallExpression(j, callExpression);
};

// Removes .send() from client API calls, as v3 client API calls return a promise.
export const removeSendCalls = (
  j: JSCodeshift,
  source: Collection<unknown>,
  { v2GlobalName, v2ClientName, v2ClientLocalName, clientIdentifiers }: RemoveSendCallsOptions
): void => {
  // Remove .send() for API calls from client creation from global name.
  if (v2GlobalName) {
    source
      .find(j.CallExpression, {
        callee: {
          type: "MemberExpression",
          object: {
            type: "CallExpression",
            callee: {
              type: "MemberExpression",
              object: {
                type: "NewExpression",
                callee: {
                  type: "MemberExpression",
                  object: { type: "Identifier", name: v2GlobalName },
                  property: { type: "Identifier", name: v2ClientName },
                },
              },
            },
          },
          property: { type: "Identifier", name: "send" },
        },
      })
      .forEach((callExpression) => {
        removeSendIfNoArguments(j, callExpression);
      });
  }

  // Remove .send() for API calls client creation from local name.
  source
    .find(j.CallExpression, {
      callee: {
        type: "MemberExpression",
        object: {
          type: "CallExpression",
          callee: {
            type: "MemberExpression",
            object: {
              type: "NewExpression",
              callee: { type: "Identifier", name: v2ClientLocalName },
            },
          },
        },
        property: { type: "Identifier", name: "send" },
      },
    })
    .forEach((callExpression) => {
      removeSendForCallExpression(j, callExpression);
    });

  for (const clientId of clientIdentifiers) {
    // Remove .send() from client API calls.
    source
      .find(j.CallExpression, {
        callee: {
          type: "MemberExpression",
          object: {
            type: "CallExpression",
            callee: {
              type: "MemberExpression",
              object: clientId,
            },
          },
          property: { type: "Identifier", name: "send" },
        },
      })
      .forEach((callExpression) => {
        removeSendIfNoArguments(j, callExpression);
      });

    // Remove .send() from client API request stored in a variable.
    source
      .find(j.VariableDeclarator, {
        id: { type: "Identifier" },
        init: {
          type: "CallExpression",
          callee: {
            type: "MemberExpression",
            object: clientId,
          },
        },
      })
      .forEach((variableDeclarator) => {
        source
          .find(j.CallExpression, {
            callee: {
              type: "MemberExpression",
              object: {
                type: "Identifier",
                name: (variableDeclarator.value.id as Identifier).name,
              },
              property: { type: "Identifier", name: "send" },
            },
          })
          .forEach((callExpression) => {
            removeSendForCallExpression(j, callExpression);
          });
      });
  }
};
