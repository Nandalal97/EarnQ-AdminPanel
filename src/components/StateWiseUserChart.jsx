import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import API from '../utils/axios';

const StateWiseUserChart = () => {
  const [states, setStates] = useState([]);
  const [counts, setCounts] = useState([]);

  useEffect(() => {
  const fetchStatewiseData = async () => {
    try {
      const res = await API.get('/admin/user-state-stats');
      const data = res.data.data;

      const stateNameMap = {
        AP: 'Andhra Pradesh',
        AR: 'Arunachal Pradesh',
        AS: 'Assam',
        BR: 'Bihar',
        CG: 'Chhattisgarh',
        GA: 'Goa',
        GJ: 'Gujarat',
        HR: 'Haryana',
        HP: 'Himachal Pradesh',
        JH: 'Jharkhand',
        KA: 'Karnataka',
        KL: 'Kerala',
        MP: 'Madhya Pradesh',
        MH: 'Maharashtra',
        MN: 'Manipur',
        ML: 'Meghalaya',
        MZ: 'Mizoram',
        NL: 'Nagaland',
        OD: 'Odisha',
        PB: 'Punjab',
        RJ: 'Rajasthan',
        SK: 'Sikkim',
        TN: 'Tamil Nadu',
        TS: 'Telangana',
        TR: 'Tripura',
        UP: 'Uttar Pradesh',
        UK: 'Uttarakhand',
        WB: 'West Bengal',
        DL: 'Delhi',
        JK: 'Jammu & Kashmir',
        LA: 'Ladakh',
        AN: 'Andaman & Nicobar',
        CH: 'Chandigarh',
        DN: 'Dadra & Nagar Haveli',
        DD: 'Daman & Diu',
        PY: 'Puducherry'
      };

      setStates(data.map(item => stateNameMap[item.state] || item.state));
      setCounts(data.map(item => item.count));
    } catch (error) {
      console.error(error);
    }
  };

  fetchStatewiseData();
}, []);


 const options = {
  chart: {
    type: 'bar',
    toolbar: { show: true },
    
  },
  colors: ['#6a3df2'],
  title: {
    text: 'Total Users Per State',
    align: 'center'
  },
  plotOptions: {
    bar: {
      horizontal: true,
      dataLabels: {
        position: 'center'
      }
    }
  },
  dataLabels: {
    enabled: true,
    style: {
      colors: ['#fff'] // white text for readability
    },
    formatter: val => `${val}`
  },
  xaxis: {
    categories: states,
      
    title: {
      text: 'User Count'
    }
  },
  yaxis: {
    // title: {
    //   text: 'State'
    // },
       labels: {
      rotate: -45 
    },
  },
  tooltip: {
    y: {
      formatter: val => `${val} users`
    }
  }
};

  const series = [
    {
      name: 'Users',
      data: counts
    }
  ];

  return (
     <div className="future-card p-3">
      <div style={{ width: '100%', height: 450 }}>
      <Chart options={options} series={series} type="bar" height={450} />
    </div>

     </div>
   
  );
};

export default StateWiseUserChart;
