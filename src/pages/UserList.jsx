import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/axios';
import ReloadButton from '../components/ReloadButton';

function AllUsers() {
    const [users, setUsers] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [searchDate, setSearchDate] = useState('');
    const [searchMonth, setSearchMonth] = useState('');
    const [searchYear, setSearchYear] = useState('');
    const [lastId, setLastId] = useState(null);
    const [cursorStack, setCursorStack] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const [limit, setLimit] = useState(10);
    const [totalUsers, setTotalUsers] = useState(0);
    const [error, setError] = useState('');
     const navigate = useNavigate();

    const months = [...Array(12)].map((_, i) => ({
        value: (i + 1).toString().padStart(2, '0'),
        name: new Date(0, i).toLocaleString('default', { month: 'long' }),
    }));

    const years = Array.from({ length: 3 }, (_, i) => new Date().getFullYear() - i);

    const buildSearchQuery = () => {
        if (searchDate) return searchDate;
        if (searchYear && searchMonth) return `${searchYear}-${searchMonth}`;
        if (searchYear) return searchYear;
        return searchText;
    };

    const fetchUsers = async (reset = false, customLastId = null) => {
        try {
            const search = buildSearchQuery();
            const encodedSearch = encodeURIComponent(search);
            const queryLastId = reset ? '' : customLastId ?? lastId;

            const res = await API.get(`/users?search=${encodedSearch}&limit=${limit}${queryLastId ? `&lastId=${queryLastId}` : ''}`);
            const data = res.data;

            if (!reset && customLastId === null && lastId) {
                setCursorStack(prev => [...prev, lastId]);
            }

            setUsers(data.users);
            setLastId(data.nextLastId || null);
            setHasMore(data.hasMore);
            setTotalUsers(data.totalUsers || 0);
        } catch (err) {
            console.error(err);
            setError('❌ Failed to load users');
        }
    };

    useEffect(() => {
        setCursorStack([]);
        setLastId(null);
        fetchUsers(true);
    }, [searchText, searchDate, searchMonth, searchYear, limit]);

    const resetOtherFilters = (type) => {
        if (type === 'text') {
            setSearchDate('');
            setSearchMonth('');
            setSearchYear('');
        } else {
            setSearchText('');
        }
        setCursorStack([]);
        setLastId(null);
    };

    const handleUser=(id)=>{
        // alert(id)
        
  navigate('/userSummary', { state: { userId: id } });
    }

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <section>
                    <div className="row g-2">
                        <div className="col-12">
                            <div className="future-card p-3">
                                <div className="container mt-3">
                                    <div className="d-flex justify-content-between mb-3">
                                        <h6>User List <small>({totalUsers})</small></h6>
                                        <ReloadButton />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label me-2 text-sm">Show</label>
                                        <select className="form-select d-inline w-auto py-0 text-sm"
                                            value={limit}
                                            onChange={(e) => {
                                                setLimit(parseInt(e.target.value));
                                                setCursorStack([]);
                                                setLastId(null);
                                            }}
                                        >

                                            <option value={10}>10</option>
                                            <option value={20}>20</option>
                                            <option value={50}>50</option>
                                            <option value={100}>100</option>
                                        </select>
                                    </div>

                                    {error && <div className="alert alert-danger">{error}</div>}

                                    <div className="row g-2 mb-3">
                                        <div className="col-md-5">
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Search by name/email/phone/state"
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
                                                {months.map(m => (
                                                    <option key={m.value} value={m.value}>{m.name}</option>
                                                ))}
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
                                                {years.map(y => (
                                                    <option key={y} value={y}>{y}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="table-responsive">
                                        <table className="table table-sm table-bordered table-striped text-sm">
                                            <thead className='text-sm'>
                                                <tr>
                                                    <th>Full Name</th>
                                                    <th>Email</th>
                                                    <th>Phone</th>
                                                    <th>DOB</th>
                                                    <th>Gender</th>
                                                    <th>Address</th>
                                                    <th>State</th>
                                                    <th>Language</th>
                                                    <th>Verified</th>
                                                    <th>Login</th>
                                                </tr>
                                            </thead>
                                            <tbody className='text-sm'>
                                                {users.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="10" className="text-center py-2">
                                                            No users found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    users.map(user => (
                                                        <tr key={user._id}>
                                                            <td>{user.first_name} {user.middle_name} {user.last_name} <span className='text-md cursor-pointer text-primary' onClick={()=>handleUser(user._id)}> <i class="bi bi-link-45deg"></i></span></td>
                                                            <td>{user.email}</td>
                                                            <td>{user.phone_number}</td>
                                                            <td>{new Date(user.dob).toLocaleDateString()}</td>
                                                            <td>{user.gender}</td>
                                                            <td>{user.address}, {user.pin_code}</td>
                                                            <td>{user.state}</td>
                                                            <td>{user.language}</td>
                                                            <td>{user.verified ? 'Yes' : 'No'}</td>
                                                            <td>
                                                                <i
                                                                    className={`fas fa-circle ${user.isLogin ? 'text-success' : 'text-danger'}`}
                                                                    title={user.isLogin ? 'Logged In' : 'Logged Out'}
                                                                ></i>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>

                                        </table>
                                    </div>

                                    {hasMore && (
                                        <div className="d-flex justify-content-end mt-3">
                                            <button
                                                className="border-0 btn-one bg-one text-sm color-white cursor-pointer"
                                                onClick={() => fetchUsers(false)}
                                            >
                                                Next →
                                            </button>
                                        </div>
                                    )}

                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default AllUsers;
