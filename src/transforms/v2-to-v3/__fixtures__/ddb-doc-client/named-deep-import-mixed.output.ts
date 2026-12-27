import { DynamoDBDocument } from "@aws-sdk/lib-dynamodb";
import { DynamoDB, PutItemCommandInput } from "@aws-sdk/client-dynamodb";
const client = DynamoDBDocument.from(new DynamoDB());
const input: PutItemCommandInput = { TableName: "TABLE_NAME" };
