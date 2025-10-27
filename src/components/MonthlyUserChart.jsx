import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import API from '../utils/axios';

const MonthlyUserChart = () => {
  const [data, setData] = useState([]);

  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get('/admin/monthly-user-stats');
        const formatted = res.data.data.map(item => ({
          month: monthLabels[item.month - 1],
          count: item.count
        }));
        setData(formatted);
      } catch (err) {
        console.error('Error loading monthly data:', err.message);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="future-card p-3">
      <h6 className="mb-2">Monthly User Registrations</h6>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#6a3df2" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MonthlyUserChart;
