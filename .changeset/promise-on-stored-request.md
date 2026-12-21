---
"aws-sdk-js-codemod": patch
---

Do not crash when `.promise()` is called on a request stored in a variable. The transform now replaces the `.promise()` call with the stored request.
