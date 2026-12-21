import AWS from "aws-sdk";

const client = new AWS.DynamoDB();

const listTablesRequest = client.listTables();
await listTablesRequest.promise();
