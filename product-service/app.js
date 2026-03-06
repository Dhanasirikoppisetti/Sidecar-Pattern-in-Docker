const express = require("express");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3002;
const LOG_FILE = "/var/log/app/app.log";

let requestCount = 0;

fs.mkdirSync("/var/log/app", { recursive: true });

function log(level, message) {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
  };
  fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + "\n");
}

app.get("/health", (req, res) => res.status(200).send("OK"));

app.get("/", (req, res) => {
  requestCount++;
  log("info", "Product service root accessed");
  res.send("Product Service Running");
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
  console.log(`Product service running on port ${PORT}`);
});