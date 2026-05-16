import React from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

const options = {
  plugins: {
    legend: {
      position: "top",
      labels: {
        color: "#e6edf3",
        font: { size: 11 },
        boxWidth: 14,
        padding: 12,
      },
    },
    tooltip: {
      backgroundColor: "#21262d",
      titleColor: "#e6edf3",
      bodyColor: "#8b949e",
      borderColor: "#30363d",
      borderWidth: 1,
      callbacks: {
        label: (ctx) => ` Price: ${ctx.parsed}`,
      },
    },
  },
};

export function DoughnutChart({ data }) {
  return <Doughnut data={data} options={options} />;
}
