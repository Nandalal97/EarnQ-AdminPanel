import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../utils/axios";
import { getAuthToken } from '../utils/getAuthToken';
import { decodeToken } from '../utils/decodeToken';

const AddContestQuestion = () => {
  const token = getAuthToken();
  const user = decodeToken(token);

  const [formData, setFormData] = useState({
    questionSetId: "",
    questionText: "",
    options: ["", "", "", ""],
    correctAnswer: '',
    createdBy: user.adminId,
  });

  const [errors, setErrors] = useState({});
  const [serverMessage, setServerMessage] = useState({ text: "", type: "" });
  const [questionSet, setquestionSet] = useState([]);

  useEffect(() => {
    const fetchquestionSet = async () => {
      try {
        const res = await API.get("/contest/questionSet/all");
        const questionSetList = res.data.data || [];

        const storedSetId = localStorage.getItem("questionSetId");

        setquestionSet(questionSetList);

        if (storedSetId) {
          setFormData(prev => ({
            ...prev,
            questionSetId: storedSetId.replace(/"/g, '')
          }));
        }

      } catch (error) {
        console.error("Error fetching questionSet:", error);
      }
    };
    fetchquestionSet();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("option")) {
      const index = parseInt(name.replace("option", ""));
      const updatedOptions = [...formData.options];
      updatedOptions[index] = value;
      setFormData({ ...formData, options: updatedOptions });
      if (value.trim()) {
        setErrors((prev) => {
          const newErr = { ...prev };
          delete newErr[`option${index}`];
          return newErr;
        });
      }
    } else {
      setFormData({ ...formData, [name]: value });
      if (value.trim()) {
        setErrors((prev) => {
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

    if (!questionSetId || questionSetId === "") {
      newErrors.questionSetId = "Please select a Questions set.";
    }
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
      ...formData,
      correctAnswer: parseInt(formData.correctAnswer),
    };

    try {
      await API.post("/contest/questionSet/question/create", payload);
      setFormData(prev => ({
        ...prev,
        questionText: "",
        options: ["", "", "", ""],
        correctAnswer: '',
      }));
      setErrors({});
      setServerMessage({ text: "Question added successfully!", type: "success" });
    } catch (error) {
      console.error("Error submitting question:", error);
      setServerMessage({ text: "Failed to add question. Please try again.", type: "danger" });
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
          <div className="row g-1 text-sm">
            <div className="col-12 col-md-12">
              <div className="future-card p-3">
                <h4 className="mb-3 text-lg">Add Question</h4>
                <form onSubmit={handleSubmit}>
                  <div className="row g-2">
                    <div className="col-12 col-md-12 mb-2 form-group">
                      <select
                        name="questionSetId"
                        className="form-select bg-white"
                        value={formData.questionSetId}
                        onChange={handleChange}
                        disabled
                      >
                        <option value="">Choose Quetion Set</option>
                        {questionSet.map((questionSets) => (
                          <option key={questionSets._id} value={questionSets._id}>
                            {questionSets.title}
                          </option>
                        ))}
                      </select>
                      <label className="form-label">Select Question Set</label>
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
                    <label htmlFor="correctAnswer" className="form-label">
                      Correct Answer
                    </label>
                    <small className="text-muted text-xsm">
                      0 = Option A, 1 = Option B, etc.
                    </small><br />
                    {errors.correctAnswer && (
                      <small className="text-danger">{errors.correctAnswer}</small>
                    )}
                  </div>

                  <button type="submit" className="btn btn-primary text-sm btn-sm">
                    Add Question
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

export default AddContestQuestion;
