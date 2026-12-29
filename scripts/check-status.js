// Checks whether each site is up and saves the results to data/status.json

const fs = require("fs");
const path = require("path");

const sites = [
  { name: "Takeoff", url: "https://takeoff.laminarinnovation.com" },
  { name: "Week1", url: "https://week1.tech" },
];

// Returns true if the site answers successfully within 10 seconds
async function isUp(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    return response.ok;
  } catch (error) {
    console.log(`Could not reach ${url}: ${error.message}`);
    return false;
  }
}

async function main() {
  const results = [];

  for (const site of sites) {
    const up = await isUp(site.url);
    console.log(`${site.name}: ${up ? "up" : "down"}`);
    results.push({ name: site.name, url: site.url, up: up });
  }

  const status = {
    checkedAt: new Date().toISOString(),
    sites: results,
  };

  const dataFolder = path.join(__dirname, "..", "data");
  fs.mkdirSync(dataFolder, { recursive: true });
  fs.writeFileSync(
    path.join(dataFolder, "status.json"),
    JSON.stringify(status, null, 2)
  );
  console.log("Saved data/status.json");
}

main();
