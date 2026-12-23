var CloudWatchLogs = require("aws-sdk/clients/cloudwatchlogs");

var cloudwatchlogs = new CloudWatchLogs();

var Request = cloudwatchlogs.putLogEvents();
Request.send();
