import React, { useEffect, useState } from "react";
import API from "../utils/axios";
import Swal from "sweetalert2";
const CurrentAffairsMcq = () => {
    const currentYear = new Date().getFullYear();
    const lastFiveYears = Array.from({ length: 5 }, (_, i) => currentYear - i);
    const [mcqs, setMcqs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lang, setLang] = useState("en");
    const [month, setMonth] = useState('');
    const [year, setYear] = useState(currentYear);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [totalMCQs, setTotalMCQs] = useState(0);
    const [totalPages, setTotalPages] = useState(1);


    // modal state
    const [showModal, setShowModal] = useState(false);
    const [editingMcq, setEditingMcq] = useState(null);

    // fetch mcqs
    const fetchMcqs = async () => {
        try {
            setLoading(true);
            const res = await API.get("/news/all/mcq", {
                params: { lang, page, limit, month, year },
            });
            if (res.data.success) {
                setMcqs(res.data.data);
                setTotalPages(res.data.totalPages);
                setTotalMCQs(res.data.totalMCQs)
            } else {
                setError("Failed to fetch MCQs");
            }
        } catch (err) {
            setError("Error fetching MCQs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMcqs();
    }, [lang, page, limit, month, year]);

    // truncate
    const truncateText = (text, maxLength) =>
        !text ? "" : text.length > maxLength ? text.substring(0, maxLength) + "..." : text;

    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        const date = new Date(dateStr);
        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };
    // edit modal open
    const editQuestion = (mcq) => {
        setEditingMcq({ ...mcq }); // clone so we don’t edit original
        setShowModal(true);
    };
    // handle update API
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await API.put(`/news/mcq/update/${editingMcq.mcqId}/${lang}`, editingMcq);
            if (res.data.success) {
                setShowModal(false);
                fetchMcqs(); // refresh list
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Update successfully',
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true,
                    customClass: { popup: 'custom-toast' }
                });
            } else {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'error',

                    title: 'Failed to update MCQ',
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true,
                    confirmButtonText: 'OK',
                    customClass: { popup: 'custom-toast-error' }
                })
            }
        } catch (err) {
            console.error(err);
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'error',
                title: 'Failed to update MCQ',
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true,
                confirmButtonText: 'OK',
                customClass: { popup: 'custom-toast-error' }
            })
        }
    };

    // delete
    const handleDelete = async (mcqId) => {
        const result = await Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
            customClass: {
                popup: 'small-alert',
                confirmButton: 'custom-confirm-btn',
                cancelButton: 'custom-cancel-btn',
            },
        });

        if (result.isConfirmed) {
            try {
                const res = await API.delete(`/news/mcq/delete/${mcqId}`);
                if (res.data.success) {
                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        icon: 'success',
                        title: 'delete successfully',
                        showConfirmButton: false,
                        timer: 2000,
                        timerProgressBar: true,
                        customClass: { popup: 'custom-toast' }
                    });
                    fetchMcqs();
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Error!",
                        text: res.data.message,
                        confirmButtonText: 'OK',
                        customClass: {
                            popup: 'small-alert',
                            confirmButton: 'custom-confirm-btn',
                        },
                    });
                }
            } catch (err) {
                Swal.fire({
                    icon: "error",
                    title: "Server Error!",
                    text: err.message,
                    confirmButtonText: 'OK',
                    customClass: {
                        popup: 'small-alert',
                        confirmButton: 'custom-confirm-btn',
                    },
                });
            }
        }
    };

    return (
        <>
            <div className="wrap-content" id="content">
                <div className="container-fluid">
                    <section>
                        <div className="future-card p-3">
                            <h5 className="text-lg mb-3">Current Affairs ({totalMCQs})</h5>

                            {/* Language selector */}

                            <div className="row g-2 mb-2">
                            <div className="col-6 col-md-3">
                               <select className="form-select" value={lang}
                                    onChange={(e) => {
                                        setLang(e.target.value);
                                        setPage(1);
                                    }}   >
                                    <option value="en">English</option>
                                    <option value="hi">Hindi</option>
                                    <option value="bn">Bengali</option>
                                    <option value="mr">Marathi</option>
                                    <option value="gu">Gujarati</option>
                                    <option value="pa">Punjabi</option>
                                    <option value="ta">Tamil</option>
                                    <option value="te">Telugu</option>
                                    <option value="ka">Kannada</option>
                                    <option value="or">Oriya</option>
                                </select>

                            </div>
                            <div className="col-6 col-md-3">
                                <select className="form-select"
                                    value={limit} onChange={(e) => {
                                        setLimit(Number(e.target.value));
                                        setPage(1);
                                    }} >
                                    <option value={5}>5</option>
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                </select>
                            </div>
                            <div className="col-6 col-md-3">
                            <select className="form-select"
                                    value={month}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setMonth(val === "" ? null : Number(val));
                                    }}>
                                    <option value="">Select Month</option>
                                    <option value={1}>January</option>
                                    <option value={2}>February</option>
                                    <option value={3}>March</option>
                                    <option value={4}>April</option>
                                    <option value={5}>May</option>
                                    <option value={6}>June</option>
                                    <option value={7}>July</option>
                                    <option value={8}>August</option>
                                    <option value={9}>September</option>
                                    <option value={10}>October</option>
                                    <option value={11}>November</option>
                                    <option value={12}>December</option>
                                </select>

                            </div>
                            <div className="col-6 col-md-3">
                            <select className="form-select" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                                    {lastFiveYears.map((y) => (
                                        <option key={y} value={y}>{y}</option>
                                    ))}
                                </select>

                            </div>
                            </div>

                            {/* Table */}
                            <div className="table-responsive">
                                {loading ? (
                                    <div className="text-center text-sm p-3">Loading...</div>
                                ) : error ? (
                                    <div className="alert text-sm border-0 alert-danger">{error}</div>
                                ) : (
                                    <>
                                        <table className="table table-sm text-sm table-bordered table-striped">
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th>Questions</th>
                                                    <th>Option A</th>
                                                    <th>Option B</th>
                                                    <th>Option C</th>
                                                    <th>Option D</th>
                                                    <th>Correct</th>
                                                    <th>Date</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {mcqs.length < 1 ? (
                                                    <tr>
                                                        <td colSpan="9" className="text-center text-sm text-muted">
                                                            No MCQs found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    mcqs.map((mcq, index) => (
                                                        <tr key={mcq.mcqId}>
                                                            <td>{(page - 1) * limit + index + 1}</td>
                                                            <td>{truncateText(mcq.question, 30)}</td>
                                                            <td>{truncateText(mcq.options?.a, 20)}</td>
                                                            <td>{truncateText(mcq.options?.b, 20)}</td>
                                                            <td>{truncateText(mcq.options?.c, 20)}</td>
                                                            <td>{truncateText(mcq.options?.d, 20)}</td>
                                                            <td>{mcq.answer?.toUpperCase()}</td>
                                                            <td>{formatDate(mcq.createdAt)}</td>
                                                            <td>
                                                                <span
                                                                    className="text-primary text-lg cursor-pointer me-2"
                                                                    onClick={() => editQuestion(mcq)}
                                                                >
                                                                    <i className="fas fa-edit"></i>
                                                                </span>
                                                                <span
                                                                    className="bg-danger text-sm p-1 text-white cursor-pointer"
                                                                    onClick={() => handleDelete(mcq.mcqId)}
                                                                >
                                                                    <i className="fas fa-trash-alt"></i>
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>

                                        {/* Pagination */}
                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center mt-3">
                                                <button className={`btn-one border-0 bg-one text-sm color-white cursor-pointer ${page === 1 ? 'bg-secondary' : ''
                                                    }`}
                                                    disabled={page === 1}
                                                    onClick={() => setPage(page - 1)}
                                                >
                                                    <i className="bi bi-arrow-left-short"></i> Prev
                                                </button>

                                                <span className="text-sm">
                                                    Page {page} of {totalPages}
                                                </span>

                                                <button className={`btn-one border-0 bg-one text-sm color-white cursor-pointer ${page === totalPages ? 'bg-secondary' : ''
                                                    }`}
                                                    disabled={page === totalPages}
                                                    onClick={() => setPage(page + 1)}
                                                >
                                                    Next <i className="bi bi-arrow-right-short"></i>
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            {/* Edit Modal */}
            {showModal && editingMcq && (
                <div className="modal show fade d-block" tabIndex="-1" role="dialog">
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content text-sm">
                            <form onSubmit={handleUpdate}>
                                <div className="modal-header py-2 color-two">
                                    <h5 className="text-lg">Edit MCQ</h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => setShowModal(false)}
                                    ></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-2">
                                        <label>Question</label>
                                        <textarea
                                            className="form-control"
                                            value={editingMcq.question}
                                            onChange={(e) =>
                                                setEditingMcq({ ...editingMcq, question: e.target.value })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="row">
                                        {["a", "b", "c", "d"].map((opt) => (
                                            <div className="col-md-6 mb-2" key={opt}>
                                                <label>Option {opt.toUpperCase()}</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={editingMcq.options?.[opt] || ""}
                                                    onChange={(e) =>
                                                        setEditingMcq({
                                                            ...editingMcq,
                                                            options: { ...editingMcq.options, [opt]: e.target.value },
                                                        })
                                                    }
                                                    required
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mb-2">
                                        <label>Correct Answer</label>
                                        <select
                                            className="form-select"
                                            value={editingMcq.answer}
                                            onChange={(e) =>
                                                setEditingMcq({ ...editingMcq, answer: e.target.value })
                                            }
                                            required
                                        >
                                            <option value="">Select Correct Option</option>
                                            <option value="a">A</option>
                                            <option value="b">B</option>
                                            <option value="c">C</option>
                                            <option value="d">D</option>
                                        </select>
                                    </div>
                                    <div className="mb-2">
                                        <label>Explanation</label>
                                        <textarea
                                            className="form-control"
                                            value={editingMcq.explanation || ""}
                                            onChange={(e) =>
                                                setEditingMcq({ ...editingMcq, explanation: e.target.value })
                                            }
                                        />
                                    </div>
                                    <div className="mt-3">
                                        <button type="submit" className="btn-one bg-one text-sm color-white cursor-pointer border-0">
                                            Save Changes
                                        </button>
                                    </div>
                                </div>

                            </form>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default CurrentAffairsMcq;
