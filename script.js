let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentIndex = null;
let mode = "add"; 

const todoList = document.getElementById("todoList");
const progressList = document.getElementById("progressList");
const statusList = document.getElementById("statusList");

const modal = document.getElementById("taskModal");
const titleInput = document.getElementById("titleInput");
const descInput = document.getElementById("descInput");
const totalHours = document.getElementById("totalHours");
const doneHours = document.getElementById("doneHours");

const addTaskBtn = document.getElementById("addTaskBtn");
const viewTaskBtn = document.getElementById("viewTaskBtn");
const saveBtn = document.getElementById("saveBtn");
const deleteBtn = document.getElementById("deleteBtn");
const closeBtn = document.getElementById("closeBtn");

addTaskBtn.onclick = () => {
  mode = "add";
  currentIndex = null;
  clearModal();
  enableEdit(true);
  modal.style.display = "block";
};

viewTaskBtn.onclick = () => {
  mode = "view";
  const done = tasks.filter(t => (t.done / t.total) * 100 >= 100).length;
  const left = tasks.length - done;

  enableEdit(false);
  titleInput.value = "Task Summary";
  descInput.value = `Completed Tasks: ${done}\nPending Tasks: ${left}`;
  modal.style.display = "block";
};

saveBtn.onclick = () => {
  if (mode === "view") return;

  const task = {
    title: titleInput.value,
    desc: descInput.value,
    total: Number(totalHours.value),
    done: Number(doneHours.value)
  };

  if (mode === "add") tasks.push(task);
  else if (mode === "edit") tasks[currentIndex] = task;

  localStorage.setItem("tasks", JSON.stringify(tasks));
  modal.style.display = "none";
  render();
};

deleteBtn.onclick = () => {
  if (mode === "edit") {
    tasks.splice(currentIndex, 1);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    render();
  }
  modal.style.display = "none";
};

closeBtn.onclick = () => modal.style.display = "none";

function render() {
  todoList.innerHTML = "";
  progressList.innerHTML = "";
  statusList.innerHTML = "";

  tasks.forEach((task, index) => {
    const percent = Math.round((task.done / task.total) * 100);

    const todoItem = document.createElement("li");
    todoItem.textContent = task.title;
    todoItem.onclick = () => openTask(index);
    todoList.appendChild(todoItem);

    const progressItem = document.createElement("li");
    progressItem.textContent = percent + "%";

    if (percent === 0) progressItem.className = "gray";
    else if (percent <= 50) progressItem.className = "green";
    else if (percent <= 75) progressItem.className = "yellow";
    else progressItem.className = "red";

    progressList.appendChild(progressItem);

    const statusItem = document.createElement("li");
    statusItem.textContent = percent >= 100 ? "Done" : "Incomplete";
    statusList.appendChild(statusItem);
  });
}

function openTask(index) {
  mode = "edit";
  currentIndex = index;
  const task = tasks[index];

  enableEdit(true);
  titleInput.value = task.title;
  descInput.value = task.desc;
  totalHours.value = task.total;
  doneHours.value = task.done;

  modal.style.display = "block";
}

function clearModal() {
  titleInput.value = "";
  descInput.value = "";
  totalHours.value = "";
  doneHours.value = "";
}

function enableEdit(enable) {
  titleInput.disabled = !enable;
  descInput.disabled = !enable;
  totalHours.style.display = enable ? "block" : "none";
  doneHours.style.display = enable ? "block" : "none";
  saveBtn.style.display = enable ? "inline-block" : "none";
  deleteBtn.style.display = enable ? "inline-block" : "none";
}

render();

const CHENNAI_LAT = 13.0827;
const CHENNAI_LON = 80.2707;

function fetchWeatherCallback(lat, lon, callback) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=Asia/Kolkata`;

  fetch(url)
    .then(res => res.json())
    .then(data => callback(null, data.current_weather))
    .catch(err => callback(err, null));
}

fetchWeatherCallback(CHENNAI_LAT, CHENNAI_LON, (error, weather) => {
  if (error) return console.error("❌ Error fetching Chennai weather");

  console.group("🌤️ Chennai Weather (Live)");
  console.log("🌡️ Temperature:", weather.temperature, "°C");
  console.log("💨 Wind Speed:", weather.windspeed, "km/h");
  console.log("🕒 Time:", weather.time);
  console.groupEnd();
});


const weatherBtn = document.getElementById("weatherBtn");
const weatherBox = document.getElementById("weatherBox");
const uiTemp = document.getElementById("uiTemp");
const uiWind = document.getElementById("uiWind");
const uiTime = document.getElementById("uiTime");

let isWeatherVisible = false;

weatherBtn.onclick = () => {
  if (isWeatherVisible) {
    weatherBox.style.display = "none";
    isWeatherVisible = false;
    return;
  }

  fetchWeatherCallback(CHENNAI_LAT, CHENNAI_LON, (error, weather) => {
    if (error) {
      uiTemp.textContent = "Unable to fetch weather";
      return;
    }

    uiTemp.textContent = `🌡 ${weather.temperature} °C`;
    uiWind.textContent = `💨 ${weather.windspeed} km/h`;
    uiTime.textContent = `🕒 ${weather.time}`;

    weatherBox.style.display = "block";
    isWeatherVisible = true;
  });
};


const cities = [
  { name: "Chennai", lat: 13.0827, lon: 80.2707 },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946 },
  { name: "Delhi", lat: 28.6139, lon: 77.2090 }
];

function fetchCityWeather(city) {
  return fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`
  ).then(res => res.json());
}

Promise.all(cities.map(fetchCityWeather))
  .then(results => {
    console.group("🌍 Weather Report (3 Cities)");
    results.forEach((data, i) => {
      console.group(cities[i].name);
      console.log("🌡️", data.current_weather.temperature, "°C");
      console.log("💨", data.current_weather.windspeed, "km/h");
      console.log("🕒", data.current_weather.time);
      console.groupEnd();
    });
    console.groupEnd();
  });

async function fetchGitHubProfile(username) {
  try {
    const response = await fetch(`https://api.github.com/users/${username}`);
    const profile = await response.json();

    console.group("👩‍💻 GitHub Profile");
    console.table({
      Username: profile.login,
      Name: profile.name,
      Public_Repos: profile.public_repos,
      Followers: profile.followers,
      Following: profile.following,
      Location: profile.location || "N/A",
      Profile_URL: profile.html_url
    });
    console.groupEnd();
  } catch {
    console.error("❌ Error fetching GitHub profile");
  }
}

fetchGitHubProfile("Pragna2274");
