import DynamoDB, { DocumentClient as DC, PutItemInput } from "aws-sdk/clients/dynamodb";
const client = new DC({ service: new DynamoDB() });
const input: PutItemInput = { TableName: "TABLE_NAME" };
