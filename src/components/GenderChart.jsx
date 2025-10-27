import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import API from "../utils/axios"; // Adjust path

const COLORS = ["#0088FE", "#00C49F", "#FFBB28"];

const GenderChart = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get("/admin/gender-stats");
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching gender stats:", err.message);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="future-card p-3">
      <h6 className="mb-2">Gender</h6>
      <PieChart width={300} height={250}>
        <Pie
          data={data}
          dataKey="value"
          nameKey="gender"
          cx="50%"
          cy="50%"
          outerRadius={70}
          innerRadius={40}
          label
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </div>
  );
};

export default GenderChart;
