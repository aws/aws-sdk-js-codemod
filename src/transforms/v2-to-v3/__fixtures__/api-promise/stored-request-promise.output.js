import { DynamoDB } from "@aws-sdk/client-dynamodb";

const client = new DynamoDB();

const listTablesRequest = client.listTables();
await listTablesRequest;
