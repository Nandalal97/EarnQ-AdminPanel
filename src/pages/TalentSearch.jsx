import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/axios";
import moment from "moment-timezone";
import Swal from "sweetalert2";
import ReloadButton from "../components/ReloadButton";
import { getAuthToken } from "../utils/getAuthToken";
import { decodeToken } from "../utils/decodeToken";

function TalentSearch() {
  const navigate = useNavigate();
  const [allContest, setAllContest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // ✅ Auth
  const token = getAuthToken();
  let user = null;
  try {
    user = decodeToken(token);
  } catch (err) {
    console.error("Invalid token");
  }

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    entryFee: "",
    maxParticipantsPerSlot: "",
    totalSlots: "",
    duration: "",
    createdBy: user?.adminId || "",
  });

  const [errors, setErrors] = useState({});

  // ✅ Fetch contests
  const fetchContest = async () => {
    try {
      setLoading(true);
      const res = await API.get("/admin/talent/contest/all");
      setAllContest(res.data.contests || []);
    } catch (err) {
      console.error("Error fetching contests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContest();
  }, []);

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" })); // clear error on typing
  };

  // ✅ Validation
  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Contest title is required.";
    if (!formData.entryFee) newErrors.entryFee = "Entry fee is required.";
    if (!formData.duration) newErrors.duration = "Duration is required.";
    if (!formData.startDate) newErrors.startDate = "Start date is required.";
    if (!formData.endDate) newErrors.endDate = "End date is required.";
    if (!formData.maxParticipantsPerSlot)
      newErrors.maxParticipantsPerSlot = "Max participants/slot is required.";
    if (!formData.totalSlots) newErrors.totalSlots = "Total slots are required.";

    return newErrors;
  };

  // ✅ Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setCreating(true);
      const startDateWithTime = moment.tz(`${formData.startDate} 00:00:00`, "Asia/Kolkata").toISOString();
      const endDateWithTime = moment.tz(`${formData.endDate} 23:59:59`, "Asia/Kolkata").toISOString();

      await API.post(
        "/admin/talent/contest/create",
        {
          ...formData,
          startDate: startDateWithTime,
          endDate: endDateWithTime
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Contest has been successfully created",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        customClass: { popup: "custom-toast" },
      });

      setFormData({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        entryFee: "",
        maxParticipantsPerSlot: "",
        totalSlots: "",
        duration: "",
        createdBy: user?.adminId || "",
      });
      fetchContest();
    } catch (error) {
      console.error("Create Contest Error:", error);
      Swal.fire("Error", error?.response?.data?.message || "Something went wrong.", "error");
    } finally {
      setCreating(false);
    }
  };

  const renderError = (field) =>
    errors[field] && <small className="text-danger d-block">{errors[field]}</small>;

  const handleView = (contestId) => {
    if (!contestId) {
      Swal.fire('Error', 'Invalid contest data.', 'error');
      return;
    }
    navigate('/talent/analytics', { state: contestId });
  };


  const handleEdit = (contest) => {
    navigate('/talent/edit', { state: contest });
  };
  const handleScore = (contesId) => {
    // alert(contesId)
    navigate('/talent/scorer', { state: contesId });
  };

  const handleQuestions = (contest) => {
    // alert(contesId)
    navigate('/talent/questions', { state: contest });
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
          await API.delete(`/admin/talent/contest/delete/${id}`);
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

  return (
    <div className="wrap-content">
      <div className="container-fluid">
        <section>
          <div className="row g-2">
            {/* ✅ Contest List */}
            <div className="col-12">
              <div className="future-card p-3 mb-3">
                <div className="d-flex justify-content-between pb-2">
                  <div>
                    <h5 className="text-lg">Contests ({allContest.length})</h5>
                    <p className="text-sm">View and manage all contests.</p>
                  </div>
                  <div>
                    <ReloadButton onClick={fetchContest} />

                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover table-sm align-middle">
                    <thead className="text-sm">
                      <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Entry Fee</th>
                        <th>Max/Slot</th>
                        <th>Total Slots</th>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Duration</th>
                        <th>Ques.</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {loading ? (
                        <tr>
                          <td colSpan="7" className="text-center text-muted">
                            Loading contests...
                          </td>
                        </tr>
                      ) : allContest.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="text-center text-muted">
                            No contests found
                          </td>
                        </tr>
                      ) : (
                        allContest.map((contest, ind) => (
                          <tr key={contest._id}>
                            <td>{ind + 1}</td>
                            <td>{contest.title}</td>
                            <td>₹ {contest.entryFee}</td>
                            <td>{contest.maxParticipantsPerSlot}</td>
                            <td>{contest.totalSlots}</td>
                            <td>
                              {moment(contest.startDate)
                                .tz("Asia/Kolkata")
                                .format("D-MMM-YYYY")}
                            </td>
                            <td>
                              {moment(contest.endDate)
                                .tz("Asia/Kolkata")
                                .format("D-MMM-YYYY")}
                            </td>
                            <td>{contest.duration}</td>
                            <td>{contest.totalQuestions}</td>
                            <td>
                              <span
                                className={
                                  contest.isActive ? "text-success" : "text-danger"
                                }
                              >
                                {contest.isActive ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td>
                              <span className="bg-success text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleView(contest._id)}>
                                <i className="far fa-eye"></i>
                              </span>
                              <span className="bg-one text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleEdit(contest)}>
                                <i className="far fa-edit"></i>
                              </span>
                              <span
                                className={`text-sm p-1 color-white me-1 ${contest.totalQuestions === 0 ? 'bg-danger cursor-pointer' : 'bg-secondary opacity-70'}`}
                                onClick={() => {
                                  if (contest.totalQuestions === 0) handleDelete(contest._id);
                                }}
                              >
                                <i className="fas fa-trash-alt"></i>
                              </span>
                              <span className="bg-success text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleScore(contest._id)}>
                                <i className="fas fa-list-ol"></i>
                              </span>
                              <span className="bg-success text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleQuestions(contest)}>
                                <i class="bi bi-question-square"></i>
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* ✅ Add Contest Form */}
            <div className="col-12 col-md-6 mt-0 pt-0">
              <div className="future-card p-3">
                <h4 className="text-lg mb-3">Add Contest</h4>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-2">
                    <div className="col-12 mb-2 form-group">
                      <input
                        type="text"
                        className="form-control"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                      />
                      <label className="form-label">Contest Title</label>
                      {renderError("title")}
                    </div>

                    <div className="col-12 col-md-6 mb-2 form-group">
                      <input
                        type="text"
                        className="form-control"
                        name="entryFee"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={formData.entryFee}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          setFormData({ ...formData, entryFee: value });
                        }}
                      />
                      <label className="form-label">Entry Fee</label>
                      {renderError("entryFee")}
                    </div>

                    <div className="col-12 col-md-6 mb-2 form-group">
                      <input
                        type="text"
                        className="form-control"
                        name="duration"
                        inputMode="decimal"
                        pattern="^\d*\.?\d*$"
                        value={formData.duration}
                        onChange={(e) => {
                          let value = e.target.value;
                          value = value.replace(/[^0-9.]/g, "");
                          const parts = value.split(".");
                          if (parts.length > 2) value = parts[0] + "." + parts[1];
                          setFormData({ ...formData, duration: value });
                        }}
                      />
                      <label className="form-label">Duration (minutes)</label>
                      {renderError("duration")}
                    </div>

                    <div className="col-12 col-md-6 mb-2 form-group">
                      <input
                        type="date"
                        className="form-control"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleChange}
                      />
                      <label className="form-label">Start Date</label>
                      {renderError("startDate")}
                    </div>

                    <div className="col-12 col-md-6 mb-2 form-group">
                      <input
                        type="date"
                        className="form-control"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleChange}
                      />
                      <label className="form-label">End Date</label>
                      {renderError("endDate")}
                    </div>

                    <div className="col-12 col-md-6 mb-2 form-group">
                      <input
                        type="text"
                        className="form-control"
                        name="maxParticipantsPerSlot"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={formData.maxParticipantsPerSlot}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          setFormData({ ...formData, maxParticipantsPerSlot: value });
                        }}
                      />
                      <label className="form-label">Max Participants/Slot</label>
                      {renderError("maxParticipantsPerSlot")}
                    </div>

                    <div className="col-12 col-md-6 mb-2 form-group">
                      <input
                        type="text"
                        className="form-control"
                        name="totalSlots"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={formData.totalSlots}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          setFormData({ ...formData, totalSlots: value });
                        }}
                      />
                      <label className="form-label">Total Slots</label>
                      {renderError("totalSlots")}
                    </div>

                    <div className="col-12 mb-2 form-group">
                      <textarea
                        className="form-control"
                        name="description"
                        rows="3"
                        value={formData.description}
                        onChange={handleChange}
                      />
                      <label className="form-label">Description</label>

                    </div>

                    <div className="col-12">
                      <button type="submit" className="defaltBtn" disabled={creating}>
                        <span>{creating ? "Creating..." : "Create Contest"}</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default TalentSearch;
