import React, { useState, useEffect } from "react";
import API from "../utils/axios";
import { Link, useLocation, useNavigate } from "react-router-dom";

const AffiliateEdit = () => {
   const location = useLocation();
  const navigate = useNavigate();
  const id = location.state;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    promotionPlatforms: [{ platform: "", customPlatform: "", url: "" }],
    bankAccountNumber: "",
    ifscCode: "",
    bankName: "",
    upiId: "",
    panCardNo: "",
    aadharCardNo: "",
    panCardNoUrl: "",
    aadharCardNoUrl: "",
    status: "Pending",
    rejectionReason: "",
  });

  const [errors, setErrors] = useState({});
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const urlPattern = /^(https?:\/\/[^\s]+)$/i;
  const phonePattern = /^[0-9]{10}$/;
  const aadharPattern = /^[0-9]{12}$/;
  const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

  const commonPlatforms = [
    "Facebook",
    "Instagram",
    "YouTube",
    "Twitter",
    "LinkedIn",
    "Own Website",
    "Other",
  ];

  // Fetch single affiliate
  useEffect(() => {
    const fetchAffiliate = async () => {
      try {
        const { data } = await API.get(`/affiliate/dashboard/single/${id}`);
        if (data?.affiliate) {
          const aff = data.affiliate;
          setFormData({
            name: aff.name || "",
            email: aff.email || "",
            phone: aff.phone || "",
            promotionPlatforms: aff.promotionPlatforms.length
              ? aff.promotionPlatforms.map((p) => ({
                  platform: p.platform,
                  customPlatform: "",
                  url: p.url,
                }))
              : [{ platform: "", customPlatform: "", url: "" }],
            bankAccountNumber: aff.bankAccountNumber || "",
            ifscCode: aff.ifscCode || "",
            bankName: aff.bankName || "",
            upiId: aff.upiId || "",
            panCardNo: aff.panCardNo || "",
            aadharCardNo: aff.aadharCardNo || "",
            panCardNoUrl: aff.panCardNoUrl || "",
            aadharCardNoUrl: aff.aadharCardNoUrl || "",
            status: aff.status || "Pending",
            rejectionReason: aff.rejectionReason || "",
          });
        }
      } catch (err) {
        console.error("Fetch single affiliate error:", err);
        setStatusMsg("❌ Failed to load affiliate data");
      } finally {
        setLoading(false);
      }
    };
    fetchAffiliate();
  }, [id]);

  // Handle changes
  const handleChange = (e, index, field) => {
    let { value } = e.target;
    if (field === "panCardNo") value = value.toUpperCase();
    if (field === "phone" || field === "aadharCardNo") value = value.replace(/\D/g, "");

    if (index === null || index === undefined) {
      setFormData((prev) => ({ ...prev, [field]: value }));
      return;
    }

    const platforms = [...formData.promotionPlatforms];
    platforms[index][field] = value;
    if (field === "platform" && value !== "Other") platforms[index].customPlatform = "";
    setFormData((prev) => ({ ...prev, promotionPlatforms: platforms }));
  };

  const addPlatform = () =>
    setFormData((prev) => ({
      ...prev,
      promotionPlatforms: [...prev.promotionPlatforms, { platform: "", customPlatform: "", url: "" }],
    }));

  const removePlatform = (index) => {
    const platforms = formData.promotionPlatforms.filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      promotionPlatforms: platforms.length ? platforms : [{ platform: "", customPlatform: "", url: "" }],
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required.";
    if (!formData.email.trim()) newErrors.email = "Email is required.";
    if (!formData.phone.trim()) newErrors.phone = "Phone is required.";
    else if (!phonePattern.test(formData.phone))
      newErrors.phone = "Phone must be exactly 10 digits.";
    if (!formData.panCardNo.trim()) newErrors.panCardNo = "PAN Card is required.";
    else if (!panPattern.test(formData.panCardNo))
      newErrors.panCardNo = "Invalid PAN format (e.g., ABCDE1234F).";
    if (!formData.aadharCardNo.trim()) newErrors.aadharCardNo = "Aadhar Card is required.";
    else if (!aadharPattern.test(formData.aadharCardNo))
      newErrors.aadharCardNo = "Aadhar must be exactly 12 digits.";

    if (formData.panCardNoUrl && !urlPattern.test(formData.panCardNoUrl))
      newErrors.panCardNoUrl = "Invalid PAN URL";

    if (formData.aadharCardNoUrl && !urlPattern.test(formData.aadharCardNoUrl))
      newErrors.aadharCardNoUrl = "Invalid Aadhar URL";

    if (formData.status === "Rejected" && !formData.rejectionReason.trim())
      newErrors.rejectionReason = "Rejection reason is required.";

    formData.promotionPlatforms.forEach((p, i) => {
      const platformName = p.platform === "Other" ? p.customPlatform : p.platform;
      if (!platformName.trim()) newErrors[`platform-${i}`] = "Platform name is required.";
      if (!p.url.trim()) newErrors[`url-${i}`] = "Platform URL is required.";
      else if (!urlPattern.test(p.url.trim())) newErrors[`url-${i}`] = "Invalid URL.";
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    try {
      const payload = { ...formData };
      payload.promotionPlatforms = payload.promotionPlatforms.map((p) => ({
        platform: p.platform === "Other" ? p.customPlatform : p.platform,
        url: p.url,
      }));

      await API.put(`/affiliate/update/${id}`, payload);
      setStatusMsg("✅ Affiliate updated successfully!");
      setTimeout(() => navigate("/affiliate"), 1500);
    } catch (err) {
      setStatusMsg("❌ Error: " + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };


  // if (loading) return <div className="p-3">Loading...</div>;

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/affiliate" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="future-card p-3">
            <div className="affiliateRegister">
              <h1 className="mb-3 h6">Edit Affiliate</h1>

              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-2">
                  <h6 className="text-sm mb-2">User Details</h6>
                  {/* Name */}
                  <div className="col-md-4 mb-2 form-group">
                    <input
                      type="text"
                      className={`form-control ${errors.name ? "is-invalid" : ""}`}
                      value={formData.name}
                      onChange={(e) => handleChange(e, null, "name")}
                    />
                    <label className="form-label">Full Name *</label>
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>

                  {/* Email */}
                  <div className="col-md-4 mb-2 form-group">
                    <input
                      type="email"
                      className={`form-control ${errors.email ? "is-invalid" : ""}`}
                      value={formData.email}
                      onChange={(e) => handleChange(e, null, "email")}
                    />
                    <label className="form-label">Email *</label>
                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                  </div>

                  {/* Phone */}
                  <div className="col-md-4 mb-2 form-group">
                    <input
                      type="text"
                      inputMode="numeric"
                      className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                      value={formData.phone}
                      onChange={(e) => handleChange(e, null, "phone")}
                      maxLength={10}
                    />
                    <label className="form-label">Phone *</label>
                    {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                  </div>

                  

                  {/* PAN */}
                  <div className="col-md-4 mb-2 form-group">
                    <input
                      type="text"
                      className={`form-control ${errors.panCardNo ? "is-invalid" : ""}`}
                      value={formData.panCardNo}
                      onChange={(e) => handleChange(e, null, "panCardNo")}
                      maxLength={10}
                    />
                    <label className="form-label">PAN Card *</label>
                    {errors.panCardNo && <div className="invalid-feedback">{errors.panCardNo}</div>}
                  </div>

                  {/* Aadhar */}
                  <div className="col-md-4 mb-2 form-group">
                    <input
                      type="text"
                      inputMode="numeric"
                      className={`form-control ${errors.aadharCardNo ? "is-invalid" : ""}`}
                      value={formData.aadharCardNo}
                      onChange={(e) => handleChange(e, null, "aadharCardNo")}
                      maxLength={12}
                    />
                    <label className="form-label">Aadhar *</label>
                    {errors.aadharCardNo && (
                      <div className="invalid-feedback">{errors.aadharCardNo}</div>
                    )}
                  </div>
                  {/* PAN URL */}
                  <div className="col-md-6 mb-2 form-group">
                    <input
                      type="url"
                      className={`form-control ${errors.panCardNoUrl ? "is-invalid" : ""}`}
                      value={formData.panCardNoUrl}
                      onChange={(e) => handleChange(e, null, "panCardNoUrl")}
                    />
                    <label className="form-label">PAN Card URL</label>
                    {errors.panCardNoUrl && <div className="invalid-feedback">{errors.panCardNoUrl}</div>}
                  </div>

                  {/* Aadhar URL */}
                  <div className="col-md-6 mb-2 form-group">
                    <input
                      type="url"
                      className={`form-control ${errors.aadharCardNoUrl ? "is-invalid" : ""}`}
                      value={formData.aadharCardNoUrl}
                      onChange={(e) => handleChange(e, null, "aadharCardNoUrl")}
                    />
                    <label className="form-label">Aadhar Card URL</label>
                    {errors.aadharCardNoUrl && (
                      <div className="invalid-feedback">{errors.aadharCardNoUrl}</div>
                    )}
                  </div>

                  {/* Bank / UPI */}
                  <h6 className="text-sm mb-2">Bank Details</h6>
                  <div className="col-md-4 form-group mb-2">

                    <input
                      type="text"
                      className="form-control"
                      value={formData.bankAccountNumber}
                      onChange={(e) => handleChange(e, null, "bankAccountNumber")}
                    />
                    <label className="form-label">Bank A/C</label>
                  </div>
                  <div className="col-md-4 form-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={formData.ifscCode}
                      onChange={(e) => handleChange(e, null, "ifscCode")}
                    />
                    <label className="form-label">IFSC</label>
                  </div>
                  <div className="col-md-4 form-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={formData.bankName}
                      onChange={(e) => handleChange(e, null, "bankName")}
                    />
                    <label className="form-label">Bank Name</label>
                  </div>
                  <div className="col-md-4 form-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={formData.upiId}
                      onChange={(e) => handleChange(e, null, "upiId")}
                    />
                    <label className="form-label">UPI ID</label>
                  </div>

                  {/* Promotion Platforms */}
                  <div className="col-12">
                    <h6 className="text-sm mb-2">Promotion Platforms *</h6>
                    {formData.promotionPlatforms.map((p, index) => {
                      const showRemove = index !== 0;
                      const isOther = p.platform === "Other";
                      const firstSelected = formData.promotionPlatforms[0].platform;

                      return (
                        <div key={index} className="mb-3 row g-2 align-items-center">
                          <div className="col">
                            <select
                              className={`form-select ${errors[`platform-${index}`] ? "is-invalid" : ""
                                }`}
                              value={p.platform}
                              onChange={(e) => handleChange(e, index, "platform")}
                              disabled={index > 0 && !firstSelected}
                            >
                              <option value="">Select Platform</option>
                              {commonPlatforms.map((c) => (
                                <option
                                  key={c}
                                  value={c}
                                  disabled={
                                    c !== "Other" &&
                                    formData.promotionPlatforms.some(
                                      (fp, i) => fp.platform === c && i !== index
                                    )
                                  }
                                >
                                  {c}
                                </option>
                              ))}
                            </select>

                            {isOther && (
                              <input
                                type="text"
                                className={`form-control mt-1 ${errors[`platform-${index}`] ? "is-invalid" : ""
                                  }`}
                                placeholder="Enter platform name"
                                value={p.customPlatform}
                                onChange={(e) => handleChange(e, index, "customPlatform")}
                              />
                            )}
                            {errors[`platform-${index}`] && (
                              <div className="invalid-feedback">
                                {errors[`platform-${index}`]}
                              </div>
                            )}
                          </div>

                          <div className="col">
                            <input
                              type="url"
                              className={`form-control ${errors[`url-${index}`] ? "is-invalid" : ""
                                }`}
                              placeholder="Platform URL"
                              value={p.url}
                              onChange={(e) => handleChange(e, index, "url")}
                              disabled={index > 0 && !firstSelected}
                            />
                            {errors[`url-${index}`] && (
                              <div className="invalid-feedback">
                                {errors[`url-${index}`]}
                              </div>
                            )}
                          </div>

                          <div className="col-auto">
                            {showRemove && (
                              <button
                                type="button"
                                className="btn btn-danger"
                                onClick={() => removePlatform(index)}
                              >
                                <i className="bi bi-dash-circle"></i>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {formData.promotionPlatforms[0].platform && (
                      <div className="text-end">
                        <button
                          type="button"
                          className="border-0 bg-success color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                          onClick={addPlatform}
                        >
                          <i className="bi bi-plus-circle"></i> Add Platform
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Status Select */}
                  <div className="col-md-4 mb-2 form-group">
                    <select
                      className="form-select"
                      value={formData.status}
                      onChange={(e) => handleChange(e, null, "status")}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                    <label className="form-label">Status *</label>
                  </div>
                   {/* Rejection Reason (only if status is Rejected) */}
                  {formData.status === "Rejected" && (
                    <div className="col-12 mb-2 form-group">
                      <textarea
                        className={`form-control ${errors.rejectionReason ? "is-invalid" : ""}`}
                        placeholder="Enter rejection reason"
                        value={formData.rejectionReason}
                        onChange={(e) => handleChange(e, null, "rejectionReason")}
                        rows={3}
                      />
                      {errors.rejectionReason && (
                        <div className="invalid-feedback">{errors.rejectionReason}</div>
                      )}
                    </div>
                  )}

                  <div className="col-12">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="border-0 bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                    >
                      {submitting ? "Please wait..." : "Update"}
                    </button>
                  </div>
                </div>
              </form>

              {statusMsg && (
                <div
                  className={`mt-3 text-sm border-0 py-2 alert ${statusMsg.startsWith("❌") ? "alert-danger" : "alert-success"
                    }`}
                >
                  {statusMsg}
                </div>
              )}

            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AffiliateEdit;
