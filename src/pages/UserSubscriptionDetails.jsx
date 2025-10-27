import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import API from '../utils/axios';
import { getAuthToken } from '../utils/getAuthToken';

const UserSubscriptionDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userId } = location.state || {};

  const [userData, setUserdata] = useState(null);

  useEffect(() => {
    if (!userId) {
      navigate('/subcription');
    } else {
      const fetchUserSubscriptionDetails = async () => {
        try {
          const token = getAuthToken();
          const res = await API.get(`subscription/${userId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          setUserdata(res.data);
        } catch (error) {
          console.error('Error fetching subscription details:', error);
        }
      };

      fetchUserSubscriptionDetails();
    }
  }, [userId, navigate]);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/subcription" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="row g-2">
            <div className="col-12">
              <div className="future-card p-3">
                {/* User Info */}
                <div className="mb-4">
                  <h5 className="card-title">{userData?.user?.name || 'Loading...'}</h5>
                  <p className="p-0 m-0 text-sm"><strong>Email:</strong> {userData?.user?.email || '---'}</p>
                  <p className="p-0 m-0 text-sm"><strong>Phone:</strong> {userData?.user?.phone || '---'}</p>
                </div>

                {/* Subscriptions Table */}
                <div>
                  <h6 className="text-lg mb-3">All Subscriptions</h6>
                  <div className="table-responsive">
                    <table className="table table-bordered table-hover table-striped align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>#</th>
                          {/* <th>Status</th> */}
                          <th>Billing</th>
                          <th>Start</th>
                          <th>End</th>
                          <th>Price</th>
                          <th>Discount</th>
                          <th>Paid</th>
                          <th>Method</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userData?.subscriptions?.map((sub, index) => (
                          <tr key={index}>
                            <td>{index + 1}</td>
                            {/* <td>
                              <span className={`badge ${sub.isActive ? 'bg-success' : 'bg-danger'}`}>
                                {sub.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td> */}
                            <td className="d-flex flex-column">
                             <p> {sub.billingCycle}     <span className={`${sub.isActive ? 'text-success' : 'text-danger'}`}>
                                {sub.isActive ? '(Active)' : '(Inactive)'}
                              </span></p>
                              <small className='text-xsm'>{sub.ordId}</small>
                            </td>
                            <td>{formatDate(sub.startDate)}</td>
                            <td>{formatDate(sub.endDate)}</td>
                            <td>₹{sub.basePrice}</td>
                            <td>₹{sub.discounts}</td>
                            <td>₹{sub.payAmount}</td>
                            <td>{sub.payments.paymentMethod || 'N/A'}</td>
                          </tr>
                        )) || (
                          <tr>
                            <td colSpan="9" className="text-center">No subscriptions found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default UserSubscriptionDetails;
