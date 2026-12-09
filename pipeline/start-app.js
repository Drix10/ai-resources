#!/usr/bin/env node
const path = require("path");
// The pipeline's .env before anything else: helpers.js (loaded by chromeLauncher) picks the log level
// from NODE_ENV as it loads. A variable already set (by a wrapper) wins over the file.
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { ensureChromeReady } = require("./src/utils/chromeLauncher");

// `npm start`: Chrome first, then one run. A wrapper with an add-on calls launch({ addon }) instead.
async function launch({ addon = null } = {}) {
  try {
    // Without Chrome the run still writes its README update and blog sync: X (and any add-on's sites) try
    // Chrome again themselves (attachDriver) and skip their phase when it is not there.
    if (await ensureChromeReady(15)) console.log("Chrome is ready. Starting main application...");
    else console.warn("Chrome did not start with remote debugging in time: X will retry it or be skipped this run.");
    await require("./index.js").startApplication({ addon });
  } catch (error) {
    console.error("Fatal error during startup:", error);
    process.exit(1);
  }
}

if (require.main === module) launch();

module.exports = { launch };
