// Turns a saved time into text like "5 min ago"
function timeAgo(isoTime) {
  const minutes = Math.round((Date.now() - new Date(isoTime)) / 60000);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  return `${Math.round(hours / 24)}d ago`;
}

// Builds one status pill: a link with a colored dot and "Name up" or "Name down"
function createStatusPill(site) {
  const pill = document.createElement("a");
  pill.className = "pill";
  pill.href = site.url;

  const dot = document.createElement("span");
  dot.className = site.up ? "dot" : "dot down";

  pill.append(dot, `${site.name} ${site.up ? "up" : "down"}`);
  return pill;
}

async function loadStatus() {
  const checkedAt = document.getElementById("checked-at");

  try {
    const response = await fetch("data/status.json");
    const status = await response.json();

    checkedAt.textContent = `Checked ${timeAgo(status.checkedAt)}`;

    const container = document.getElementById("status");
    for (const site of status.sites) {
      container.append(createStatusPill(site));
    }
  } catch (error) {
    checkedAt.textContent = "Status unavailable";
    console.error("Could not load status:", error);
  }
}

loadStatus();
