import { DynamoDBDocument } from "@aws-sdk/lib-dynamodb";
import { DynamoDB as DynamoDBClient1 } from "@aws-sdk/client-dynamodb";
const DynamoDB = 42;
const client = DynamoDBDocument.from(new DynamoDBClient1());
