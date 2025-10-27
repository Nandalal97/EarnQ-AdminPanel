import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from 'react-router-dom';
import API from "../utils/axios";

const EditContestQuestion = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { question } = location.state || {};

  // Safely handle missing `question`
  useEffect(() => {
    if (!question) {
      navigate('/contest/questions-set/questions');
    }
  }, [question, navigate]);

  const [formData, setFormData] = useState({
    questionSetId: question?.questionSetId || "",
    questionText: question?.questionText || "",
    options: question?.options?.length === 4 ? question.options : ["", "", "", ""],
    correctAnswer: question?.correctAnswer?.toString() || "",
  });

  const [errors, setErrors] = useState({});
  const [serverMessage, setServerMessage] = useState({ text: "", type: "" });
  const [contests, setContests] = useState([]);

  useEffect(() => {
    const fetchContests = async () => {
      try {
        const res = await API.get("/contest/questionSet/all");
        setContests(res.data.data || []);
      } catch (error) {
        console.error("Error fetching contests:", error);
      }
    };
    fetchContests();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("option")) {
      const index = parseInt(name.replace("option", ""));
      const updatedOptions = [...formData.options];
      updatedOptions[index] = value;
      setFormData({ ...formData, options: updatedOptions });

      if (value.trim()) {
        setErrors(prev => {
          const newErr = { ...prev };
          delete newErr[`option${index}`];
          return newErr;
        });
      }
    } else {
      setFormData({ ...formData, [name]: value });
      if (value.trim()) {
        setErrors(prev => {
          const newErr = { ...prev };
          delete newErr[name];
          return newErr;
        });
      }
    }
  };

  const validate = () => {
    const newErrors = {};
    const { questionSetId, questionText, options, correctAnswer } = formData;

    if (!questionSetId) newErrors.questionSetId = "Please select a contest.";
    if (!questionText.trim()) newErrors.questionText = "Question is required.";

    options.forEach((opt, i) => {
      if (!opt.trim()) newErrors[`option${i}`] = `Option ${String.fromCharCode(65 + i)} is required.`;
    });

    if (correctAnswer === "") {
      newErrors.correctAnswer = "Correct answer index is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerMessage({ text: "", type: "" });

    if (!validate()) return;

    const payload = {
      questionSetId: formData.questionSetId,
      questionText: formData.questionText,
      options: formData.options,
      correctAnswer: parseInt(formData.correctAnswer),
    };

    try {
      const res = await API.put(`/contest/questionSet/question/update/${question._id}`, payload);
      if (res.data.success) {
        setServerMessage({ text: "Question updated successfully!", type: "success" });
        setTimeout(() => {
        navigate('/contest/questions-set/questions');
      }, 2000);
      } else {
        throw new Error("Update failed");
      }
    } catch (error) {
      console.error("Error submitting question:", error);
      setServerMessage({ text: "Failed to update question. Please try again.", type: "danger" });
    }

    setTimeout(() => {
      setServerMessage({ text: "", type: "" });
    }, 3000);
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/contest/questions-set/questions" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="row g-2">
            <div className="col-12 col-md-12">
              <div className="future-card p-3">
                <h4 className="mb-3 text-lg">Edit Contest Question</h4>

                <form onSubmit={handleSubmit}>
                  <div className="row g-1">
                    <div className="col-12 col-md-12 mb-2 form-group">
                      <select
                        name="questionSetId"
                        className="form-select bg-white"
                        value={formData.questionSetId}
                        onChange={handleChange}
                        disabled
                      >
                        <option value="">Choose contest</option>
                        {contests.map((contest) => (
                          <option key={contest._id} value={contest._id}>
                            {contest.title}
                          </option>
                        ))}
                      </select>
                      <label className="form-label">Select Contest</label>
                      {errors.questionSetId && <small className="text-danger">{errors.questionSetId}</small>}
                    </div>

                    <div className="col-12 form-group">
                      <textarea
                        name="questionText"
                        className="form-control"
                        rows="2"
                        value={formData.questionText}
                        onChange={handleChange}
                      />
                      <label className="form-label">Question</label>
                      {errors.questionText && <small className="text-danger">{errors.questionText}</small>}
                    </div>

                    {["A", "B", "C", "D"].map((label, index) => (
                      <div className="col-md-6 form-group" key={index}>
                        <input
                          type="text"
                          name={`option${index}`}
                          className="form-control"
                          value={formData.options[index]}
                          onChange={handleChange}
                        />
                        <label className="form-label">{`Option ${label}`}</label>
                        {errors[`option${index}`] && (
                          <small className="text-danger">{errors[`option${index}`]}</small>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="mb-3 mt-2 form-group">
                    <select
                      id="correctAnswer"
                      name="correctAnswer"
                      className="form-select"
                      value={formData.correctAnswer}
                      onChange={handleChange}
                    >
                      <option value="">Choose..</option>
                      <option value="0">A (0)</option>
                      <option value="1">B (1)</option>
                      <option value="2">C (2)</option>
                      <option value="3">D (3)</option>
                    </select>
                    <label htmlFor="correctAnswer" className="form-label">Correct Answer</label>
                    <small className="text-muted text-xsm">0 = Option A, 1 = Option B, etc.</small><br />
                    {errors.correctAnswer && (
                      <small className="text-danger">{errors.correctAnswer}</small>
                    )}
                  </div>

                  <button type="submit" className="btn-one bg-one text-lg color-white cursor-pointer border-0">
                    Update Question
                  </button>
                </form>

                {serverMessage.text && (
                  <div className={`mt-3 text-${serverMessage.type}`}>
                    {serverMessage.text}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default EditContestQuestion;
