import React, { useState } from "react";
import API from "../utils/axios";
import { Link } from "react-router-dom";

const AffiliateRegistration = () => {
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
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const urlPattern = /^(https?:\/\/[^\s]+)$/i;
  const phonePattern = /^[0-9]{10}$/;
  const aadharPattern = /^[0-9]{12}$/;
  const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/; // Standard PAN format

  const commonPlatforms = [
    "Facebook",
    "Instagram",
    "YouTube",
    "Twitter",
    "LinkedIn",
    "Own Website",
    "Other",
  ];

  /** ✅ Handles both top-level fields and promotionPlatforms */
  const handleChange = (e, index, field) => {
    let { value } = e.target;

    // Force PAN to uppercase
    if (field === "panCardNo") {
      value = value.toUpperCase();
    }

    // Allow only numbers in phone and aadhar
    if (field === "phone" || field === "aadharCardNo") {
      value = value.replace(/\D/g, "");
    }

    // Top-level fields
    if (index === null || index === undefined) {
      setFormData((prev) => ({ ...prev, [field]: value }));
      return;
    }

    // Promotion platform fields
    const platforms = [...formData.promotionPlatforms];
    platforms[index][field] = value;

    if (field === "platform" && value !== "Other") {
      platforms[index].customPlatform = "";
    }

    setFormData((prev) => ({ ...prev, promotionPlatforms: platforms }));
  };

  const addPlatform = () => {
    setFormData((prev) => ({
      ...prev,
      promotionPlatforms: [
        ...prev.promotionPlatforms,
        { platform: "", customPlatform: "", url: "" },
      ],
    }));
  };

  const removePlatform = (index) => {
    const platforms = formData.promotionPlatforms.filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      promotionPlatforms: platforms.length
        ? platforms
        : [{ platform: "", customPlatform: "", url: "" }],
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required.";
    if (!formData.email.trim()) newErrors.email = "Email is required.";

    // ✅ Phone Validation
    if (!formData.phone.trim()) newErrors.phone = "Phone is required.";
    else if (!phonePattern.test(formData.phone))
      newErrors.phone = "Phone must be exactly 10 digits.";

    // ✅ PAN Validation
    if (!formData.panCardNo.trim()) newErrors.panCardNo = "PAN Card is required.";
    else if (!panPattern.test(formData.panCardNo))
      newErrors.panCardNo = "Invalid PAN format (e.g., ABCDE1234F).";

    // ✅ Aadhar Validation
    if (!formData.aadharCardNo.trim())
      newErrors.aadharCardNo = "Aadhar Card is required.";
    else if (!aadharPattern.test(formData.aadharCardNo))
      newErrors.aadharCardNo = "Aadhar must be exactly 12 digits.";

    // ✅ URL Validation
    if (formData.panCardNoUrl && !urlPattern.test(formData.panCardNoUrl.trim())) newErrors.panCardNoUrl = "Invalid PAN Card URL";
    if (formData.aadharCardNoUrl && !urlPattern.test(formData.aadharCardNoUrl.trim())) newErrors.aadharCardNoUrl = "Invalid Aadhar Card URL";
    
    // ✅ Promotion Platforms
    formData.promotionPlatforms.forEach((p, index) => {
      const platformName = p.platform === "Other" ? p.customPlatform : p.platform;
      if (!platformName.trim())
        newErrors[`platform-${index}`] = "Platform name is required.";
      if (!p.url.trim()) newErrors[`url-${index}`] = "Platform URL is required.";
      else if (!urlPattern.test(p.url.trim()))
        newErrors[`url-${index}`] = "Invalid URL.";
      else if (/[<>]|script/i.test(p.url))
        newErrors[`url-${index}`] = "Invalid URL content.";
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData({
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
    });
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

      const response = await API.post("/affiliate/register", payload);
      setStatus("✅ Registered successfully!");
      setErrors({});
      resetForm();
    } catch (error) {
      setStatus("❌ Error: " + (error.response?.data?.message || error.message));
      console.error(error);
    } finally {
      setSubmitting(false);
      setTimeout(() => setStatus(""), 3000); // Auto-hide after 3 sec
    }
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
      <Link to="/affiliate" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="future-card p-3">
            <div className="affiliateRegister">
              <h1 className="mb-3 h6">Affiliate Registration</h1>
              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-2">
                  {/* Name */}
                  <div className="col-12 col-md-4 mb-2 form-group">
                    <input
                      type="text"
                      name="name"
                      className={`form-control ${errors.name ? "is-invalid" : ""}`}
                      value={formData.name}
                      onChange={(e) => handleChange(e, null, "name")}
                    />
                    <label className="form-label">Full Name *</label>
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>

                  {/* Email */}
                  <div className="col-12 col-md-4 mb-2 form-group">
                    <input
                      type="email"
                      name="email"
                      className={`form-control ${errors.email ? "is-invalid" : ""}`}
                      value={formData.email}
                      onChange={(e) => handleChange(e, null, "email")}
                    />
                    <label className="form-label">Email *</label>
                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                  </div>

                  {/* Phone */}
                  <div className="col-12 col-md-4 mb-2 form-group">
                    <input
                      type="text"
                      inputMode="numeric"
                      className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                      value={formData.phone}
                      onChange={(e) => handleChange(e, null, "phone")}
                      maxLength={10}
                    />
                    <label className="form-label">Phone Number *</label>
                    {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                  </div>

                  {/* PAN */}
                  <div className="col-12 col-md-6 mb-2 form-group">
                    <input
                      type="text"
                      className={`form-control ${errors.panCardNo ? "is-invalid" : ""}`}
                      value={formData.panCardNo}
                      onChange={(e) => handleChange(e, null, "panCardNo")}
                      maxLength={10}
                    />
                    <label className="form-label">PAN Card No *</label>
                    {errors.panCardNo && (
                      <div className="invalid-feedback">{errors.panCardNo}</div>
                    )}
                  </div>
                  {/* pan url */}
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

                  {/* Aadhar */}
                  <div className="col-12 col-md-6 mb-2 form-group">
                    <input
                      type="text"
                      inputMode="numeric"
                      className={`form-control ${errors.aadharCardNo ? "is-invalid" : ""}`}
                      value={formData.aadharCardNo}
                      onChange={(e) => handleChange(e, null, "aadharCardNo")}
                      maxLength={12}
                    />
                    <label className="form-label">Aadhar Card No *</label>
                    {errors.aadharCardNo && (
                      <div className="invalid-feedback">{errors.aadharCardNo}</div>
                    )}
                  </div>
                  {/* aadhar url */}

                  <div className="col-md-6 mb-2 form-group">
                    <input
                      type="url"
                      className={`form-control ${errors.aadharCardNoUrl ? "is-invalid" : ""}`}
                      value={formData.aadharCardNoUrl}
                      onChange={(e) => handleChange(e, null, "aadharCardNoUrl")}
                    />
                    <label className="form-label">Aadhar Card URL</label>
                    {errors.aadharCardNoUrl && <div className="invalid-feedback">{errors.aadharCardNoUrl}</div>}
                  </div>

                  {/* Bank/UPI */}
                  <div className="col-12 col-md-4 form-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={formData.bankAccountNumber}
                      onChange={(e) => handleChange(e, null, "bankAccountNumber")}
                    />
                    <label className="form-label">Bank A/C</label>
                  </div>

                  <div className="col-12 col-md-4 form-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={formData.ifscCode}
                      onChange={(e) => handleChange(e, null, "ifscCode")}
                    />
                    <label className="form-label">IFSC Code</label>
                  </div>

                  <div className="col-12 col-md-4 form-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={formData.bankName}
                      onChange={(e) => handleChange(e, null, "bankName")}
                    />
                    <label className="form-label">Bank Name</label>
                  </div>

                  <div className="col-12 col-md-4 form-group mb-2">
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
                    <h6 className="text-sm mb-2">How will you promote us? *</h6>
                    {formData.promotionPlatforms.map((p, index) => {
                      const showRemove = index !== 0;
                      const isOther = p.platform === "Other";
                      const firstSelected = formData.promotionPlatforms[0].platform;

                      return (
                        <div key={index} className="mb-3 row g-2 align-items-center">
                          <div className="col">
                            <select
                              className={`form-select ${
                                errors[`platform-${index}`] ? "is-invalid" : ""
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
                                className={`form-control mt-1 ${
                                  errors[`platform-${index}`] ? "is-invalid" : ""
                                }`}
                                placeholder="Enter platform name"
                                value={p.customPlatform}
                                onChange={(e) =>
                                  handleChange(e, index, "customPlatform")
                                }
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
                              className={`form-control ${
                                errors[`url-${index}`] ? "is-invalid" : ""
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

                  <div className="col-12">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="border-0 bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                    >
                      {submitting ? "Please wait..." : (
                        <>
                          <i className="bi bi-plus-circle"></i> Register
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

              {status && <div className="mt-3 alert alert-info">{status}</div>}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AffiliateRegistration;
