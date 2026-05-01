/*
  app.js — Weather App
  Assignment 5: API-Based Web Application
  CDAC Mumbai – WPT Module

  API Used: Open-Meteo (https://open-meteo.com/)
  → 100% Free, No API Key needed, No OAuth

  Flow:
  1. User types a city name
  2. We call Geocoding API to get lat/lon for that city
  3. We call Weather API with lat/lon to get current weather
  4. We display results using DOM manipulation
  5. Errors are caught with try-catch and shown to user
  6. A loader/spinner is shown while fetching
*/

'use strict';

// ============================================================
// CONSTANTS
// ============================================================
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// WMO weather code → description + emoji
const WMO_CODES = {
  0:  { desc: 'Clear Sky',             icon: '☀️' },
  1:  { desc: 'Mainly Clear',          icon: '🌤️' },
  2:  { desc: 'Partly Cloudy',         icon: '⛅' },
  3:  { desc: 'Overcast',             icon: '☁️' },
  45: { desc: 'Fog',                   icon: '🌫️' },
  48: { desc: 'Depositing Rime Fog',   icon: '🌫️' },
  51: { desc: 'Light Drizzle',         icon: '🌦️' },
  53: { desc: 'Moderate Drizzle',      icon: '🌦️' },
  55: { desc: 'Heavy Drizzle',         icon: '🌧️' },
  61: { desc: 'Slight Rain',           icon: '🌧️' },
  63: { desc: 'Moderate Rain',         icon: '🌧️' },
  65: { desc: 'Heavy Rain',            icon: '🌧️' },
  71: { desc: 'Slight Snowfall',       icon: '🌨️' },
  73: { desc: 'Moderate Snowfall',     icon: '🌨️' },
  75: { desc: 'Heavy Snowfall',        icon: '❄️' },
  80: { desc: 'Slight Showers',        icon: '🌦️' },
  81: { desc: 'Moderate Showers',      icon: '🌦️' },
  82: { desc: 'Violent Showers',       icon: '⛈️' },
  95: { desc: 'Thunderstorm',          icon: '⛈️' },
  99: { desc: 'Thunderstorm + Hail',   icon: '⛈️' },
};

// Search history array
let searchHistory = [];

// ============================================================
// UTILITY: Show / Hide DOM elements
// ============================================================
function show(id) { document.getElementById(id).classList.remove('d-none'); }
function hide(id) { document.getElementById(id).classList.add('d-none'); }

function showError(message) {
  document.getElementById('errorMsg').textContent = message;
  show('errorBox');
}

function hideAll() {
  hide('loader');
  hide('errorBox');
  hide('weatherCard');
}

// ============================================================
// STEP 1: Geocoding API — city name → lat, lon, country
// ============================================================
async function getCityCoordinates(cityName) {
  const url = `${GEOCODE_URL}?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Geocoding API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${cityName}" not found. Please check the spelling.`);
  }

  const city = data.results[0];
  return {
    name:      city.name,
    country:   city.country || '',
    latitude:  city.latitude,
    longitude: city.longitude,
    timezone:  city.timezone || 'auto',
  };
}

// ============================================================
// STEP 2: Weather API — lat, lon → current weather
// ============================================================
async function getWeatherData(lat, lon, timezone) {
  const params = new URLSearchParams({
    latitude:          lat,
    longitude:         lon,
    timezone:          timezone,
    current:           'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,visibility,weather_code',
    wind_speed_unit:   'kmh',
  });

  const url = `${WEATHER_URL}?${params}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status} ${response.statusText}`);
  }

  return await response.json();
}

// ============================================================
// STEP 3: Display data in the DOM
// ============================================================
function displayWeather(cityInfo, weatherData) {
  const current = weatherData.current;
  const code    = current.weather_code;
  const wmo     = WMO_CODES[code] || { desc: 'Unknown', icon: '🌡️' };

  // City & country
  document.getElementById('wc-city').textContent    = cityInfo.name;
  document.getElementById('wc-country').textContent = cityInfo.country;

  // Temperature
  document.getElementById('wc-temp').textContent = `${Math.round(current.temperature_2m)}°C`;
  document.getElementById('wc-desc').textContent = wmo.desc;

  // Icon (using Open-Meteo WMO emoji)
  const iconEl = document.getElementById('wc-icon');
  iconEl.alt = wmo.desc;
  // Use wttr.in icon as image
  const wttrCode = code < 10 ? `0${code}` : `${code}`;
  iconEl.src = `https://openweathermap.org/img/wn/10d@2x.png`; // fallback image
  // Replace with emoji in a span instead
  iconEl.style.display = 'none';
  iconEl.parentElement.innerHTML = `<span style="font-size:3.5em">${wmo.icon}</span>`;

  // Details
  document.getElementById('wc-humidity').textContent    = `${current.relative_humidity_2m}%`;
  document.getElementById('wc-wind').textContent        = `${current.wind_speed_10m} km/h`;
  document.getElementById('wc-visibility').textContent  = `${(current.visibility / 1000).toFixed(1)} km`;
  document.getElementById('wc-feels').textContent       = `${Math.round(current.apparent_temperature)}°C`;

  // Updated time
  const now = new Date();
  document.getElementById('wc-updated').textContent = `Last updated: ${now.toLocaleTimeString()}`;

  show('weatherCard');
}

// ============================================================
// STEP 4: Add to search history
// ============================================================
function addToHistory(cityName) {
  if (!searchHistory.includes(cityName)) {
    searchHistory.unshift(cityName);
    if (searchHistory.length > 8) searchHistory.pop(); // keep max 8
    renderHistory();
  }
}

function renderHistory() {
  const list = document.getElementById('historyList');
  list.innerHTML = '';
  searchHistory.forEach(city => {
    const tag = document.createElement('span');
    tag.className = 'history-tag';
    tag.textContent = city;
    tag.onclick = () => quickSearch(city);
    list.appendChild(tag);
  });
  show('historySection');
}

function clearHistory() {
  searchHistory = [];
  hide('historySection');
}

// ============================================================
// MAIN FUNCTION: Search weather — uses async/await + try-catch
// ============================================================
async function searchWeather() {
  const input = document.getElementById('cityInput').value.trim();

  if (!input) {
    showError('⚠️ Please enter a city name to search.');
    return;
  }

  // Show loader, hide old results
  hideAll();
  show('loader');

  try {
    // Step 1: Get coordinates (async/await)
    const cityInfo = await getCityCoordinates(input);

    // Step 2: Get weather data (async/await)
    const weatherData = await getWeatherData(
      cityInfo.latitude,
      cityInfo.longitude,
      cityInfo.timezone
    );

    // Step 3: Display in DOM
    hide('loader');
    displayWeather(cityInfo, weatherData);

    // Step 4: Save to history
    addToHistory(cityInfo.name);

  } catch (error) {
    // Error handling — show user-friendly message
    hide('loader');
    showError(`❌ ${error.message}`);
    console.error('Weather fetch error:', error);
  }
}

// ============================================================
// Quick search buttons
// ============================================================
function quickSearch(city) {
  document.getElementById('cityInput').value = city;
  searchWeather();
}
