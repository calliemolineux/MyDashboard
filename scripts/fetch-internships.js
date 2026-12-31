// Fetches internships from the Simplify list, filters them, and saves the
// newest ones to data/internships.json

const fs = require("fs");
const path = require("path");

const LISTINGS_URL =
  "https://raw.githubusercontent.com/SimplifyJobs/Summer2027-Internships/HEAD/.github/scripts/listings.json";
const MAX_INTERNSHIPS = 15;
const TERM = "Summer 2027";

// Simplify uses two different names for each of these categories
const CATEGORIES = [
  "Software",
  "Software Engineering",
  "AI/ML/Data",
  "Data Science, AI & Machine Learning",
];

// True for places like "Austin, TX", "Texas" and "Remote in USA"
function isGoodLocation(location) {
  return (
    location.endsWith(", TX") ||
    location === "Texas" ||
    location === "Remote in USA" ||
    location === "Remote in US"
  );
}

// True if the job is open to bachelor's students, or doesn't list any degrees
function isBachelorsLevel(listing) {
  const degrees = listing.degrees || [];
  return degrees.length === 0 || degrees.includes("Bachelor's");
}

// A listing must pass every one of these tests
function isMatch(listing) {
  return (
    listing.active &&
    listing.is_visible &&
    CATEGORIES.includes(listing.category) &&
    listing.terms.includes(TERM) &&
    listing.locations.some(isGoodLocation) &&
    isBachelorsLevel(listing) &&
    listing.url.startsWith("http")
  );
}

// Keeps only the fields the page needs
function simplify(listing) {
  return {
    company: listing.company_name,
    role: listing.title,
    location: listing.locations.filter(isGoodLocation).join(" / "),
    link: listing.url,
    postedAt: new Date(listing.date_posted * 1000).toISOString(),
  };
}

async function main() {
  try {
    const response = await fetch(LISTINGS_URL, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const listings = await response.json();
    const matches = listings.filter(isMatch);
    matches.sort((a, b) => b.date_posted - a.date_posted);
    console.log(`${listings.length} listings, ${matches.length} matches`);

    const result = {
      fetchedAt: new Date().toISOString(),
      internships: matches.slice(0, MAX_INTERNSHIPS).map(simplify),
    };

    const dataFolder = path.join(__dirname, "..", "data");
    fs.mkdirSync(dataFolder, { recursive: true });
    fs.writeFileSync(
      path.join(dataFolder, "internships.json"),
      JSON.stringify(result, null, 2)
    );
    console.log("Saved data/internships.json");
  } catch (error) {
    // Nothing is saved, so the previous file stays as it was
    console.log(`Internships failed (${error.message}), keeping the old file`);
  }
}

main();
