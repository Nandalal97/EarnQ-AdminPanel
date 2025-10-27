import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import API from '../utils/axios';

const ContestBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [premiumFilter, setPremiumFilter] = useState('all');

  const { state } = useLocation();
  const contestId = state?.contest?.contestId;
  const contestName = state?.contest?.title;

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const res = await API.get(
          `/contest/${contestId}/bookings?page=${currentPage}&limit=${itemsPerPage}`
        );
        const data = res.data.data || [];
        setBookings(data);
        setTotalCount(res.data.total || 0);
        setFiltered(data);
      } catch (err) {
        console.error("Failed to fetch contest bookings:", err);
      } finally {
        setLoading(false);
      }
    };

    if (contestId) {
      fetchBookings();
    }
  }, [contestId, currentPage, itemsPerPage]);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filteredData = bookings.filter((booking) => {
      const email = booking.userId?.email?.toLowerCase() || '';
      const phone = booking.userId?.phone_number?.toLowerCase() || '';
      const orderId = booking.orderID?.toLowerCase() || '';
      const isPremium = booking.userId?.isPremium;

      const matchesSearch =
        email.includes(term) || phone.includes(term) || orderId.includes(term);

      const matchesPremium =
        premiumFilter === 'all' ||
        (premiumFilter === 'premium' && isPremium) ||
        (premiumFilter === 'free' && !isPremium);

      return matchesSearch && matchesPremium;
    });

    setFiltered(filteredData);
  }, [searchTerm, bookings, premiumFilter]);

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/contest/Booking" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="future-card p-3">
            <h5 className="text-lg mb-3">{contestName}</h5>

            {/* 🔍 Search and Filter */}
            <div className="row mb-3 g-2">
              <div className="col-6 col-md-2">
                <select
                  className="form-control"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(parseInt(e.target.value));
                    setCurrentPage(1);
                  }}
                >

                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>

              <div className="col-6 col-md-2">
                <select
                  className="form-control"
                  value={premiumFilter}
                  onChange={(e) => setPremiumFilter(e.target.value)}
                >
                  <option value="all">All Users</option>
                  <option value="premium">Premium Users</option>
                  <option value="free">Free Users</option>
                </select>
              </div>

              <div className="col-12 col-md-8">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by email, phone or order ID"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* 🧮 Total Count */}

            {/* 🧮 Total Count */}
            <div className="mb-2">
              Total Bookings:{' '}
              {premiumFilter === 'all' ? totalCount : filtered.length}
            </div>


            {loading ? (
              <div className='text-center'>Loading...</div>
            ) : (
              <>
                <div className="table-responsive">
                  <table className="table table-bordered table-hover table-sm align-middle">
                    <thead className="text-sm">
                      <tr>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Premium</th>
                        <th>Ord. ID</th>
                        <th>Amount (₹)</th>
                        <th>Method</th>
                        <th>Attempted</th>
                        <th>Booked Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center">
                            No bookings found for this contest.
                          </td>
                        </tr>
                      ) : (
                        filtered.map((booking) => (
                          <tr key={booking._id}>
                            <td>{booking.userId?.email || 'N/A'}</td>
                            <td>{booking.userId?.phone_number || 'N/A'}</td>
                            <td
                              style={{
                                color: booking.userId?.isPremium ? 'green' : 'red',
                              }}
                            >
                              {booking.userId?.isPremium ? 'Yes' : 'No'}
                            </td>
                            <td>{booking.orderID}</td>
                            <td>{parseFloat(booking.bookingAmout || 0).toFixed(2)}</td>
                            <td>{booking.paymentDetails?.paymentMethod || 'N/A'}</td>
                            <td style={{ color: booking.isAttempted ? 'green' : 'red' }}>
                              {booking.isAttempted ? 'Yes' : 'No'}
                            </td>
                            <td>
                              {new Date(
                                booking.bookingTime || booking.createdAt
                              ).toLocaleString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* ⬅️➡️ Prev/Next Pagination */}
                {totalPages > 1 && (
                  <div className="d-flex justify-content-between mt-3">
                    <span
                      className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === 1 ? 'disabled bg-secondary' : ''
                        }`}
                      onClick={handlePrev}
                    >
                      ← Prev
                    </span>
                    <span
                      className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === totalPages ? 'disabled bg-secondary' : ''
                        }`}
                      onClick={handleNext}
                    >
                      Next →
                    </span>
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

export default ContestBookings;
