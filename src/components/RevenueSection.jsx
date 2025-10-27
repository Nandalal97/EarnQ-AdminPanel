// This is the additional section for Revenue Report integrated into your existing component

import React, { useEffect, useState } from 'react';
import axios from 'axios';

const RevenueSection = ({ type, value }) => {
    const [revenueData, setRevenueData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (type === '7days' || (type === 'month' && value) || (type === 'year' && value)) {
            fetchRevenue();
        }
    }, [type, value]);

    const fetchRevenue = async () => {
        setLoading(true);
        try {
            let url = `/report/revenue?range=${type}`;
            if (type === 'month' && value) {
                url += `&month=${value}&year=${new Date().getFullYear()}`;
            } else if (type === 'year' && value) {
                url += `&year=${value}`;
            }

            const res = await axios.get(url);
            setRevenueData(res.data);
        } catch (error) {
            console.error('Error fetching revenue:', error);
        }
        setLoading(false);
    };

    if (loading) return <p>Loading revenue data...</p>;
    if (!revenueData) return null;

    return (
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
                        <p className="text-sm">Subscription Revenue</p>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="future-card p-3">
                        <h5 className="color-primary">₹ {revenueData.contestRevenue}</h5>
                        <p className="text-sm">Contest Revenue</p>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="future-card p-3">
                        <h5 className="color-primary">{revenueData.totalContestBooking}</h5>
                        <p className="text-sm">Contest Bookings</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RevenueSection;
