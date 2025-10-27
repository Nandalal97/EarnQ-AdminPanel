import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend, ResponsiveContainer
} from 'recharts';
import API from '../utils/axios';
import { Link } from 'react-router-dom';
import RevenueSection from '../components/RevenueSection';

const COLORS = ['#5c31dcff', '#82ca9d', '#ffc658', '#9ACD32'];
const languageColor = ['#045c5eff', '#7eaf1cff', '#FFD700', '#8B0000', '#36A2EB', '#ff8042', '#228B22', '#A52A2A', '#000080', '#9400D3', '#5c31dcff', '#82ca9d', '#ffc658'];

const Report = () => {
    const [type, setType] = useState('7days');
    const [revenueData, setRevenueData] = useState(null);
    const [value, setValue] = useState('');
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);


    useEffect(() => {
        if (
            type === '7days' ||
            (type === 'month' && value) ||
            (type === 'year' && value)
        ) {
            fetchReport();
        }
    }, [type, value]);



    const fetchReport = async () => {

        setLoading(true);
        try {
            let url = `/report/user-report?type=${type}`;
            if (value && (type === 'month' || type === 'year')) {
                url += `&value=${value}`;
            }

            const res = await API.get(url);
            // console.log(res);

            if (res.data.success) {
                setReport(res.data.data);
            }
        } catch (err) {
            console.error(err);
            alert("Error fetching report.");
        }
        setLoading(false);
    };



    const renderPieChart = (title, data) => {
        const isLanguageChart = title === "Users by Language";
        const colors = isLanguageChart ? languageColor : COLORS;

        return (
            <div className="w-full md:w-1/3 p-2">
                <h3 className="text-lg font-semibold mb-2">{title}</h3>
                <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="count"
                            nameKey="_id"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label
                        >
                            {data.map((_, index) => (
                                <Cell key={index} fill={colors[index % colors.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        );
    };

    const stateColorsShort = {
        "AP": "#228B22",
        "AR": "#F08080",
        "AS": "#DC143C",
        "BR": "#FFCE56",
        "CG": "#2E8B57",
        "GA": "#9400D3",
        "GJ": "#045c5eff",
        "HR": "#A0522D",
        "HP": "#7FFF00",
        "JH": "#4169E1",
        "KA": "#8B0000",
        "KL": "#9932CC",
        "MP": "#9966FF",
        "MH": "#FF6384",
        "MN": "#00FA9A",
        "ML": "#9ACD32",
        "MZ": "#FA8072",
        "NL": "#00BFFF",
        "OD": "#FFD700",
        "PB": "#B22222",
        "RJ": "#0355adff",
        "SK": "#808000",
        "TN": "#FF9F40",
        "TG": "#047246ff",
        "TR": "#D2691E",
        "UP": "#36A2EB",
        "UK": "#8A2BE2",
        "WB": "#1c2d9cff",
        "AN": "#5F9EA0",
        "CH": "#A52A2A",
        "DN": "#F4A460",
        "DL": "#000080",
        "JK": "#800000",
        "LA": "#CD5C5C",
        "PY": "#FF1493"
    };



    // revenew
    useEffect(() => {
        if (type === '7days' || (type === 'month' && value) || (type === 'year' && value)) {
            fetchRevenue();
        }
    }, [type, value]);

    const fetchRevenue = async () => {
        setLoading(true);
        try {
            let url = `/report/revenue?range=${type}`;

            // Month name to number mapping
            const monthMap = {
                January: 1,
                February: 2,
                March: 3,
                April: 4,
                May: 5,
                June: 6,
                July: 7,
                August: 8,
                September: 9,
                October: 10,
                November: 11,
                December: 12
            };

            if (type === 'month' && value) {
                const monthNumber = monthMap[value] || 1; // default to January if invalid
                url += `&month=${monthNumber}&year=${new Date().getFullYear()}`;
            } else if (type === 'year' && value) {
                url += `&year=${value}`;
            }

            const res = await API.get(url);



            setRevenueData(res.data);

        } catch (error) {
            console.error('Error fetching revenue:', error);
        }
        setLoading(false);
    };


    if (loading) return <p>Loading revenue data...</p>;
    if (!revenueData) return null;

    //   console.log(revenueData.planSummary);

    const BillingCyclePieChart = ({ data }) => {
       
        const chartData = Object.entries(data || {})
            .map(([plan, details]) => ({
                name: plan,
                value: parseFloat(details.revenue)
            }))
            .filter(item => item.value > 0);

        return (
            <div className="w-full md:w-1/2 h-80">
                <h6 className="py-2">Revenue by Plan Type</h6>
                <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            dataKey="value"
                            nameKey="name"
                            label
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        );
    };

    return (
        <>
            <div className="wrap-content">
                <div className="container-fluid">
                    <div className='row d-flex justify-content-between align-items-center p-0 m-0'>
                        <div className="col-12 col-md-8 d-flex justify-content-between align-items-center">
                            <h6 className="m-0 p-0">User Report</h6>
                            {report ? (
                                <div className="text-sm">
                                    <span>
                                        From {new Date(report.timeRange.from).toLocaleDateString()} To {new Date(report.timeRange.to).toLocaleDateString()}
                                    </span>
                                </div>
                            ) : null}
                        </div>


                        {/* Filter Section */}
                        <div className="col-12 col-md-4 d-flex gap-1 align-items-center form-group">

                            <select value={type} onChange={(e) => {
                                setType(e.target.value);
                                setValue('');
                            }} className="form-select">
                                <option value="7days">Last 7 Days</option>
                                <option value="month">Monthly</option>
                                <option value="year">Yearly</option>
                            </select>

                            {type === 'month' && (
                                <select value={value} onChange={e => setValue(e.target.value)} className="form-select">
                                    {["Select....", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
                                        .map(month => <option key={month} value={month}>{month}</option>)}
                                </select>
                            )}

                            {type === 'year' && (
                                <select
                                    value={value}
                                    onChange={e => setValue(e.target.value)}
                                    className="form-select"
                                >
                                    <option value="">Select...</option>
                                    {Array.from({ length: 5 }, (_, i) => {
                                        const year = new Date().getFullYear() - i;
                                        return (
                                            <option key={year} value={year}>
                                                {year}
                                            </option>
                                        );
                                    })}
                                </select>
                            )}

                        </div>
                    </div>

                    {loading ? (
                        <p>Loading...</p>
                    ) : report && report.totalUsers > 0 ? (
                        <>

                            <section>
                                <div className="row g-2">
                                    <div className="col-12 col-md-3">
                                        <div className="future-card p-3">
                                            <h5 className="color-primary pb-1"><i className="bi bi-people-fill"></i> {report.totalUsers}</h5>
                                            <p className="text-lg">Total Users <Link to={'/users'}><i className="bi bi-link-45deg color-primary"></i></Link> </p>
                                            <i className="bi bi-people-fill icon1"></i>
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-3">
                                        <div className="future-card p-3">
                                            <h5 className="color-primary pb-1"><i className="bi bi-people-fill"></i> {report.premiumUsers}</h5>
                                            <p className="text-lg">Premium Users <Link to={'//subcription'}><i className="bi bi-link-45deg color-primary"></i></Link> </p>
                                            <i className="bi bi-people-fill icon1"></i>
                                        </div>
                                    </div>

                                    <div className="col-12 col-md-3">
                                        <div className="future-card p-3">
                                            <h5 className="color-primary pb-1"><i className="bi bi-trophy"></i> {report.freeUsers}</h5>
                                            <p className="text-lg">Free Users <Link to={'/users'}><i className="bi bi-link-45deg color-primary"></i></Link> </p>
                                            <i className="bi bi-trophy icon1"></i>
                                        </div>
                                    </div>
                                </div>
                            </section>
                            <div className="row g-2 my-1">
                                <div className="col-12 col-md-3">
                                    <div className="future-card">
                                        {renderPieChart("Users by Gender", report.usersByGender)}

                                    </div>
                                </div>

                                <div className="col-12 col-md-3">
                                    <div className="future-card">
                                        {renderPieChart("Users by Language", report.usersByLanguage)}

                                    </div>
                                </div>
                                <div className="col-12 col-md-6">
                                    <div className="future-card p-3">
                                        <h5 className="mb-3 text-lg font-semibold">Users by State</h5>
                                        <ResponsiveContainer width="100%" height={225}>
                                            <BarChart data={report.usersByState}>
                                                <XAxis dataKey="_id" />
                                                <YAxis allowDecimals={false} />
                                                <Tooltip />
                                                <Legend />
                                                <Bar
                                                    dataKey="count"
                                                    isAnimationActive={false}
                                                >
                                                    {report.usersByState.map((entry, index) => (
                                                        <Cell
                                                            key={`cell-${index}`}
                                                            fill={stateColorsShort[entry._id] || "#ccc"}
                                                        />
                                                    ))}
                                                </Bar>
                                            </BarChart>

                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="future-cards p-2 text-cneter">
                            <p className='text-center text-lg text-muted'> No data found.</p>
                        </div>
                    )}

                </div>

                <div>
                    <section className="mt-3">
                        <h6 className="mb-3">Revenue Report</h6>
                        <div className="row g-2">
                            <div className="col-md-3">
                                <div className="future-card p-3">
                                    <h5 className="color-primary">₹ {revenueData.totalRevenue}</h5>
                                    <p className="text-sm">Total Revenue</p>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="future-card p-3">
                                    <h5 className="color-primary">₹ {revenueData.subscriptionRevenue}</h5>
                                    <p className="text-sm">Subscription Revenue <span className='text-danger ms-1'>({revenueData.subscriptionCount})</span></p>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="future-card p-3">
                                    <h5 className="color-primary">₹ {revenueData.contestRevenue}</h5>
                                    <p className="text-sm">Contest Revenue <span className='text-danger ms-1'>({revenueData.totalContestBooking})</span></p>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="future-card p-3">
                                    <h5 className="color-primary">{revenueData.totalContestBooking}</h5>
                                    <p className="text-sm">Contest Bookings</p>
                                </div>
                            </div>
                        </div>

                        <div className="row my-2 g-2">
                            <div className="col-12 col-md-6">
                                <div className="future-card p-2">
                                    <h6 className="pb-2">Plan Revenue Summary</h6>

                                    <div className="table-responsive pt-2">
                                        <table className="table table-bordered table-striped table-sm text-sm">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="p-2 text-left">Plan</th>
                                                    <th className="p-2 text-right">Users</th>
                                                    <th className="p-2 text-right">Revenue (₹)</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {Object.entries(revenueData.planSummary || {}).map(([plan, data]) => (
                                                    <tr key={plan} className="border-t">
                                                        <td className="p-2">{plan}</td>
                                                        <td className="p-2 text-right">{data.users}</td>
                                                        <td className="p-2 text-right">₹{data.revenue || "0.00"}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                


                            </div>
                            <div className="col-12 col-md-4">
                            <div className="future-card p-2">
                             {revenueData?.planSummary && (
                                    <BillingCyclePieChart data={revenueData.planSummary} />
                                )}

                            </div>
                            </div>
                        </div>
                    </section>
                </div>

            </div>
        </>

    );
};

export default Report;
