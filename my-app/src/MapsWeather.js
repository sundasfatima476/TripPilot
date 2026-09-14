import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from 'react-router-dom';
import "./MapsWeather.css";
import { dom } from "@fortawesome/fontawesome-svg-core";

const MapsWeather = () => {
  const [city, setCity] = useState("Lahore");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const API_KEY = "c8d1f258d4e057bc77c261753a39f710";

  useEffect(() => {
    fetchWeather("Lahore");
  }, []);

  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      
      const weatherData = {
        temperature: `${Math.round(response.data.main.temp)}°C`,
        feelsLike: `${Math.round(response.data.main.feels_like)}°C`,
        condition: response.data.weather[0].main,
        description: response.data.weather[0].description,
        humidity: `${response.data.main.humidity}%`,
        windSpeed: `${(response.data.wind.speed * 3.6).toFixed(1)} km/h`,
        pressure: `${response.data.main.pressure} hPa`,
        icon: response.data.weather[0].icon,
        city: response.data.name,
        country: response.data.sys.country
      };
      
      setWeather(weatherData);
    } catch (err) {
      setError("City not found. Please enter a valid city name.");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (city.trim()) {
      fetchWeather(city.trim());
    }
  };

  const getWeatherIconClass = (condition) => {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes("clear")) return "fas fa-sun";
    if (conditionLower.includes("cloud")) return "fas fa-cloud";
    if (conditionLower.includes("rain")) return "fas fa-cloud-rain";
    if (conditionLower.includes("snow")) return "fas fa-snowflake";
    if (conditionLower.includes("thunderstorm")) return "fas fa-bolt";
    if (conditionLower.includes("drizzle")) return "fas fa-cloud-rain";
    if (conditionLower.includes("mist") || conditionLower.includes("fog")) return "fas fa-smog";
    return "fas fa-cloud-sun";
  };

  const getWeatherColorClass = (condition) => {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes("clear")) return "weather-sunny";
    if (conditionLower.includes("cloud")) return "weather-cloudy";
    if (conditionLower.includes("rain")) return "weather-rainy";
    if (conditionLower.includes("snow")) return "weather-snowy";
    if (conditionLower.includes("thunderstorm")) return "weather-stormy";
    return "weather-default";
  };

  return (
    <div className="maps-weather-container">
      <h1>
        <i className="fas fa-map-marked-alt"></i> Maps & Live Weather
      </h1>

      <div className="maps-weather-content">
        {/* Left: Map Section */}
        <div className="map-section">
          <div className="section-headers1">
            <h2>
              <i className="fas fa-map"></i> Interactive Map
            </h2>
            <p>Search for any location to view on map</p>
          </div>

          <div className="map-container">
            <iframe
              title="google-map"
              src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${city || "Lahore"}&zoom=12`}
              width="100%"
              height="400"
              style={{ border: "none", borderRadius: "10px" }}
              loading="lazy"
              allowFullScreen
            ></iframe>
          </div>

          <div className="map-suggestions">
            <div className="suggestion-header">
              <i className="fas fa-lightbulb"></i>
              <span>Quick Locations:</span>
            </div>
            <div className="suggestion-tags">
              {['Lahore', 'Karachi', 'Islamabad', 'Faisalabad', 'Peshawar'].map((location) => (
                <button
                  key={location}
                  className="location-tag"
                  onClick={() => {
                    setCity(location);
                    fetchWeather(location);
                  }}
                >
                  <i className="fas fa-map-marker-alt"></i> {location}
                </button>
              ))}
            </div>
          </div>

          <div className="map-footer">
            <p>
              <i className="fas fa-info-circle"></i> 
              The map shows the location of the searched city.
            </p>
            <small className="map-credits">
              <i className="fas fa-copyright"></i> Map data ©2026 Google | Terms
            </small>
          </div>
        </div>

        {/* Right: Weather Section */}
        <div className="weather-section">
          <div className="section-headers1">
            <h2>
              <i className="fas fa-cloud-sun"></i> Live Weather
            </h2>
            <p>Get real-time weather for any city worldwide</p>
          </div>

          <form className="weather-search-form" onSubmit={handleSearch}>
            <div className="search-container">
              <div className="search-input-wrapper">
                <i className="fas fa-search"></i>
                <input
                  type="text"
                  placeholder="Enter city name (e.g., Lahore, Karachi, Tokyo)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
              <button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Loading...
                  </>
                ) : (
                  <>
                    <i className="fas fa-cloud-sun-rain"></i> Get Weather
                  </>
                )}
              </button>
            </div>
          </form>

          {loading && (
            <div className="weather-loading">
              <div className="loading-spinner">
                <i className="fas fa-spinner fa-spin fa-2x"></i>
              </div>
              <p>Fetching weather data...</p>
            </div>
          )}

          {error && (
            <div className="weather-error">
              <div className="error-icon">
                <i className="fas fa-exclamation-triangle"></i>
              </div>
              <div className="error-content">
                <h4>City Not Found</h4>
                <p>{error}</p>
                <small>Try: Lahore, Karachi, Islamabad, Tokyo, London</small>
              </div>
            </div>
          )}

          {weather && !loading && (
            <div className={`weather-card ${getWeatherColorClass(weather.condition)}`}>
              <div className="weather-header">
                <div className="location-info">
                  <h3>
                    <i className="fas fa-map-marker-alt"></i> 
                    {weather.city}, {weather.country}
                  </h3>
                  <p className="weather-description">
                    <i className={getWeatherIconClass(weather.condition)}></i>
                    {weather.description}
                  </p>
                </div>
                <div className="temperature-display">
                  <div className="temp-main">{weather.temperature}</div>
                  <div className="temp-feels">
                    Feels like {weather.feelsLike}
                  </div>
                </div>
              </div>

              <div className="weather-details-grid">
                <div className="weather-detail">
                  <div className="detail-icon">
                    <i className="fas fa-tint"></i>
                  </div>
                  <div className="detail-content">
                    <div className="detail-labels">Humidity</div>
                    <div className="detail-values">{weather.humidity}</div>
                  </div>
                </div>

                <div className="weather-detail">
                  <div className="detail-icon">
                    <i className="fas fa-wind"></i>
                  </div>
                  <div className="detail-content">
                    <div className="detail-labels">Wind Speed</div>
                    <div className="detail-values">{weather.windSpeed}</div>
                  </div>
                </div>

                <div className="weather-detail">
                  <div className="detail-icon">
                    <i className="fas fa-tachometer-alt"></i>
                  </div>
                  <div className="detail-content">
                    <div className="detail-labels">Pressure</div>
                    <div className="detail-values">{weather.pressure}</div>
                  </div>
                </div>

                <div className="weather-detail">
                  <div className="detail-icon">
                    <i className="fas fa-compress-arrows-alt"></i>
                  </div>
                  <div className="detail-content">
                    <div className="detail-labels">Condition</div>
                    <div className="detail-values">{weather.condition}</div>
                  </div>
                </div>
              </div>

              <div className="weather-footer">
                <p>
                  <i className="fas fa-clock"></i>
                  Last updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          )}

          {!weather && !loading && !error && (
            <div className="weather-placeholder">
              <div className="placeholder-icon">
                <i className="fas fa-cloud-sun fa-3x"></i>
              </div>
              <h4>Weather Information</h4>
              <p>Enter a city name to get current weather conditions</p>
              <div className="example-cities">
                <span className="example-city">
                  <i className="fas fa-city"></i> Lahore
                </span>
                <span className="example-city">
                  <i className="fas fa-city"></i> Karachi
                </span>
                <span className="example-city">
                  <i className="fas fa-city"></i> Islamabad
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
   
      <Link to="/mytrips" className="back-home">← Back to Dashboard</Link>
    </div>
  );
};

export default MapsWeather;