const express = require("express");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 9100;
const TARGET = process.env.TARGET_URL;
const SERVICE_NAME = process.env.SERVICE_NAME;
const ENVIRONMENT = process.env.ENVIRONMENT;

let enrichedMetrics = "";

async function scrape() {
  try {
    const res = await axios.get(TARGET);
    const lines = res.data.split("\n");

    enrichedMetrics = lines
      .map((line) => {
        if (line.startsWith("#") || line.trim() === "") return line;
        return line.replace(
          /$/,
          `{service_name="${SERVICE_NAME}",environment="${ENVIRONMENT}"}`
        );
      })
      .join("\n");
  } catch (err) {
    console.error("Scrape error:", err.message);
  }
}

setInterval(scrape, 15000);

app.get("/health", (req, res) => res.send("OK"));

app.get("/metrics", (req, res) => {
  res.set("Content-Type", "text/plain");
  res.send(enrichedMetrics);
});

app.listen(PORT, () => {
  console.log("Metrics sidecar running");
});