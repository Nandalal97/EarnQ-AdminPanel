import React, { useEffect, useState } from "react";
import {Link, useNavigate, useLocation } from "react-router-dom";
import API from "../utils/axios";
import Swal from "sweetalert2";
import ReloadButton from "../components/ReloadButton";
import { getAuthToken } from "../utils/getAuthToken";
import { decodeToken } from "../utils/decodeToken";

function TalentContestQuestions() {
  const navigate = useNavigate();
  const location = useLocation();
  const contest = location.state;   // contest object passed from previous page
  const ContestId = contest._id;

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [slotId, setSlotId] = useState("slot-1");
  const [lang, setLang] = useState("en");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(10);
  // ✅ Auth
  const token = getAuthToken();
  let user = null;
  try {
    user = decodeToken(token);
  } catch (err) {
    console.error("Invalid token");
  }

  // ✅ Fetch Questions
  const fetchQuestions = async () => {
    if (!ContestId) return;
    try {
      setLoading(true);
      const res = await API.get(
        `/admin/talent/questions/${ContestId}/${slotId}/${lang}?page=${page}&limit=${limit}`
      );
      setQuestions(res.data.questions || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error("Error fetching questions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ContestId, slotId, lang, page, limit]);

const handleEdit = (question) => {
  navigate("/talent/questions/edit", { 
    state: { question, contest }  // pass both
  });
};

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Question?",
      html: '<span style="font-size:14px;color:#555">This action cannot be undone.</span>',
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "small-alert",
        confirmButton: "custom-confirm-btn",
        cancelButton: "custom-cancel-btn",
      },
      buttonsStyling: false,
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await API.delete(`/admin/talent/questions/delete/${id}`);
          Swal.fire({
            icon: "warning",
            title: "Deleted!",
            text: "The question has been removed.",
            showConfirmButton: false,
            timer: 2000,
            customClass: { popup: "small-alert" },
          });
          fetchQuestions(); // refresh
        } catch (error) {
          console.error(error);
          Swal.fire("Failed", "Something went wrong.", "error");
        }
      }
    });
  };

  return (
    <div className="wrap-content">
      <div className="container-fluid">
        <Link to="/talent" className="backBtn">
                  <i className="fas fa-long-arrow-alt-left"></i>
                </Link>
        <section>
          <div className="row g-2">
            {/* ✅ Questions List */}
            <div className="col-12">
              <div className="future-card p-3 mb-3">
                <div className="d-flex justify-content-between pb-2">
                  <div>
                    <h5 className="text-lg">
                      Questions ({questions.length}) – {contest.title}
                    </h5>
                    <p className="text-sm">View and manage all questions.</p>
                  </div>
                  <div>
                    <ReloadButton onClick={fetchQuestions} />
                    <select
                      className="form-select form-select-sm d-inline-block me-1"
                      style={{ width: "auto" }}
                      value={limit}
                      onChange={(e) => {
                        setPage(1);
                        setLimit(Number(e.target.value));
                      }}
                    >
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                    </select>
                    <select
                      className="form-select form-select-sm d-inline-block me-1"
                      style={{ width: "auto" }}
                      value={slotId}
                      onChange={(e) => {
                        setPage(1);
                        setSlotId(e.target.value);
                      }}
                    >
                      <option value="slot-1">Slot 1</option>
                      <option value="slot-2">Slot 2</option>
                      <option value="slot-3">Slot 3</option>
                      <option value="slot-4">Slot 4</option>
                      <option value="slot-5">Slot 5</option>
                      <option value="slot-6">Slot 6</option>
                    </select>


                    <select
                      className="form-select form-select-sm d-inline-block me-1"
                      style={{ width: "auto" }}
                      value={lang}
                      onChange={(e) => {
                        setPage(1);
                        setLang(e.target.value);
                      }}
                    >
                      <option value="en">English</option>
                      <option value="bn">Bengali</option>
                      <option value="hi">Hindi</option>
                    </select>

                    <span
                      className="bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                      onClick={() =>
                        navigate('/talent/question/add', {state:contest})
                      }
                    >
                      <i class="bi bi-plus-circle"></i> Question
                    </span>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover table-sm align-middle">
                    <thead className="text-sm">
                      <tr>
                        <th>#</th>
                        <th>Question</th>
                        <th>Type</th>
                        <th>Marks</th>
                        <th>Options A</th>
                        <th>Options B</th>
                        <th>Options C</th>
                        <th>Options D</th>
                        <th>Correct</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {loading ? (
                        <tr>
                          <td colSpan="10" className="text-center text-muted">
                            Loading questions...
                          </td>
                        </tr>
                      ) : questions.length === 0 ? (
                        <tr>
                          <td colSpan="10" className="text-center text-muted">
                            No questions found
                          </td>
                        </tr>
                      ) : (
                        questions.map((q, ind) => {
                          const correctIndex = q.options.findIndex((o) => o.isCorrect);
                          const optionLetters = ["A", "B", "C", "D"];
                          return (
                            <tr key={q._id}>
                              <td>{(page - 1) * limit + ind + 1}</td>
                              <td>{q.questionText}</td>
                              <td>{q.questionType}</td>
                              <td>{q.marks}</td>

                              {/* Always render 4 option columns */}
                              {optionLetters.map((letter, i) => {
                                const option = q.options[i]; // may be undefined
                                return (
                                  <td key={i} className={option?.isCorrect ? "text-success fw-bold" : ""}>
                                    {option ? `${letter}. ${option.optionText}` : ""}
                                  </td>
                                );
                              })}

                              {/* Current Option */}
                              <td>
                                <span className="text-muted">
                                  {correctIndex >= 0 ? optionLetters[correctIndex] : "-"}
                                </span>
                              </td>

                              {/* Actions */}
                              <td>
                                <span
                                  className="bg-one text-sm p-1 color-white cursor-pointer me-1"
                                  onClick={() => handleEdit(q)}
                                >
                                  <i className="far fa-edit"></i>
                                </span>
                                <span
                                  className="bg-danger text-sm p-1 color-white cursor-pointer"
                                  onClick={() => handleDelete(q._id)}
                                >
                                  <i className="fas fa-trash-alt"></i>
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>


                  </table>
                </div>

                {/* ✅ Pagination */}
                  {totalPages > 1 && (
                <div className="d-flex justify-content-between mt-2">
                  <span className={`btn-one bg-one text-sm color-white cursor-pointer ${page === 1 ? "disabled bg-secondary" : ""}`}
                    onClick={() => {if (page > 1) setPage(page - 1); }}>
                    ← Prev
                  </span>

                  <span className="align-self-center mb-0 pb-0 text-sm">
                    {page} of {totalPages}
                  </span>

                  <span className={`btn-one bg-one text-sm color-white cursor-pointer ${page === totalPages ? "disabled bg-secondary" : ""}`}
                    onClick={() => {if (page < totalPages) setPage(page + 1);}}>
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

export default TalentContestQuestions;
