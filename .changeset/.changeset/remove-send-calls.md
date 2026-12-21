---
"aws-sdk-js-codemod": patch
---

Remove `.send()` calls on v2 client API requests in the v2-to-v3 transform, the same way `.promise()` calls are already removed.
