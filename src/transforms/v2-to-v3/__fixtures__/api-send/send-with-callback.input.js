var CloudWatchLogs = require("aws-sdk/clients/cloudwatchlogs");

var cloudwatchlogs = new CloudWatchLogs();

cloudwatchlogs.putLogEvents({}).send((err, data) => {
  console.log(err, data);
});
