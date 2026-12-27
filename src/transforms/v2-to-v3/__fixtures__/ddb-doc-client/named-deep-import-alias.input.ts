import { DocumentClient as DC } from "aws-sdk/clients/dynamodb";
const client: DC = new DC({ convertEmptyValues: true, wrapNumbers: true });
const input: DC.ScanInput = { TableName: "TABLE_NAME" };
const result: DC.ScanOutput = await client.scan(input).promise();
