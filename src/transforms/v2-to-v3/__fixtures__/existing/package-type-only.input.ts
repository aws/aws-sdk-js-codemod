import S3 from "aws-sdk/clients/s3";
import type { S3ClientConfig } from "@aws-sdk/client-s3";

const config: S3ClientConfig = {};
const client = new S3(config);
