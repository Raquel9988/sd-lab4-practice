// ==============================
// CONFIG
// ==============================
// Lab 4 async fetch implementation layer

const WORKOUT_API =
  "https://mocki.io/v1/1008d39b-f9d7-49c5-90dc-c6567735c287";


// ==============================
// LOAD EVENT (MANDATORY)
// ==============================

window.addEventListener("load", initializeApp);


// ==============================
// INITIALIZE APP
// ==============================

function initializeApp() {
  const loginForm = document.querySelector("#loginForm");
  const registerForm = document.querySelector("#registerForm");
  const loadBtn = document.querySelector("#loadBtn");
  const filterSelect = document.querySelector("#filter");
  const logoutBtn = document.querySelector("#logoutBtn");

  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }

  if (registerForm) {
    registerForm.addEventListener("submit", handleRegister);
  }

  if (loadBtn) {
    loadBtn.addEventListener("click", handleLoadClick);
  }

  if (filterSelect) {
    filterSelect.addEventListener("change", handleLoadClick);
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }

  checkLoginStatus();
}


// ==============================
// LOGIN SYSTEM
// ==============================

function handleLogin(event) {
  event.preventDefault();

  const username = document.querySelector("#loginUsername").value.trim();
  const password = document.querySelector("#loginPassword").value.trim();

  if (!username || password.length < 6) {
    displayMessage("Invalid login details", "error");
    return;
  }

  localStorage.setItem("username", username);

  displayMessage("Login successful", "success");

  setTimeout(() => {
    window.location.href = "dashboard.html";
  }, 1000);
}


function handleRegister(event) {
  event.preventDefault();

  const username = document.querySelector("#regUsername").value.trim();
  const password = document.querySelector("#regPassword").value.trim();
  const confirm = document.querySelector("#regConfirm").value.trim();

  if (!username || password.length < 6 || password !== confirm) {
    displayMessage("Registration failed", "error");
    return;
  }

  displayMessage("Registration successful", "success");
}


function checkLoginStatus() {
  const username = localStorage.getItem("username");
  const welcomeUser = document.querySelector("#welcomeUser");

  if (welcomeUser && username) {
    welcomeUser.textContent = "Welcome, " + username;
  }

  if (window.location.pathname.includes("dashboard") && !username) {
    window.location.href = "index.html";
  }
}


function handleLogout() {
  localStorage.removeItem("username");
  window.location.href = "index.html";
}


// ==============================
// FETCH (REQUIRED getInfo)
// ==============================

async function getInfo(url) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Fetch failed");
    }

    const data = await response.json();
    return data;

  } catch (error) {
    displayMessage("Error fetching data", "error");
    return null;
  }
}


// ==============================
// LOAD BUTTON HANDLER
// ==============================

function handleLoadClick() {

  displayMessage("Loading workouts...", "info");

  setTimeout(async () => {

    const data = await getInfo(WORKOUT_API);

    if (!data) return;

    updateHeading(data);                // innerHTML requirement

    const transformed = transformWorkouts(data.workouts);

    renderWorkouts(transformed);

  }, 1500);
}


// ==============================
// UPDATE HEADING (MANDATORY)
// ==============================

function updateHeading(data) {
  const heading = document.querySelector("#dashboardHeading");
  if (heading) {
    heading.innerHTML = data.value;
  }
}


// ==============================
// TRANSFORM DATA (FILTER, SORT, GROUP)
// ==============================

function transformWorkouts(workouts) {

  const filterSelect = document.querySelector("#filter");
  const selectedType = filterSelect ? filterSelect.value : "All";

  // FILTER
  let filtered = workouts.filter(workout =>
    selectedType === "All" || workout.type === selectedType
  );

  // SORT
  filtered.sort((a, b) =>
    new Date(b.date) - new Date(a.date)
  );

  return filtered;
}


// ==============================
// RENDER WORKOUTS
// ==============================

function renderWorkouts(workouts) {

  const resultsSection = document.querySelector("#resultsSection");
  const summarySection = document.querySelector("#summarySection");

  if (!resultsSection || !summarySection) return;

  resultsSection.textContent = "";
  summarySection.textContent = "";

  if (workouts.length === 0) {
    const message = document.createElement("p");
    message.textContent = "No workouts found.";
    resultsSection.append(message);
    return;
  }

  // REDUCE
  const totalMinutes = workouts.reduce((sum, workout) =>
    sum + workout.minutes, 0
  );

  const summary = document.createElement("p");
  summary.textContent =
    "Total Workouts: " + workouts.length +
    " | Total Minutes: " + totalMinutes;

  summarySection.append(summary);

  // GROUP BY YEAR
  const grouped = {};

  for (const workout of workouts) {
    const year = new Date(workout.date).getFullYear();

    if (!grouped[year]) {
      grouped[year] = [];
    }

    grouped[year].push(workout);
  }

  for (const year in grouped) {

    const yearHeading = document.createElement("h3");
    yearHeading.textContent = year;
    resultsSection.append(yearHeading);

    for (const workout of grouped[year]) {
      const card = createWorkoutCard(workout);
      resultsSection.append(card);
    }
  }
}


// ==============================
// CREATE WORKOUT CARD
// ==============================

function createWorkoutCard(workout) {

  const article = document.createElement("article");

  const type = document.createElement("h3");
  type.textContent = workout.type;

  const minutes = document.createElement("p");
  minutes.textContent = workout.minutes + " minutes";

  const date = document.createElement("p");
  date.textContent = workout.date;

  article.append(type);
  article.append(minutes);
  article.append(date);

  return article;
}


// ==============================
// DISPLAY MESSAGE
// ==============================

function displayMessage(text, type) {

  const messageArea = document.querySelector("#messageArea");
  if (!messageArea) return;

  messageArea.textContent = text;
  messageArea.className = type;

  setTimeout(() => {
    messageArea.textContent = "";
    messageArea.className = "";
  }, 3000);
}