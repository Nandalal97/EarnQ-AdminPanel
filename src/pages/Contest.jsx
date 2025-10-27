import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/axios';
import moment from 'moment-timezone';
import Swal from 'sweetalert2';
import ReloadButton from '../components/ReloadButton';

function Contest() {
  const navigate = useNavigate();
  const [allContest, setAllContest] = useState([]);
  const [filteredContest, setFilteredContest] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalContest, setTotalContest] = useState(1);
  const [loading, setLoading] = useState(true); // ✅ loading state
  const contestsPerPage = 10;

  const fetchContest = async () => {
    try {
      setLoading(true); // ✅ start loading
      const res = await API.get('/contest/allContext');
      const totalContest = res.data.data;
      setAllContest(totalContest || []);
      setTotalContest(totalContest.length);
    } catch (err) {
      console.error('Error fetching contest:', err);
    } finally {
      setLoading(false); // ✅ stop loading
    }
  };

  useEffect(() => {
    fetchContest();
  }, []);

  useEffect(() => {
    const filtered = allContest.filter((contest) =>
      contest.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredContest(filtered);
    setCurrentPage(1);
  }, [searchQuery, allContest]);

  const indexOfLastContest = currentPage * contestsPerPage;
  const indexOfFirstContest = indexOfLastContest - contestsPerPage;
  const currentContests = filteredContest.slice(indexOfFirstContest, indexOfLastContest);
  const totalPages = Math.ceil(filteredContest.length / contestsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const isContestActive = (endTime) => {
    return moment(endTime).isAfter(moment());
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Delete Contest?',
      html: '<span style="font-size:14px;color:#555">This action cannot be undone.</span>',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      customClass: {
        popup: 'small-alert',
        confirmButton: 'custom-confirm-btn',
        cancelButton: 'custom-cancel-btn'
      },
      buttonsStyling: false,
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await API.delete(`/contest/delete/${id}`);
          Swal.fire({
            icon: 'warning',
            title: 'Deleted!',
            text: 'The contest has been removed.',
            showConfirmButton: false,
            timer: 2000,
            customClass: { popup: 'small-alert' }
          });
          fetchContest(); // Refresh list
        } catch (error) {
          console.error(error);
          Swal.fire('Failed', 'Something went wrong.', 'error');
        }
      }
    });
  };

  const handleEdit = (id) => {
    navigate('/contest/edit', { state: { contestId: id } });
  };

  const handleView = (contest) => {
    if (!contest?.questionSetId) {
      Swal.fire('Error', 'Invalid contest data.', 'error');
      return;
    }
    localStorage.setItem('questionSetId', contest.questionSetId);
    navigate('/contest/questions-set/questions');
  };

  const handleScore = (contest) => {
    navigate('/contest/score', { state: { contest: contest } });
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">

        <section>
          <div className="row g-2">
            <div className="col-12">
              <div className="future-card p-3">
                <div className="d-flex justify-content-between pb-2">
                  <div>
                    <h5 className="text-lg">Contests ({totalContest})</h5>
                    <p className="text-sm">View and manage all contests.</p>
                  </div>


                  <div>
                    <ReloadButton />
                    <span className="bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                      onClick={() => navigate('/contest/add-contest')}>
                      Add Contest
                    </span>

                    <span className="bg-success color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                      onClick={() => navigate('/contest/questions-set')}>
                      Questions Sets
                    </span>
                    <span className="bg-two color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                      onClick={() => navigate('/contest/Booking')}>
                      Contest Booking
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by contest title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover table-sm align-middle">
                    <thead className="text-sm">
                      <tr>
                        <th>Name</th>
                        <th>Q. Set</th>
                        <th>Entry</th>
                        <th>Prize</th>
                        <th>Duration</th>
                        <th>isFree</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Lang</th>
                        <th>Ques</th>
                        <th>Status</th>
                        <th>Activition</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {loading ? (
                        <tr>
                          <td colSpan="11" className="text-center text-muted">
                            Loading contests...
                          </td>
                        </tr>
                      ) : currentContests.length === 0 ? (
                        <tr>
                          <td colSpan="11" className="text-center text-muted">
                            No contests found
                          </td>
                        </tr>
                      ) : (
                        currentContests.map((contest, index) => (
                          <tr key={index}>
                            <td>{contest.title}</td>
                            <td>{contest.questionSetTitle}</td>
                            <td>₹ {contest.entryFee}</td>
                            <td>₹ {contest.prizeAmount}</td>
                            <td>{contest.duration} Min</td>
                            <td>{contest.isFree ? 'true' : 'false'}</td>
                            <td>{moment(contest.startTime).tz('Asia/Kolkata').format('D-MMM-YYYY')}</td>
                            <td>
                              {moment(contest.startTime).tz('Asia/Kolkata').format('hh:mm A')} -{' '}
                              {moment(contest.endTime).tz('Asia/Kolkata').format('hh:mm A')}
                            </td>
                            <td>{contest.language}</td>
                            <td>{contest.totalQuestions}</td>
                            <td>
                              <span className={`badge ${isContestActive(contest.endTime) ? 'text-success' : 'text-danger'}`}>
                                {isContestActive(contest.endTime) ? 'Schedule' : 'Close'}
                              </span>
                            </td>
                            <td>
                              <span className={`${contest.status === 'active' ? 'text-success' : 'text-danger'}`}>
                                {contest.status}
                              </span>
                            </td>
                            <td>
                              <span className="bg-success text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleView(contest)}>
                                <i className="far fa-eye"></i>
                              </span>
                              <span className="bg-one text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleEdit(contest._id)}>
                                <i className="far fa-edit"></i>
                              </span>
                              <span className="bg-danger text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleDelete(contest._id)}>
                                <i className="fas fa-trash-alt"></i>
                              </span>
                              <span className="bg-success text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleScore(contest)}>
                                <i className="fas fa-list-ol"></i>
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === 1 ? 'disabled bg-secondary' : ''}`} onClick={handlePrev}>
                      ← Prev
                    </span>
                    <span className="text-muted">
                      Page {currentPage} of {totalPages}
                    </span>
                    <span className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === totalPages ? 'disabled bg-secondary' : ''}`} onClick={handleNext}>
                      Next →
                    </span>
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

export default Contest;
