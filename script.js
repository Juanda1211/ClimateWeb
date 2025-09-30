// Main function to get weather data for a city
async function getWeather() {
    // Get user input and DOM elements
    const city = document.getElementById('cityInput').value.trim();
    const result = document.getElementById('weatherResult');
    const error = document.getElementById('errorResult');
    // Clear previous results and set default background
    result.textContent = '';
    error.textContent = '';
    document.body.style.backgroundColor = '#333'; // default

    // If no city entered, show error and exit
    if (!city) {
      error.textContent = 'Please enter a city name.';
      return;
    }

    try {
      // Fetch latitude and longitude for the city using OpenStreetMap
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`);
      const geoData = await geoRes.json();
      // If city not found, show error and exit
      if (!geoData.length) {
        error.textContent = 'City not found.';
        return;
      }
      // Get coordinates from first result
      const { lat, lon } = geoData[0];

      // Fetch weather data for the coordinates using Open-Meteo
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&windspeed_unit=kmh&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max&timezone=auto`);
      const weatherData = await weatherRes.json();
      // If weather data not available, show error and exit
      if (!weatherData.current_weather) {
        error.textContent = 'Weather data not available.';
        return;
      }

      // Extract temperature, weather code and wind speed
      const temp = weatherData.current_weather.temperature;
      const code = weatherData.current_weather.weathercode;
      const windSpeed = weatherData.current_weather.windspeed;
      

      // Map weather codes to background color themes
      // Thunderstorm: codes 95-99
      // Cloudy: codes 2-3
      // Sunny: code 0-1
      let bgColor = '#89CFF0'; // sunny light blue
      if (code >= 95) {
        bgColor = '#5e2a7e'; // dark purple for thunder
      } else if (code >= 2 && code <= 3) {
        bgColor = '#666'; // gray for clouds
      }
      document.body.style.backgroundColor = bgColor;

      // Show result in the page
      // Show current weather
      result.innerHTML = `
        <div class="weather-info">
          <div class="temperature">${city}: ${temp} °C</div>
          <div class="wind-speed">Wind Speed: ${windSpeed} km/h</div>
        </div>
      `;

      // Show 5-day forecast
      const forecastResult = document.getElementById('forecastResult');
      forecastResult.innerHTML = '';

      // Get next 5 days of data
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      for (let i = 0; i < 5; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i + 1);
        const dayName = days[date.getDay()];
        
        const dayCard = document.createElement('div');
        dayCard.className = 'forecast-day';
        
        // Get weather icon/background based on weather code
        let weatherIcon = '☀️'; // default sunny
        if (weatherData.daily.weathercode[i] >= 95) {
          weatherIcon = '⛈️'; // thunderstorm
        } else if (weatherData.daily.weathercode[i] >= 2 && weatherData.daily.weathercode[i] <= 3) {
          weatherIcon = '☁️'; // cloudy
        }

        const rainProb = weatherData.daily.precipitation_probability_max[i];
        const rainDisplay = rainProb > 20 ? `<div class="rain-prob">💧 ${rainProb}%</div>` : '';
        
        dayCard.innerHTML = `
          <div class="day-name">${dayName}</div>
          <div class="weather-icon">${weatherIcon}</div>
          <div class="forecast-temp">
            <span class="max-temp">${Math.round(weatherData.daily.temperature_2m_max[i])}°</span>
            <span class="min-temp">${Math.round(weatherData.daily.temperature_2m_min[i])}°</span>
          </div>
          ${rainDisplay}
        `;
        
        forecastResult.appendChild(dayCard);
      }
    } catch (e) {
      // If any error occurs, show error message
      error.textContent = 'Error fetching weather data.';
      console.error(e);
    }
  }