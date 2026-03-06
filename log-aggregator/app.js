const express = require("express");

const app = express();
app.use(express.json());

let logs = [];

app.post("/logs", (req, res) => {
  logs.push(req.body);
  if (logs.length > 10) logs.shift();
  res.status(202).send("Accepted");
});

app.get("/logs", (req, res) => {
  res.json(logs);
});

app.get("/health", (req, res) => res.send("OK"));

app.listen(8080, () => {
  console.log("Log Aggregator running on 8080");
});