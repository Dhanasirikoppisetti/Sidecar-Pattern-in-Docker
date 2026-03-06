const fs = require("fs");
const axios = require("axios");

const LOG_FILE = "/var/log/app/app.log";
const SERVICE_NAME = process.env.SERVICE_NAME;
const ENVIRONMENT = process.env.ENVIRONMENT;
const AGGREGATOR_URL = process.env.LOG_AGGREGATOR_URL;

let filePosition = 0;

function sendLog(log) {
  const enriched = {
    ...log,
    service_name: SERVICE_NAME,
    environment: ENVIRONMENT,
  };

  axios.post(AGGREGATOR_URL, enriched)
    .then(() => console.log("Sent log:", enriched))
    .catch(err => console.error("Error sending log:", err.message));
}

setInterval(() => {
  if (!fs.existsSync(LOG_FILE)) return;

  const stats = fs.statSync(LOG_FILE);

  if (stats.size > filePosition) {
    const stream = fs.createReadStream(LOG_FILE, {
      start: filePosition,
      end: stats.size,
      encoding: "utf-8",
    });

    let buffer = "";

    stream.on("data", chunk => buffer += chunk);

    stream.on("end", () => {
      filePosition = stats.size;

      const lines = buffer.trim().split("\n");

      lines.forEach(line => {
        if (!line.trim()) return;
        try {
          const parsed = JSON.parse(line);
          sendLog(parsed);
        } catch (err) {
          console.error("Invalid JSON:", err.message);
        }
      });
    });
  }
}, 2000);