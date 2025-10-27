import React, { useEffect, useState } from 'react';
import API from '../utils/axios';
import {Link, useNavigate } from 'react-router-dom';

const ContestStats = () => {
    const navigate = useNavigate();
    const [contestStats, setContestStats] = useState([]);
    const [filteredStats, setFilteredStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await API.get('/contest/stats');
                console.log(res.data);
                
                setContestStats(res.data.data || []);
                setFilteredStats(res.data.data || []);
            } catch (error) {
                console.error("Error fetching contest stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    useEffect(() => {
        const filtered = contestStats.filter(contest =>
            contest.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredStats(filtered);
        setCurrentPage(1); // Reset to page 1 on new search
    }, [searchTerm, contestStats]);

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentData = filteredStats.slice(indexOfFirst, indexOfLast);

    const totalPages = Math.ceil(filteredStats.length / itemsPerPage);

    const handlePrev = () => {
        if (currentPage > 1) setCurrentPage(prev => prev - 1);
    };

    const handleNext = () => {
        if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
    };


    const handleView = (contest) => {
        navigate('/contest/Booking-details', { state: { contest: contest } });
    };

    return (
        <>
            <div className="wrap-content" id="content">
                <div className="container-fluid">
                   <Link to="/contest" className="backBtn">
                  <i className="fas fa-long-arrow-alt-left"></i>
                </Link>
                    <section>
                        <div className="future-card p-3">
                            <h5 className='text-lg mb-3'>Contest Stats</h5>

                            {/* 🔍 Search Bar */}
                            <div className="mb-3">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search by contest title..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="table-responsive">
                                <table className="table table-bordered table-hover table-sm align-middle">
                                    <thead className="text-sm">
                                        <tr>
                                            <th>Title</th>
                                            <th>Total Bookings</th>
                                            <th>Total Order Amount (₹)</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {currentData.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="text-center">No contests found</td>
                                            </tr>
                                        ) : (
                                            currentData.map((contest) => (
                                                <tr key={contest.contestId}>
                                                    <td>{contest.title}</td>
                                                    <td>{contest.totalBookings}</td>
                                                    <td>{contest.totalOrderAmount.toFixed(2)}</td>
                                                    <td style={{ color: contest.isExpired ? 'red' : 'green' }}>
                                                        {contest.isExpired ? 'Expired' : 'Active'}
                                                    </td>
                                                    <td >
                                                        <span className="bg-success text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleView(contest)}>
                                                            <i className="far fa-eye"></i>
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* ⬅️➡️ Pagination */}
                            {totalPages > 1 && (
                                <div className="d-flex justify-content-between mt-3">

                                    <span className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === 1 ? 'disabled bg-secondary' : ''}`} onClick={handlePrev} disabled={currentPage === 1}>← Prev</span>
                                    <span className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === totalPages ? 'disabled bg-secondary' : ''}`} onClick={handleNext} disabled={currentPage === totalPages}>Next →</span>

                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
};

export default ContestStats;
