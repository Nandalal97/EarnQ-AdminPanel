import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/axios';
import { getAuthToken } from '../utils/getAuthToken';
function Subcription() {

    const navigate = useNavigate();
 const handleView = (subscription) => {
//   console.log('Navigating with userId:', subscription.userId);
  navigate('/subcription/details', { state: { userId: subscription.userId } });
};



    const months = [
        { value: '01', name: 'January' }, { value: '02', name: 'February' },
        { value: '03', name: 'March' }, { value: '04', name: 'April' },
        { value: '05', name: 'May' }, { value: '06', name: 'June' },
        { value: '07', name: 'July' }, { value: '08', name: 'August' },
        { value: '09', name: 'September' }, { value: '10', name: 'October' },
        { value: '11', name: 'November' }, { value: '12', name: 'December' }
    ];
    const years = Array.from({ length: 3 }, (_, i) => new Date().getFullYear() - i);

    const [subscriptions, setSubscriptions] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [searchDate, setSearchDate] = useState('');
    const [searchMonth, setSearchMonth] = useState('');
    const [searchYear, setSearchYear] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [count, setCount] = useState(0);

    useEffect(() => {
        fetchSubscriptions();
    }, [searchText, searchDate, searchMonth, searchYear, page]);

    const fetchSubscriptions = async () => {

         const token = getAuthToken();
        try {
            const params = {
                page,
                limit,
            };

            if (searchText) {
                if (searchText.includes('@')) params.email = searchText;
                else params.phone = searchText;
            }

            if (searchDate) params.date = searchDate;
            if (searchMonth) params.month = searchMonth;
            if (searchYear) params.year = searchYear;

            const res = await API.get('/subscription/getAll', { params },{
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

            setSubscriptions(res.data.subscriptions || []);
            setCount(res.data.count || 0);
        } catch (err) {
            console.error('Failed to fetch subscriptions:', err);
        }
    };

    const handlePageChange = (dir) => {
        if (dir === 'prev' && page > 1) setPage(page - 1);
        else if (dir === 'next' && count === limit) setPage(page + 1);
    };

    const resetOtherFilters = (type) => {
        if (type === 'text') {
            setSearchDate('');
            setSearchMonth('');
            setSearchYear('');
        } else {
            setSearchText('');
        }
        setPage(1);
    };

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <Link to="/" className="backBtn">
                    <i className="fas fa-long-arrow-alt-left"></i>
                </Link>
                <section>
                    <div className="row g-2">
                        <div className="col-12">
                            <div className="future-card p-3">
                                
                                    <h5 className='mb-3'>Subscription List <small>({count})</small></h5>

                                    <div className="row g-2 mb-3">
                                        <div className="col-md-5">
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Search by email or phone"
                                                value={searchText}
                                                onChange={(e) => {
                                                    setSearchText(e.target.value);
                                                    resetOtherFilters('text');
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-3">
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={searchDate}
                                                onChange={(e) => {
                                                    setSearchDate(e.target.value);
                                                    resetOtherFilters('date');
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-2">
                                            <select
                                                className="form-select"
                                                value={searchMonth}
                                                onChange={(e) => {
                                                    setSearchMonth(e.target.value);
                                                    resetOtherFilters('date');
                                                }}
                                            >
                                                <option value="">Select Month</option>
                                                {months.map(m => <option key={m.value} value={m.value}>{m.name}</option>)}
                                            </select>
                                        </div>
                                        <div className="col-md-2">
                                            <select
                                                className="form-select"
                                                value={searchYear}
                                                onChange={(e) => {
                                                    setSearchYear(e.target.value);
                                                    resetOtherFilters('date');
                                                }}
                                            >
                                                <option value="">Select Year</option>
                                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="table-responsive">
                                        <table className="table table-sm table-bordered table-striped">
                                            <thead>
                                                <tr>
                                                    <th>Name</th>
                                                    <th>Email</th>
                                                    <th>Phone</th>
                                                    <th>Billing Cycle</th>
                                                    <th>Start</th>
                                                    <th>End</th>
                                                    <th>Price</th>
                                                    <th>Discount</th>
                                                    <th>Paid</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {subscriptions.length === 0 && (
                                                    <tr><td colSpan="10" className="text-center">No subscriptions found</td></tr>
                                                )}
                                                {subscriptions.map((s, index) => (
                                                    <tr key={index}>
                                                        <td>{s.fullName}</td>
                                                        <td>{s.email}</td>
                                                        <td>{s.phone}</td>
                                                        <td>{s.billingCycle}</td>
                                                        <td>{new Date(s.startDate).toLocaleDateString('en-IN', {
                                                            day: 'numeric', month: 'short', year: 'numeric'
                                                        })}</td>
                                                        <td>{new Date(s.endDate).toLocaleDateString('en-IN', {
                                                            day: 'numeric', month: 'short', year: 'numeric'
                                                        })}</td>
                                                        <td>₹{s.basePrice}</td>
                                                        <td>{s.discount}%</td>
                                                        <td>₹{s.payAmount}</td>
                                                        <td><button className="border-0 btn-one bg-one text-sm color-white cursor-pointer py-0"  onClick={() => handleView(s)}>View</button></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="d-flex justify-content-between mt-3">
                                        <span
                                            className={`btn-one bg-one text-sm color-white cursor-pointer ${page === 1 ? 'disabled bg-secondary' : ''}`}
                                            onClick={() => handlePageChange('prev')}
                                        >
                                            Prev
                                        </span>
                                        <span
                                            className={`btn-one bg-one text-sm color-white cursor-pointer ${count < limit ? 'disabled bg-secondary' : ''}`}
                                            onClick={() => handlePageChange('next')}
                                        >
                                            Next
                                        </span>
                                    </div>

                               
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Subcription;
