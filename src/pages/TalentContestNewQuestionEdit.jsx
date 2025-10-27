import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../utils/axios";
import Swal from "sweetalert2";

const TalentContestNewQuestionEdit = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const contest = location.state?.contest || null;
  const questionId = location.state?.question?._id;

  const [contestTitle, setContestTitle] = useState(contest?.title || "");
  const [contestId, setContestId] = useState(contest?._id || "");
  const [slotId, setSlotId] = useState("");
  const [questionText, setQuestionText] = useState({ en: "", bn: "", hi: "" });
  const [questionType, setQuestionType] = useState("mcq");
  const [marks, setMarks] = useState(1);
  const [options, setOptions] = useState([
    { optionText: { en: "", bn: "", hi: "" }, isCorrect: false },
  ]);

  // ✅ Fetch question details from API on mount
  useEffect(() => {
    const fetchQuestion = async () => {
      if (!questionId) return;
      try {
        const res = await API.get(`/admin/talent/questions/single/${questionId}`);
        const q = res.data.question;
        if (q) {
          setSlotId(q.slotId);
          setQuestionText(q.questionText);
          setQuestionType(q.questionType);
          setMarks(q.marks);
          // Fill all options
          setOptions(q.options);
        }
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to fetch question", "error");
      }
    };

    fetchQuestion();
  }, [questionId]);

  const handleQuestionChange = (lang, value) => {
    setQuestionText({ ...questionText, [lang]: value });
  };

  const handleOptionChange = (index, lang, value) => {
    const updated = [...options];
    updated[index].optionText[lang] = value;
    setOptions(updated);
  };

  const handleCorrectChange = (index) => {
    const updated = [...options];
    updated[index].isCorrect = !updated[index].isCorrect;
    setOptions(updated);
  };

  const addOption = () => {
    setOptions([
      ...options,
      { optionText: { en: "", bn: "", hi: "" }, isCorrect: false },
    ]);
  };

  const removeOption = (index) => {
    const updated = [...options];
    updated.splice(index, 1);
    setOptions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      _id: questionId, // important for edit
      contestId,
      slotId,
      questionText,
      questionType,
      marks,
      options,
    };

    try {
      await API.put(`/admin/talent/questions/edit/${questionId}`, payload);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Question updated successfully!",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        customClass: { popup: "custom-toast" },
      });
      navigate("/talent/questions", { state: contest });
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to update question", "error");
    }
  };

  const handleBack = () => {
    navigate("/talent/questions", { state: contest });
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <span className="backBtn" onClick={handleBack}>
          <i className="fas fa-long-arrow-alt-left"></i>
        </span>

        <section>
          <div className="future-card p-3">
            <div className="talentContestQuestions">
              <h6 className="mb-2">Edit Talent Question</h6>

              <form onSubmit={handleSubmit} className="text-lg">
                {/* Contest & Slot */}
                <div className="mb-3">
                  <label className="form-label">Contest ID</label>
                  <input
                    type="text"
                    className="form-control"
                    value={contestTitle}
                    readOnly
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Slot ID</label>
                  <select
                    className="form-select"
                    value={slotId}
                    onChange={(e) => setSlotId(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Select Slot...
                    </option>
                    <option value="slot-1">Slot-1</option>
                    <option value="slot-2">Slot-2</option>
                    <option value="slot-3">Slot-3</option>
                    <option value="slot-4">Slot-4</option>
                    <option value="slot-5">Slot-5</option>
                    <option value="slot-6">Slot-6</option>
                  </select>
                </div>

                {/* Question Text */}
                <div className="mb-3">
                  <label className="form-label">Question Text</label>
                  <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="English"
                    value={questionText.en}
                    onChange={(e) => handleQuestionChange("en", e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Bengali"
                    value={questionText.bn}
                    onChange={(e) => handleQuestionChange("bn", e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Hindi"
                    value={questionText.hi}
                    onChange={(e) => handleQuestionChange("hi", e.target.value)}
                    required
                  />
                </div>

                {/* Options */}
                <div className="mb-3">
                  <label className="form-label">Options</label>
                  {options.map((opt, index) => (
                    <div
                      key={index}
                      className="border-0 rounded p-2 mb-3 bg-light"
                    >
                      <div className="row g-2">
                        <div className="col-md">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="English Option"
                            value={opt.optionText.en}
                            onChange={(e) =>
                              handleOptionChange(index, "en", e.target.value)
                            }
                            required
                          />
                        </div>
                        <div className="col-md">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Bengali Option"
                            value={opt.optionText.bn}
                            onChange={(e) =>
                              handleOptionChange(index, "bn", e.target.value)
                            }
                            required
                          />
                        </div>
                        <div className="col-md">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Hindi Option"
                            value={opt.optionText.hi}
                            onChange={(e) =>
                              handleOptionChange(index, "hi", e.target.value)
                            }
                            required
                          />
                        </div>
                      </div>

                      <div className="d-flex justify-content-between mt-2">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={opt.isCorrect}
                            onChange={() => handleCorrectChange(index)}
                            id={`correct-${index}`}
                          />
                          <label
                            className="form-check-label"
                            htmlFor={`correct-${index}`}
                          >
                            Correct Answer
                          </label>
                        </div>

                        {options.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeOption(index)}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="btn btn-success btn-sm text-sm"
                    onClick={addOption}
                  >
                    + Add Option
                  </button>
                </div>

                {/* Question Type & Marks */}
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Question Type</label>
                    <select
                      className="form-select"
                      value={questionType}
                      onChange={(e) => setQuestionType(e.target.value)}
                    >
                      <option value="mcq">MCQ</option>
                      <option value="text">Text</option>
                      <option value="numeric">Numeric</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Marks</label>
                    <input
                      type="number"
                      className="form-control"
                      value={marks}
                      min={1}
                      onChange={(e) => setMarks(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer border-0 text-lg">
                  Update Question
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default TalentContestNewQuestionEdit;
