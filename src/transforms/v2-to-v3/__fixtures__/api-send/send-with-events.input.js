import AWS from "aws-sdk";

const s3 = new AWS.S3();

s3.putObject({ Bucket: "b", Key: "k", Body: "x" })
  .on("error", (e) => console.log(e))
  .send();

const req = s3.getObject({ Bucket: "b", Key: "k" });
req.on("success", (r) => console.log(r)).send();
