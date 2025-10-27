import React, { useEffect, useState } from 'react';
import API from '../utils/axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const ContestScoreboard = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const contest = state?.contest;
    const contestId = contest._id;

    const [scoreboard, setScoreboard] = useState([]);
    const [existingWinners, setExistingWinners] = useState([]); // ✅ new state
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        const fetchScoreboard = async () => {
            setLoading(true);
            try {
                const res = await API.get(`/contest/scoreboard/${contestId}?page=${page}&limit=${limit}`);
                if (res.data.success) {
                    setScoreboard(res.data.data);
                    setTotal(res.data.total);
                }
            } catch (err) {
                console.error('Failed to fetch scoreboard:', err);
            } finally {
                setLoading(false);
            }
        };

        const fetchWinners = async () => {
            try {
                const res = await API.get(`/contest/winner/${contestId}`);
                console.log(res.data);
                
                if (Array.isArray(res.data)) {
                    setExistingWinners(res.data);
                }
            } catch (err) {
                console.error("Failed to fetch winners:", err);
            }
        };

        if (contestId) {
            fetchScoreboard();
            fetchWinners();
        }
    }, [contestId, page, limit]);

    const handlePrev = () => {
        if (page > 1) setPage(page - 1);
    };

    const handleNext = () => {
        if (page * limit < total) setPage(page + 1);
    };

    const handleLimitChange = (e) => {
        setLimit(Number(e.target.value));
        setPage(1);
    };

    const handelWinner = async (userId) => {
        try {
            const winner = scoreboard.find(user => user.userId === userId);
            if (!winner) {
                Swal.fire({
                    title: "User not found",
                    icon: "warning",
                    customClass: { popup: 'small-alert' }
                });
                return;
            }

            const alreadyWinner = existingWinners.some(w => w.userId?._id === userId);
            if (alreadyWinner) {
                Swal.fire({
                    title: "Already marked",
                    text: "This user is already marked as a winner.",
                    icon: "worning",
                    customClass: { popup: 'small-alert' }
                });
                return;
            }

            const payload = {
                userId: winner.userId,
                contestId: contestId,
                score: winner.score.toString(),
                rank: winner.rank.toString(),
                prizeAmount: contest.prizeAmount?.toString() || "0"
            };

            const res = await API.post('/contest/winner/add', payload);
            if (res.data.status) {
                Swal.fire({
                    title: "<span style='color:green;'>Success</span>",
                    text: "Winner marked successfully!",
                    showConfirmButton: false,
                    timer: 3000,
                    customClass: { popup: 'small-alert2' }
                });

                setExistingWinners(prev => [...prev, { userId: { _id: winner.userId } }]);
            } else {

                Swal.fire({
                    title: "Failed",
                    text: "Failed to mark winner.",
                    icon: "warning",
                    customClass: { popup: 'small-alert' }
                });
            }
        } catch (error) {
            console.error("Error while adding winner:", error);
            Swal.fire({
                title: "Error",
                text: "Something went wrong.",
                icon: "warning",
                customClass: { popup: 'small-alert' }
            });
        }
    };

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <Link to="/contest" className="backBtn">
                    <i className="fas fa-long-arrow-alt-left"></i>
                </Link>
                <section>
                    <div className="future-card p-3">
                        <h5 className="card-title pb-2">{contest.title}</h5>

                        {/* Limit Selector */}
                        <div className="mb-3 d-flex align-items-center gap-2">
                            <label className="form-label mb-0">Show:</label>
                            <select className="form-select form-select-sm w-auto py-0" value={limit} onChange={handleLimitChange}>
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                        </div>

                        {loading ? (
                            <p>Loading...</p>
                        ) : scoreboard.length === 0 ? (
                            <p className='text-center text-muted text-lg'>No Result found.</p>
                        ) : (
                            <>
                                <div className="table-responsive">
                                    <table className="table table-bordered table-hover table-sm align-middle">
                                        <thead className="text-sm">
                                            <tr>
                                                <th>Rank</th>
                                                <th>Name</th>
                                                <th>Phone</th>
                                                <th>Email</th>
                                                <th>Score</th>
                                                <th>Correct</th>
                                                <th>Wrong</th>
                                                <th>Skipped</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm">
                                            {scoreboard.map((user) => (
                                                <tr key={user.userId}>
                                                    <td>{user.rank}</td>
                                                    <td>{user.name}</td>
                                                    <td>{user.phone}</td>
                                                    <td>{user.email}</td>
                                                    <td>{user.score}</td>
                                                    <td>{user.correct}</td>
                                                    <td>{user.wrong}</td>
                                                    <td>{user.skipped}</td>
                                                    <td>
                                                        {existingWinners.some(w => w.userId?._id === user.userId) ? (

                                                            <span className="bg-success text-sm p-1 color-white cursor-pointer me-1 disabled">
                                                                <i className="fas fa-trophy text-warning"></i> Winner
                                                            </span>
                                                        ) : (
                                                            <span className="bg-one text-sm p-1 color-white cursor-pointer me-1" onClick={() => handelWinner(user.userId)}>
                                                                <i className="fas fa-trophy"></i> Mark Winner
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                {total > 10 && (
                                    <div className="d-flex justify-content-between align-items-center mt-3">
                                        <button
                                            className={`btn-one border-0 bg-one text-sm color-white cursor-pointer ${page === 1 ? 'disabled bg-secondary' : ''}`}
                                            onClick={() => page > 1 && handlePrev()}
                                        >
                                            ← Prev
                                        </button>

                                        <span className="text-muted">Page {page}</span>

                                        <button
                                            className={`btn-one border-0 bg-one text-sm color-white cursor-pointer ${page * limit >= total ? 'disabled bg-secondary' : ''}`}
                                            onClick={() => page * limit < total && handleNext()}
                                        >
                                            Next →
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default ContestScoreboard;
