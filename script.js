const API_KEY = "2798e98780dc43d25940433f1e2fe7b6"; // Your API key

// Main search function
async function searchWeather(cityInput) {
  const city = cityInput || document.getElementById("cityInput").value.trim();
  if (!city) return showError("Please enter a city name.");

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city},IN&units=metric&appid=${API_KEY}`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city},IN&units=metric&appid=${API_KEY}`;

  try {
    const [res, forecastRes] = await Promise.all([fetch(url), fetch(forecastUrl)]);
    const data = await res.json();
    const forecastData = await forecastRes.json();

    if (res.ok && forecastRes.ok) {
      displayWeather(data);
      displayForecast(forecastData);
    } else {
      showError("❌ City not found in India!");
    }
  } catch (err) {
    showError("⚠️ Unable to fetch weather data.");
  }
}

// Display current weather
function displayWeather(data) {
  document.getElementById("error").classList.add("hidden");
  const card = document.getElementById("weatherCard");
  card.classList.remove("hidden");

  document.getElementById("cityName").textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById("temperature").textContent = `🌡 ${Math.round(data.main.temp)}°C`;
  document.getElementById("description").textContent = `☁️ ${data.weather[0].description}`;
  document.getElementById("extra").textContent = `💧 Humidity: ${data.main.humidity}% | 💨 Wind: ${data.wind.speed} m/s`;
  document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  // Change background dynamically
  changeBackground(data.weather[0].main, data.dt, data.sys.sunrise, data.sys.sunset);
}

// Display 5-day forecast
function displayForecast(forecastData) {
  const forecastSection = document.getElementById("forecast");
  const forecastGrid = document.getElementById("forecastGrid");
  forecastGrid.innerHTML = "";
  forecastSection.classList.remove("hidden");

  // Pick one entry per day (~ every 8th entry = 24hrs)
  forecastData.list.filter((_, i) => i % 8 === 0).forEach(day => {
    const date = new Date(day.dt_txt);
    const div = document.createElement("div");
    div.className = "forecast-day";
    div.innerHTML = `
      <strong>${date.toLocaleDateString("en-IN", { weekday: "short" })}</strong>
      <br>🌡 ${Math.round(day.main.temp)}°C
      <br>${day.weather[0].description}
      <br><img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
    `;
    forecastGrid.appendChild(div);
  });
}

// Error handling
function showError(msg) {
  document.getElementById("error").textContent = msg;
  document.getElementById("error").classList.remove("hidden");
  document.getElementById("weatherCard").classList.add("hidden");
  document.getElementById("forecast").classList.add("hidden");
}

// 🌈 Dynamic pastel background depending on weather
function changeBackground(condition, time, sunrise, sunset) {
  let bg;
  const isNight = time < sunrise || time > sunset;

  if (isNight) {
    bg = "linear-gradient(135deg, #141E30, #243B55)"; // Night
  } else if (condition.includes("Rain")) {
    bg = "linear-gradient(135deg, #89F7FE, #66A6FF)"; // Rainy
  } else if (condition.includes("Cloud")) {
    bg = "linear-gradient(135deg, #D3CCE3, #E9E4F0)"; // Cloudy
  } else if (condition.includes("Clear")) {
    bg = "linear-gradient(135deg, #FFD3A5, #FD6585)"; // Sunny
  } else {
    bg = "linear-gradient(135deg, #a1c4fd, #c2e9fb)"; // Default
  }

  document.body.style.background = bg;
}

// Auto-detect location if in India
if ("geolocation" in navigator) {
  navigator.geolocation.getCurrentPosition(async pos => {
    const { latitude, longitude } = pos.coords;
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.sys.country === "IN") {
      searchWeather(data.name);
    } else {
      showError("🌍 You are outside India. Please enter a city manually.");
    }
  });
}
