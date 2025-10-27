import React, { useEffect, useState } from "react";
import axios from "axios";
import API from "../utils/axios";
import Swal from "sweetalert2";
import { Link, useNavigate } from 'react-router-dom';

const Withdrawals = () => {
     const navigate = useNavigate();
    const [withdrawals, setWithdrawals] = useState([]);
    const [statusFilter, setStatusFilter] = useState("pending");
    const [monthFilter, setMonthFilter] = useState(1);
    const [nextId, setNextId] = useState(null);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(false);

    const limit = 10;

    const fetchWithdrawals = async (reset = false) => {
        if (loading) return;
        setLoading(true);

        try {
            const params = {
                status: statusFilter,
                months: monthFilter,
                limit,
            };
            if (nextId && !reset) params.nextId = nextId;

            const res = await API.get("/admin/withdrawals", { params });
            console.log(res.data);
            

            setWithdrawals(res.data.withdrawals);
            setNextId(res.data.nextId);
            setHasMore(res.data.hasMore);
        } catch (err) {
            console.error("Failed to fetch withdrawals", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setNextId(null);
        fetchWithdrawals(true);
    }, [statusFilter, monthFilter]);

    const handleStatusChange = (e) => {
        setStatusFilter(e.target.value);
    };

    const handleMonthChange = (e) => {
        setMonthFilter(e.target.value);
    };

    const updateStatus = async (id, newStatus, currentStatus) => {
        if (currentStatus === "completed") return;
        if (currentStatus !== "pending" && newStatus === "pending") return;

        const confirm = await Swal.fire({
            title: "Confirm",
            text: `Change status to "${newStatus}"?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes, Change",
            cancelButtonText: "Cancel",
            customClass: { popup: "small-alert" },
        });

        if (!confirm.isConfirmed) return;

        try {
            const res = await API.put("/referral/appove", {
                withdrawalId: id,
                status: newStatus,
            });

            Swal.fire({
                title: "Success",
                text: res.data.msg,
                icon: "success",
                timer: 2000,
                showConfirmButton: false,
                customClass: { popup: "small-alert" },
            });

            fetchWithdrawals(true);
        } catch (err) {
            Swal.fire({
                title: "Error",
                text: err.response?.data?.msg || "Failed to update status",
                icon: "error",
                customClass: { popup: "small-alert" },
            });
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "completed":
                return "text-success";
            case "rejected":
                return "text-danger";
            case "approved":
                return "text-primary";
            default:
                return "";
        }
    };
 const handleView = (id) => {

  navigate('/userSummary', { state: { userId: id } });
};


    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <section>
                    <div className="future-card p-3">
                       
                            <h6 className="mb-3">Withdrawal Requests</h6>

                            <div className="d-flex gap-3 mb-3">
                                <select
                                    className="form-select w-auto"
                                    value={statusFilter}
                                    onChange={handleStatusChange}
                                >
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                    <option value="completed">Completed</option>
                                </select>

                                <select
                                    className="form-select w-auto"
                                    value={monthFilter}
                                    onChange={handleMonthChange}
                                >
                                    <option value="1">Last 1 Month</option>
                                    <option value="2">Last 2 Months</option>
                                    <option value="3">Last 3 Months</option>
                                    <option value="6">Last 6 Months</option>
                                    <option value="12">Last 12 Months</option>
                                </select>
                            </div>

                            <table className="table table-bordered table-sm align-middle">
                                <thead className="text-sm">
                                    <tr>
                                        <th>User</th>
                                        <th>Number</th>
                                        <th>Email</th>
                                        <th>Amount</th>
                                        <th>Method</th>
                                        <th>AC No./UPI</th>
                                        <th>Bank Name</th>
                                        <th>IFSC Code</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th>action</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {withdrawals.map((w) => (
                                        <tr key={w._id}>
                                            <td>{w.userId?.first_name} {w.userId?.last_name}</td>
                                            <td>{w.phoneNumber}</td>
                                            <td>{w.userId.email}</td>
                                            <td>₹{w.amount}</td>
                                            <td>{w.paymentMethod}</td>
                                            <td>{w.accountNumber || w.upiId}</td>
                                            <td>{w.bankName || ''}</td>
                                            <td>{w.ifscCode || ''}</td>
                                            <td>
                                                <select
                                                    className={`form-select py-0 border-0 ${getStatusColor(w.status)}`}
                                                    value={w.status}
                                                    disabled={w.status === "completed"}
                                                    onChange={(e) => updateStatus(w._id, e.target.value, w.status)}
                                                >

                                                    <option value="pending">Pending</option>
                                                    <option value="approved" disabled={w.status !== "pending"}>Approved</option>
                                                    <option value="rejected" disabled={w.status !== "pending"}>Rejected</option>
                                                    <option value="completed" disabled={w.status !== "approved"}>Completed</option>
                                                </select>
                                            </td>
                                            <td>{new Date(w.updatedAt).toLocaleDateString()}</td>
                                            <td ><span className="bg-success text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleView(w.userId?._id)}>
                                <i className="far fa-eye"></i>
                              </span></td>
                                        </tr>
                                    ))}
                                    {withdrawals.length === 0 && !loading && (
                                        <tr>
                                            <td colSpan="11" className="text-center text-muted text-lg">No data found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>

                            <div className="text-end mt-3">
                                <button
                                    className="btn-one bg-one text-sm color-white cursor-pointer border-0"
                                    onClick={() => fetchWithdrawals()}
                                    disabled={!hasMore || loading}
                                >
                                    Next →
                                </button>
                            </div>
                        
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Withdrawals;
