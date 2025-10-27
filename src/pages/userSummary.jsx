import React, { useEffect, useState } from "react";
import API from "../utils/axios";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";

const UserSummary = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userId } = location.state || {};

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) {
      setError("User ID not found.");
      setLoading(false);
      return;
    }

    const fetchSummary = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/admin/user-summary/${userId}`);
        if (res.data) {
          setSummary(res.data);
          setError("");
        } else {
          setError("No data found for this user.");
        }
      } catch (err) {
        console.error("Error fetching summary:", err);
        setError("Failed to load user summary. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [userId]);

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

  // 🔹 Loading State
  if (loading) {
    return (
      <div className="wrap-content" id="content">
        <div className="container-fluid text-center py-5">
          {/* <div className="spinner-border text-primary" role="status"></div> */}
          <p className="mt-3 text-muted text-sm">Loading user...</p>
        </div>
      </div>
    );
  }

  // 🔹 Error State
  if (error) {
    return (
      <div className="wrap-content" id="content">
        <div className="container-fluid text-center py-5">
          <p className="text-danger mb-3">{error}</p>
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // 🔹 No Data State
  if (!summary) {
    return (
      <div className="wrap-content" id="content">
        <div className="container-fluid text-center py-5">
          <p className="text-muted">No summary data available.</p>
        </div>
      </div>
    );
  }

  // ✅ Destructure after confirmed summary exists
  const {
    user,
    totalReferralEarnings,
    totalWithdrawn,
    totalPending,
    totalApproved,
    availableToWithdraw,
    withdrawalHistory,
    totalReferrals,
    contestWins,
    contestParticipation,
  } = summary;

  return (
    <>
      <div className="wrap-content" id="content">
        <div className="container-fluid">
          <section>
            <div className="future-card p-3">
              <h6 className="mb-2 ">User Summary</h6>

              {/* User Info */}
              <div className="mb-2">
                <h6 className="pb-2 color-primary">User Info</h6>
                <div className="row text-sm">
                  <div className="col-md-6"><strong>UserId:</strong> {user._id}</div>
                  <div className="col-md-6"><strong>Name:</strong> {user.name}</div>
                  <div className="col-md-6"><strong>Email:</strong> {user.email}</div>
                  <div className="col-md-6"><strong>Phone:</strong> {user.phone}</div>
                  <div className="col-md-6"><strong>Gender:</strong> {user.gender}</div>
                  <div className="col-md-6"><strong>DOB:</strong> {moment(user.dob).format("D-MMM-YYYY")}</div>
                  <div className="col-md-6"><strong>Address:</strong> {user.address}, {user.pin_code}, {user.state}</div>
                  <div className="col-md-6"><strong>Language:</strong> {user.language}</div>
                  <div className="col-md-6">
                    <strong>Premium:</strong>{" "}
                    {user.premium ? `Yes (Till ${moment(user.premiumExpire).format("D-MMM-YYYY")})` : "No"}
                  </div>
                  <div className="col-md-6"><strong>Referral Code:</strong> {user.referralCode}</div>
                  <div className="col-md-6"><strong>Joined:</strong> {moment(user.joinedAt).format("D-MMM-YYYY hh:mm A")}</div>
                  <div className="col-md-6"><strong>Last Login:</strong> {moment(user.lastLogIn).format("D-MMM-YYYY hh:mm A")}</div>
                </div>
              </div>
              <hr />

              {/* Wallet & Referrals */}
              <div className="mb-2">
                <h6 className="pb-2 color-primary">Referral & Wallet Info</h6>
                <div className="row text-sm">
                  <div className="col-md-4"><strong>Total Referrals:</strong> {totalReferrals}</div>
                  <div className="col-md-4"><strong>Total Referral Earnings:</strong> ₹{totalReferralEarnings}</div>
                  <div className="col-md-4"><strong>Total Withdrawn:</strong> ₹{totalWithdrawn}</div>
                  <div className="col-md-4"><strong>Total Pending:</strong> ₹{totalPending}</div>
                  <div className="col-md-4"><strong>Total Approved:</strong> ₹{totalApproved}</div>
                  <div className="col-md-4"><strong>Wallet Balance:</strong> ₹{availableToWithdraw}</div>
                </div>
              </div>

              {/* Withdrawal History */}
              <div className="mb-2">
                <h6 className="pt-2 color-primary">Withdrawal History</h6>
                {["pending", "approved", "completed"].map((type) => (
                  <div key={type} className="mb-0">
                    <h6 className="text-capitalize text-lg pb-2 pt-2">{type} Withdrawals</h6>
                    {withdrawalHistory[type].length === 0 ? (
                      <p className="text-muted">No {type} withdrawals</p>
                    ) : (
                      <div className="table-responsive">
                        <table className="table table-bordered text-sm table-sm">
                          <thead className="text-sm">
                            <tr>
                              <th>Amount</th>
                              <th>Method</th>
                              <th>Bank</th>
                              <th>AC No. / UPI Id</th>
                              <th>IFSC Code</th>
                              <th>Date</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody className="text-sm">
                            {withdrawalHistory[type].map((w) => (
                              <tr key={w._id}>
                                <td>₹{w.amount}</td>
                                <td>{w.paymentMethod}</td>
                                <td>{w.bankName || "-"}</td>
                                <td>{w.accountNumber || w.upiId}</td>
                                <td>{w.ifscCode || "-"}</td>
                                <td>
                                  {type === "pending"
                                    ? moment(w.requestedAt).format("D-MMM-YYYY hh:mm A")
                                    : moment(w.updatedAt).format("D-MMM-YYYY hh:mm A")}
                                </td>
                                <td className={`${getStatusColor(w.status)}`}>{w.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Contest Wins */}
              <div className="mb-2">
                <h6 className="pb-2 color-primary">Contest Winnings</h6>
                {contestWins.length === 0 ? (
                  <p>No winnings yet.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-bordered text-sm table-sm">
                      <thead className="text-sm">
                        <tr>
                          <th>Contest</th>
                          <th>Entry</th>
                          <th>Prize</th>
                          <th>Rank</th>
                          <th>Score</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {contestWins.map((win) => (
                          <tr key={win._id}>
                            <td>{win.contestId?.title || "Unknown Contest"}</td>
                            <td>₹{win.contestId?.entryFee}</td>
                            <td>₹{win.prizeAmount}</td>
                            <td>#{win.rank}</td>
                            <td>{(win.score).toFixed(4)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Contest Participation */}
              <div className="mb-2">
                <h6 className="pb-2 color-primary">Contest Participation</h6>
                {contestParticipation.length === 0 ? (
                  <p>No contests participated.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-bordered text-sm table-sm">
                      <thead className="text-sm">
                        <tr>
                          <th>Title</th>
                          <th>Entry</th>
                          <th>Prize</th>
                          <th>Booked</th>
                          <th>Attended</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {contestParticipation.map((c, i) => (
                          <tr key={i}>
                            <td>{c.title}</td>
                            <td>₹{c.entryFee}</td>
                            <td>₹{c.prizeAmount}</td>
                            <td className={c.booked ? "text-success" : "text-danger"}>
                              {c.booked ? "Booked" : "Not Booked"}
                            </td>
                            <td className={c.attended ? "text-success" : "text-danger"}>
                              {c.attended ? "Attended" : "Not Attended"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default UserSummary;
