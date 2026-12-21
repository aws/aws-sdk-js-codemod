const { CloudWatchLogs } = require("@aws-sdk/client-cloudwatch-logs");

var cloudwatchlogs = new CloudWatchLogs();

cloudwatchlogs.putLogEvents({});
