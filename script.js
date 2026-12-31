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

// Builds one headline row: a link with the source and age underneath
function createNewsRow(article) {
  const row = document.createElement("a");
  row.className = "row";
  row.href = article.link;
  row.target = "_blank"; // open in a new tab

  const details = document.createElement("span");
  details.className = "details";
  details.textContent = `${article.source} · ${timeAgo(article.publishedAt)}`;

  row.append(article.title, details);
  return row;
}

// Replaces the headline list with a new set of articles
function showArticles(articles) {
  const list = document.getElementById("news-list");
  list.replaceChildren();

  for (const article of articles) {
    list.append(createNewsRow(article));
  }

  if (articles.length === 0) {
    list.textContent = "No headlines right now";
  }
}

async function loadNews() {
  try {
    const response = await fetch("data/news.json");
    const news = await response.json();
    const buttons = document.querySelectorAll(".tab");

    for (const button of buttons) {
      button.addEventListener("click", () => {
        document.querySelector(".tab.active").classList.remove("active");
        button.classList.add("active");
        showArticles(news[button.dataset.tab]);
      });
    }

    showArticles(news.general);
  } catch (error) {
    document.getElementById("news-list").textContent = "News unavailable";
    console.error("Could not load news:", error);
  }
}

// Builds one internship row: company on top, then role, location and age
function createInternshipRow(internship) {
  const row = document.createElement("a");
  row.className = "row";
  row.href = internship.link;
  row.target = "_blank"; // open in a new tab

  const company = document.createElement("strong");
  company.textContent = internship.company;

  const details = document.createElement("span");
  details.className = "details";
  details.textContent = `${internship.role} · ${internship.location} · ${timeAgo(internship.postedAt)}`;

  row.append(company, details);
  return row;
}

async function loadInternships() {
  const list = document.getElementById("internship-list");

  try {
    const response = await fetch("data/internships.json");
    const data = await response.json();

    for (const internship of data.internships) {
      list.append(createInternshipRow(internship));
    }

    if (data.internships.length === 0) {
      list.textContent = "No matching internships right now";
    }
  } catch (error) {
    list.textContent = "Internships unavailable";
    console.error("Could not load internships:", error);
  }
}

// Puts today's date in the header, like "Tuesday, December 29"
function showToday() {
  document.getElementById("today").textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

showToday();
loadStatus();
loadNews();
loadInternships();
