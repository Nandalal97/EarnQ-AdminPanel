import React, { useEffect, useState } from "react";
import API from "../utils/axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

function Affiliate() {
    const navigate = useNavigate();

    const [affiliates, setAffiliates] = useState([]);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    // ✅ Fetch Affiliates from API
    const fetchAffiliates = async (
        pageNo = 1,
        limitVal = limit,
        query = "",
        status = statusFilter
    ) => {
        try {
            const res = await API.get(`/affiliate/dashboard/all?page=${pageNo}&limit=${limitVal}&search=${encodeURIComponent(query)}&status=${encodeURIComponent(status)}`
            );
            setAffiliates(res.data.affiliates || []);
            setPage(res.data.page || 1);
            setTotalPages(res.data.totalPages || 1);
        } catch (error) {
            console.error(error);
            Swal.fire("Error", "Failed to fetch affiliates", "error");
        }
    };

    // ✅ Initial load
    useEffect(() => {
        fetchAffiliates(page, limit, search, statusFilter);
        // eslint-disable-next-line
    }, [page, limit]);

    // ✅ Debounced search & filter change
    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1); // reset to first page
            fetchAffiliates(1, limit, search, statusFilter);
        }, 500);
        return () => clearTimeout(timer);
    }, [search, limit, statusFilter]);

    // ✅ Change page size
    const handleLimitChange = (e) => {
        const newLimit = parseInt(e.target.value, 10);
        setLimit(newLimit);
        setPage(1);
        fetchAffiliates(1, newLimit, search, statusFilter);
    };
    const handleView=(id)=>{
            navigate('/affiliate/details',{state:id});
    }
    const handleEdit=(id)=>{
            navigate('/affiliate/edit',{state:id});
    }

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <section>
                    <div className="row g-2">
                        <div className="col-12 col-md-12">
                            <div className="future-card p-3">
                                <div className="row  mb-3">
                                    <div className="col-12 col-md-6">
                                        <h5 className="mb-0">Affiliate List</h5>
                                    </div>
                                    <div className="col-12 col-md-6 d-flex justify-content-end gap-2 align-items-center">
                                        <span className="bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                                            onClick={() => navigate('/affiliate/registration')}>
                                           <i class="bi bi-plus-circle"></i> New Affiliator
                                        </span>
                                        <select
                                            className="form-select form-select-sm w-auto"
                                            value={limit}
                                            onChange={handleLimitChange}
                                        >
                                            <option value="5">5</option>
                                            <option value="10">10</option>
                                            <option value="20">20</option>
                                            <option value="50">50</option>
                                        </select>

                                        <select
                                            className="form-select py-1 w-auto"
                                            value={statusFilter}
                                            onChange={(e) => setStatusFilter(e.target.value)}
                                        >
                                            <option value="">All Status</option>
                                            <option value="Pending">Pending</option>
                                            <option value="Approved">Approved</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                    </div>

                                </div>

                                {/* 🔎 Search + Status Filter */}
                                <div className="d-flex mb-3 flex-wrap gap-2">
                                    <input
                                        type="text"
                                        className="form-control me-2"
                                        placeholder="Search by Name, Email, PAN, Aadhar"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>

                                {/* 📋 Table */}
                                <div className="table-responsive">
                                    <table className="table table-bordered table-hover table-sm align-middle">
                                        <thead className="text-sm">
                                            <tr>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Phone</th>
                                                <th>Referral Code</th>
                                                <th>Status</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm">
                                            {affiliates.length > 0 ? (
                                                affiliates.map((aff) => (
                                                    <tr key={aff._id}>
                                                        <td>{aff.name}</td>
                                                        <td>{aff.email}</td>
                                                        <td>{aff.phone || "-"}</td>
                                                        <td>{aff.referralCode}</td>
                                                        <td>
                                                            <span
                                                                className={`badge ${aff.status === "Approved"
                                                                    ? "bg-success"
                                                                    : aff.status === "Rejected"
                                                                        ? "bg-danger"
                                                                        : "bg-warning"
                                                                    }`}
                                                            >
                                                                {aff.status}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="bg-success text-sm p-1 color-white cursor-pointer me-1">
                                                                <i className="far fa-eye" onClick={() => handleView(aff._id)}></i>
                                                            </span>
                                                            <span className="bg-one text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleEdit(aff._id)}>
                                                                <i className="far fa-edit"></i>
                                                            </span>
                                                            {/* <span className="bg-danger text-sm p-1 color-white cursor-pointer me-1">
                                                                <i className="fas fa-trash-alt"></i>
                                                            </span> */}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="6" className="text-center">
                                                        No affiliates found
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>


                                {/* 📑 Pagination */}
                                {totalPages > 1 && (
                                    <div className="d-flex justify-content-between align-items-center mt-2">
                                        <button
                                            className={`border-0 btn-one bg-one text-sm color-white cursor-pointer ${page === 1 ? 'disabled bg-secondary' : ''}`}
                                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                                            disabled={page === 1}
                                        >
                                            Prev
                                        </button>
                                        <span>
                                            Page {page} of {totalPages}
                                        </span>
                                        <button
                                            className={`border-0 btn-one bg-one text-sm color-white cursor-pointer ${page === totalPages ? 'disabled bg-secondary' : ''}`}
                                            onClick={() =>
                                                setPage((p) => Math.min(totalPages, p + 1))
                                            }
                                            disabled={page === totalPages}
                                        >
                                            Next
                                        </button>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Affiliate;
