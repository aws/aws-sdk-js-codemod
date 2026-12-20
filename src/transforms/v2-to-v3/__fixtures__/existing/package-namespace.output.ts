import { S3 } from "@aws-sdk/client-s3";
import * as storage from "@aws-sdk/client-s3";

const client = new S3();
const other = new storage.S3Client({});
