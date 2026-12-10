const dataUrl = new URL("./data/applications.json", import.meta.url);

const tableBody = document.querySelector("#application-rows");
const statusFilter = document.querySelector("#status-filter");
const message = document.querySelector("#result-message");

const badgeColors = {
  Applied: "bg-primary",
  Interview: "bg-warning text-dark",
  Offer: "bg-success",
  Rejected: "bg-secondary"
};

let applications = [];

function renderTable() {
  const status = statusFilter.value;
  const visible = status
    ? applications.filter((item) => item.status === status)
    : applications;

  tableBody.replaceChildren();

  for (const item of visible) {
    const row = tableBody.insertRow();
    row.insertCell().textContent = item.company;
    row.insertCell().textContent = item.role;

    const badge = document.createElement("span");
    badge.className = `badge ${badgeColors[item.status] ?? "bg-secondary"}`;
    badge.textContent = item.status;
    row.insertCell().append(badge);

    row.insertCell().textContent = item.appliedOn;
  }

  message.textContent = `Showing ${visible.length} of ${applications.length} applications.`;
}

async function loadDashboard() {
  try {
    const response = await fetch(dataUrl);
    if (!response.ok) {
      throw new Error(`Could not load applications.json (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("applications.json must contain an array.");
    }
    applications = data;

    const interviews = applications.filter((item) => item.status === "Interview");
    const offers = applications.filter((item) => item.status === "Offer");

    document.querySelector("#total-count").textContent = applications.length;
    document.querySelector("#interview-count").textContent = interviews.length;
    document.querySelector("#offer-count").textContent = offers.length;

    renderTable();
    statusFilter.addEventListener("change", renderTable);
    statusFilter.disabled = false;
  } catch (error) {
    message.textContent = `Could not load dashboard data: ${error.message}`;
    console.error(error);
  }
}

loadDashboard();