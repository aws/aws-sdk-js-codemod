import { S3 } from "@aws-sdk/client-s3";

const s3 = new S3();

// This `.send()` is chained on request event handlers, which v3 client API calls do not have.
// Please rewrite this call by hand, and remove this comment.
s3.putObject({ Bucket: "b", Key: "k", Body: "x" })
  .on("error", (e) => console.log(e))
  .send();

const req = s3.getObject({ Bucket: "b", Key: "k" });
// This `.send()` is chained on request event handlers, which v3 client API calls do not have.
// Please rewrite this call by hand, and remove this comment.
req.on("success", (r) => console.log(r)).send();
