import React, { useEffect, useState } from 'react';
import API from '../utils/axios';

function Contact() {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [totalPages, setTotalPages] = useState(1);

    const [filterDate, setFilterDate] = useState('');
    const [filterMonth, setFilterMonth] = useState('');
    const [filterYear, setFilterYear] = useState('');

    useEffect(() => {
        fetchContacts();
    }, [page, limit, filterDate, filterMonth, filterYear]);

    const fetchContacts = async () => {
        setLoading(true);
        setError('');
        try {
            const params = {
                page,
                limit,
            };
            if (filterDate) params.date = filterDate;
            if (filterMonth) params.month = filterMonth;
            if (filterYear) params.year = filterYear;

            const res = await API.get('/contacts/allContact', { params });

            if (res.data.success && res.data.status === 1) {
                setContacts(res.data.data);
                setTotalPages(res.data.totalPages || 1);
            } else {
                setError('Failed to fetch contact list.');
            }
        } catch (err) {
            setError('Error fetching contacts.');
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (dir) => {
        if (dir === 'prev' && page > 1) setPage(page - 1);
        else if (dir === 'next' && page < totalPages) setPage(page + 1);
    };

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <div className="future-card p-3">
                    <h4 className="mb-3 text-lg">Contact Submissions</h4>

                    {/* Filters */}
                    <div className="row g-2 mb-3">
                        <div className="col-md-3">
                            <input
                                type="date"
                                className="form-control text-sm"
                                value={filterDate}
                                onChange={(e) => {
                                    setFilterDate(e.target.value);
                                    setPage(1);
                                }}
                            />
                        </div>
                        <div className="col-md-3">
                            <select
                                className="form-select text-sm"
                                value={filterMonth}
                                onChange={(e) => {
                                    setFilterMonth(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="">All Months</option>
                                {[...Array(12)].map((_, i) => (
                                    <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                                        {new Date(0, i).toLocaleString('default', { month: 'long' })}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3">
                            <select
                                className="form-select text-sm"
                                value={filterYear}
                                onChange={(e) => {
                                    setFilterYear(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="">All Years</option>
                                {Array.from({ length: 3 }, (_, i) => {
                                    const year = new Date().getFullYear() - i;
                                    return (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    );
                                })}
                            </select>

                        </div>
                        <div className="col-md-3">
                            <select
                                className="form-select text-sm"
                                value={limit}
                                onChange={(e) => {
                                    setLimit(Number(e.target.value));
                                    setPage(1);
                                }}
                            >
                                
                                <option value={10}>Show 10</option>
                                <option value={25}>Show 25</option>
                                <option value={50}>Show 50</option>
                                <option value={100}>Show 50</option>
                            </select>
                        </div>
                    </div>

                    {/* Table */}
                    {loading ? (
                        <p>Loading...</p>
                    ) : error ? (
                        <div className="alert alert-danger">{error}</div>
                    ) : contacts.length === 0 ? (
                        <p className='text-lg text-muted pt-2'>No contacts found.</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-bordered table-striped table-sm text-sm">
                                <thead className='text-sm'>
                                    <tr>
                                        <th>#</th>
                                        <th>Name</th>
                                        <th>Number</th>
                                        <th>Email</th>
                                        <th>Subject</th>
                                        <th>Message</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody className='text-sm'>
                                    {contacts.map((contact, index) => (
                                        <tr key={contact._id}>
                                            <td>{(page - 1) * limit + index + 1}</td>
                                            <td>{contact.name}</td>
                                            <td>{contact.number}</td>
                                            <td>{contact.email}</td>
                                            <td>{contact.subject}</td>
                                            <td>{contact.message}</td>
                                            <td>{new Date(contact.createdAt).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}

                    {totalPages > 1 && (
                        <div className="d-flex justify-content-between mt-3">

                            <span className={`btn-one bg-one text-sm color-white cursor-pointer ${page === 1 ? 'disabled bg-secondary' : ''}`} onClick={() => handlePageChange('prev')} disabled={page === 1}>
                                ← Prev
                            </span>
                            <span className={`btn-one bg-one text-sm color-white cursor-pointer ${page === totalPages ? 'disabled bg-secondary' : ''}`} onClick={() => handlePageChange('next')}>
                                Next →
                            </span>
                        </div>

                    )}

                </div>
            </div>
        </div>
    );
}

export default Contact;
