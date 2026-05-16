import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const defaultOptions = {
  responsive: true,
  plugins: {
    legend: {
      position: "top",
      labels: { color: "#e6edf3", font: { size: 12 }, boxWidth: 14, padding: 16 },
    },
    title: {
      display: true,
      text: "Holdings",
      color: "#e6edf3",
      font: { size: 14, weight: "600" },
      padding: { bottom: 16 },
    },
    tooltip: {
      backgroundColor: "#21262d",
      titleColor: "#e6edf3",
      bodyColor: "#8b949e",
      borderColor: "#30363d",
      borderWidth: 1,
    },
  },
  scales: {
    x: {
      ticks: { color: "#e6edf3", font: { size: 12 } },
      grid: { color: "rgba(255,255,255,0.06)" },
      border: { color: "#21262d" },
    },
    y: {
      ticks: { color: "#e6edf3", font: { size: 12 } },
      grid: { color: "rgba(255,255,255,0.06)" },
      border: { color: "#21262d" },
    },
  },
};

export function VerticalGraph({ data, options }) {
  return <Bar options={options || defaultOptions} data={data} />;
}
