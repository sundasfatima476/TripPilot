import React, { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, BarChart, Bar,
} from "recharts";
import "./DataAnalysis.css";

export default function DataAnalysisPage() {
  const baseURL = window.location.hostname === "localhost" ? "http://localhost:5000" : "";

  const [dailyData,    setDailyData]    = useState([]);
  const [mostVisited,  setMostVisited]  = useState([]);
  const [revenueData,  setRevenueData]  = useState([]);
  const [status,       setStatus]       = useState("Connecting...");

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAllData = async () => {
    try {
      setStatus("Loading...");

      const [dailyRes, visitedRes, revenueRes] = await Promise.all([
        fetch(`${baseURL}/api/analysis/daily-trends`),
        fetch(`${baseURL}/api/analysis/most-visited`),
        fetch(`${baseURL}/api/analysis/revenue`),
      ]);

      const [daily, visited, revenue] = await Promise.all([
        dailyRes.json(),
        visitedRes.json(),
        revenueRes.json(),
      ]);

      if (daily.success)   setDailyData(daily.data);
      if (visited.success) setMostVisited(visited.data);
      if (revenue.success) setRevenueData(revenue.data);

      setStatus(`Connected (Last updated: ${new Date().toLocaleTimeString()})`);

    } catch (err) {
      console.error(err);
      setStatus("Connection error");
    }
  };

  return (
    <div className="data-analysis-page">
      <h1>Data Analysis</h1>
      <p className="status">Status: {status}</p>

      <section>
        <h2>Daily Trends (Live)</h2>
        {dailyData.length === 0 ? (
          <p style={{ color: '#bbb', textAlign: 'center', padding: '40px' }}>
            No data yet — will populate after bookings are made
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="visits" stroke="#8884d8" name="Bookings" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </section>

      <section>
        <h2>Most Visited Places (Live)</h2>
        {mostVisited.length === 0 ? (
          <p style={{ color: '#bbb', textAlign: 'center', padding: '40px' }}>
            No destination data yet
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={mostVisited} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="place" type="category" width={80} />
              <Tooltip />
              <Bar dataKey="visits" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      <section>
        <h2>Revenue Analysis (Live)</h2>
        {revenueData.length === 0 ? (
          <p style={{ color: '#bbb', textAlign: 'center', padding: '40px' }}>
            No revenue data yet
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(v) => `Rs. ${v.toLocaleString()}`} />
              <Bar dataKey="revenue" fill="#ffc658" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>
    </div>
  );
}