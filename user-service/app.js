const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3001;
const LOG_FILE = "/var/log/app/app.log";

let requestCount = 0;

// Ensure log directory exists
fs.mkdirSync("/var/log/app", { recursive: true });

// Logging function
function log(level, message) {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
  };
  fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + "\n");
}

// Routes
app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

app.get("/", (req, res) => {
  requestCount++;
  log("info", "User service root accessed");
  res.send("User Service Running");
});

app.get("/metrics", (req, res) => {
  res.set("Content-Type", "text/plain");
  res.send(`
# HELP http_requests_total Total HTTP requests
# TYPE http_requests_total counter
http_requests_total ${requestCount}
`);
});

app.listen(PORT, () => {
  console.log(`User service running on port ${PORT}`);
});