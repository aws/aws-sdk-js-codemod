import { DynamoDBDocument, ScanCommandInput, ScanCommandOutput } from "@aws-sdk/lib-dynamodb";
import { DynamoDB } from "@aws-sdk/client-dynamodb";
const client: DynamoDBDocument = DynamoDBDocument.from(new DynamoDB(), {
  marshallOptions: {
    convertEmptyValues: true
  },

  unmarshallOptions: {
    wrapNumbers: true
  }
});
const input: ScanCommandInput = { TableName: "TABLE_NAME" };
const result: ScanCommandOutput = await client.scan(input);
