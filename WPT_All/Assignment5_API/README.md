# 🌦️ Weather Finder — Assignment 5

**CDAC Mumbai | WPT Module | API-Based Web Application**

---

## 📡 API Used

| API | URL | Auth |
|-----|-----|------|
| Open-Meteo Geocoding | https://geocoding-api.open-meteo.com | ❌ No Key |
| Open-Meteo Weather | https://api.open-meteo.com | ❌ No Key |

> Open-Meteo is 100% free, no sign-up, no API key required.

---

## 🚀 Setup & Run

1. Extract the ZIP
2. Open `Assignment5_API/` folder in VS Code
3. Click **"Go Live"** (Live Server extension)
4. OR just double-click `index.html` in your browser

> ⚠️ Needs internet connection (fetches live weather data)

---

## ✅ Features

- 🔍 **Search any city** — live weather data
- ⚡ **Quick city buttons** — Mumbai, Delhi, London, Tokyo, New York
- ⏳ **Loading spinner** while fetching
- ❌ **Error handling** — city not found, network errors
- 🕐 **Search history** — last 8 searches saved
- 📱 **Responsive** — works on mobile too
- 🌡️ Temperature, Humidity, Wind Speed, Visibility, Feels Like

---

## 📋 Technical Requirements Met

| Requirement | Implementation |
|---|---|
| Fetch API | `async/await` in `searchWeather()`, `getCityCoordinates()`, `getWeatherData()` |
| DOM Manipulation | `displayWeather()` dynamically renders all data |
| User Interaction | Search input + button + quick buttons + history tags |
| Error Handling | `try-catch` wraps all fetch calls, user-facing `showError()` |
| Loading State | Bootstrap spinner shown during fetch |

---

## 📁 File Structure

```
Assignment5_API/
├── index.html   ← Main HTML
├── style.css    ← All styles
├── app.js       ← All JavaScript logic
└── README.md    ← This file
```
