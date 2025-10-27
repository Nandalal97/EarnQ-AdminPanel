import React, { useEffect, useState } from "react";
import API from "../utils/axios";
import moment from "moment-timezone";
import ReloadButton from "../components/ReloadButton";
import { Link, useNavigate, useLocation } from "react-router-dom";
function TalentScorer() {
  const location = useLocation();
  const contestId = location.state;
  const [scorers, setScorers] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchScorers = async () => {
    try {
      setLoading(true);
      const res = await API.get(
        `/admin/talent/contest/${contestId}/scorers?page=${page}&limit=${limit}&search=${searchQuery}`
      );
      console.log(res.data);

      setScorers(res.data.topScorers || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.totalCount || 0);
    } catch (err) {
      console.error("Error fetching scorers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScorers();
  }, [page, limit, searchQuery]);

  const handlePrev = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNext = () => {
    if (page < totalPages) setPage(page + 1);
  };

  const handleLimitChange = (e) => {
    setLimit(parseInt(e.target.value));
    setPage(1); // reset to first page
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
       <Link to="/talent" className="backBtn">
                                <i className="fas fa-long-arrow-alt-left"></i>
                              </Link>
        <section>

          <div className="future-card p-3">
            <div className="d-flex justify-content-between align-items-center pb-2">
              <div>
                <h5 className="text-lg">Top Scorers ({total})</h5>
                <p className="text-sm">
                  Showing top participants of this contest.
                </p>
              </div>
              <div className="d-flex align-items-center gap-2">
                <ReloadButton onClick={fetchScorers} />
                <div>
                  <label className="form-label me-2 text-sm">Show</label>
                  <select
                    className="form-select d-inline w-auto py-0 text-sm"
                    value={limit}
                    onChange={handleLimitChange}
                    style={{ width: "100px" }}
                  >
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                </div>

              </div>
            </div>

            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Search by name, email or phone..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="table-responsive">
              <table className="table table-bordered table-hover table-sm align-middle">
                <thead className="text-sm">
                  <tr>
                    <th>Rank</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Slot</th>
                    <th>Score</th>
                    <th>Exam Taken At</th>
                    <th>winner</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="text-center text-muted">
                        Loading scorers...
                      </td>
                    </tr>
                  ) : scorers.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center text-muted">
                        No scorers found
                      </td>
                    </tr>
                  ) : (
                    scorers.map((s, idx) => (
                      <tr key={idx}>
                        <td>
                          <strong>#{s.rank}</strong>
                        </td>
                        <td>{s.name}</td>
                        <td>{s.email}</td>
                        <td>{s.phone}</td>
                        <td>{s.slot}</td>
                        <td>{s.score}</td>
                        <td>
                          {moment(s.examTakenAt).tz("Asia/Kolkata").format("D-MMM-YYYY hh:mm A")}
                        </td>
                        <td className={`${s.winner === "winner" ? 'text-success' : 'text-danger'}`}>{s.winner}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="d-flex justify-content-between align-items-center mt-3">
                <span
                  className={`btn-one bg-one text-sm color-white cursor-pointer ${page === 1 ? "disabled bg-secondary" : ""
                    }`}
                  onClick={handlePrev}
                >
                  ← Prev
                </span>
                <span className="text-muted">
                  Page {page} of {totalPages}
                </span>
                <span
                  className={`btn-one bg-one text-sm color-white cursor-pointer ${page === totalPages ? "disabled bg-secondary" : ""
                    }`}
                  onClick={handleNext}
                >
                  Next →
                </span>
              </div>
            )}
          </div>

        </section>
      </div>
    </div>
  );
}

export default TalentScorer;
