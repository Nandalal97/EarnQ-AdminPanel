import React, { useState } from "react";
import {Link, useNavigate, useLocation } from "react-router-dom";
import API from "../utils/axios";
import moment from "moment-timezone";
import Swal from "sweetalert2";
import { getAuthToken } from "../utils/getAuthToken";
import { decodeToken } from "../utils/decodeToken";

function EditTalentContest() {
  const navigate = useNavigate();
  const location = useLocation();
  const contest = location.state;
  const ContestId = contest._id;
  // Auth
  const token = getAuthToken();
  let user = null;
  try {
    user = decodeToken(token);
  } catch (err) {
    console.error("Invalid token");
  }
  const [creating, setCreating] = useState(false);
  // Form State
  const [formData, setFormData] = useState({
    title: contest.title || "",
    description: contest.description || "",
   startDate: contest.startDate
  ? moment(contest.startDate).tz("Asia/Kolkata").format("YYYY-MM-DD")
  : "",
endDate: contest.endDate
  ? moment(contest.endDate).tz("Asia/Kolkata").format("YYYY-MM-DD")
  : "",
    entryFee: contest.entryFee || "",
    maxParticipantsPerSlot: contest.maxParticipantsPerSlot || "",
    totalSlots: contest.totalSlots || "",
    duration: contest.duration || "",
    isActive: typeof contest.isActive === "boolean" ? contest.isActive : true,
    createdBy: user?.adminId || "",
  });
  const [errors, setErrors] = useState({});
  // Input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };
  // Validation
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

  // Submit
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

      await API.put(
        `/admin/talent/contest/edit/${ContestId}`,
        {
          ...formData,
          startDate: startDateWithTime,
          endDate: endDateWithTime,
          isActive: Boolean(formData.isActive),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Contest updated successfully",
        showConfirmButton: false,
        timer: 2000,
        customClass: {
          popup: "custom-toast",
          title: "custom-toast-title",
          icon: "custom-toast-icon",
        },
      }).then(() => {
        navigate("/talent");
      });
    } catch (error) {
      console.error("Update Contest Error:", error);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: error?.response?.data?.message || "Something went wrong.",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        customClass: {
          popup: "custom-toast-error",
          title: "custom-toast-title",
          icon: "custom-toast-icon",
        },
      });
    } finally {
      setCreating(false);
    }
  };

  const renderError = (field) =>
    errors[field] && <small className="text-danger d-block">{errors[field]}</small>;

  return (
    <div className="wrap-content">
      <div className="container-fluid">
      <Link to="/talent" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="row g-2">
            {/* Edit Contest Form */}
            <div className="col-12 col-md-6">
              <div className="future-card p-3">
                <h4 className="text-lg mb-3">Edit Contest</h4>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-2">
                    {/* Title */}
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

                    {/* Entry Fee */}
                    <div className="col-12 col-md-6 mb-2 form-group">
                      <input
                        type="text"
                        className="form-control"
                        name="entryFee"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={formData.entryFee}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, "");
                          setFormData({ ...formData, entryFee: value });
                        }}
                      />
                      <label className="form-label">Entry Fee</label>
                      {renderError("entryFee")}
                    </div>

                    {/* Duration */}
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

                    {/* Start Date */}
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

                    {/* End Date */}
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

                    {/* Max Participants / Slot */}
                    <div className="col-12 col-md-6 mb-2 form-group">
                      <input
                        type="text"
                        className="form-control"
                        name="maxParticipantsPerSlot"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={formData.maxParticipantsPerSlot}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, "");
                          setFormData({ ...formData, maxParticipantsPerSlot: value });
                        }}
                      />
                      <label className="form-label">Max Participants/Slot</label>
                      {renderError("maxParticipantsPerSlot")}
                    </div>

                    {/* Total Slots */}
                    <div className="col-12 col-md-6 mb-2 form-group">
                      <input
                        type="text"
                        className="form-control"
                        name="totalSlots"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={formData.totalSlots}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, "");
                          setFormData({ ...formData, totalSlots: value });
                        }}
                      />
                      <label className="form-label">Total Slots</label>
                      {renderError("totalSlots")}
                    </div>

                    {/* Description */}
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

                    {/* Status */}
                    <div className="col-12 col-md-6 mb-2 form-group">
                      <select
                        className="form-select"
                        name="isActive"
                        value={formData.isActive ? "true" : "false"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            isActive: e.target.value === "true",
                          })
                        }
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                      <label className="form-label">Status</label>
                    </div>

                    {/* Submit */}
                    <div className="col-12">
                      <button type="submit" className="defaltBtn" disabled={creating}>
                        <span>{creating ? "Updating..." : "Update Contest"}</span>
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

export default EditTalentContest;
