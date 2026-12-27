import { DynamoDBDocument } from "@aws-sdk/lib-dynamodb";
import { DynamoDB } from "@aws-sdk/client-dynamodb";
const client = DynamoDBDocument.from(new DynamoDB());
function makeOther(DocumentClient: any) { return new DocumentClient(); }
