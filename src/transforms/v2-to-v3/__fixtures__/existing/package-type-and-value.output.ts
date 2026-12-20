import type { S3ClientConfig } from "@aws-sdk/client-s3";
import { S3, S3Client } from "@aws-sdk/client-s3";

const config: S3ClientConfig = {};
const client = new S3(config);
const other = new S3Client(config);
