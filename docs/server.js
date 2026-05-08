
const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors());

const JIRA_BASE = "https://corelogic-asia.atlassian.net";
const AUTH = "Basic " + Buffer.from(`${process.env.JIRA_EMAIL || ''}:${process.env.JIRA_API_TOKEN || ''}`).toString("base64");

// Proxy all /jira requests
app.use("/jira", async (req, res) => {
  try {
    const url = JIRA_BASE + req.originalUrl.replace("/jira", "");

    const response = await fetch(url, {
      method: req.method,
      headers: {
        "Authorization": AUTH,
        "Accept": "application/json",
        "Content-Type": "application/json"
      },
      body: req.method !== "GET" ? JSON.stringify(req.body) : undefined
    });

    const data = await response.text();
    res.status(response.status).send(data);

  } catch (error) {
    res.status(500).send("Proxy error");
  }
});

// Serve your HTML
app.use(express.static("."));

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
