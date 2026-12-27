import AWS from "aws-sdk";
import type { /* Keep the aggregated client */ S3, S3ClientConfig } from "@aws-sdk/client-s3";

const client = new AWS.S3();
