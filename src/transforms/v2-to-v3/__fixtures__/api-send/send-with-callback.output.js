const { CloudWatchLogs } = require("@aws-sdk/client-cloudwatch-logs");

var cloudwatchlogs = new CloudWatchLogs();

// The `.send()` call with a callback has no v3 equivalent.
// Use the returned promise instead, and remove this comment.
cloudwatchlogs.putLogEvents({}).send((err, data) => {
  console.log(err, data);
});
