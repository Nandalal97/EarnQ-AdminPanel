import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API from "../utils/axios";

const languages = ["en", "hi", "bn", "mr", "gu", "pa", "ta", "te", "kn", "or"];

function EditQuestion() {
  const { question_id } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [subjectGroup, setSubjectGroup] = useState([]); // stores all subject/category data
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    category: "",
    subject: "",
    correct_option: "",
    translations: languages.reduce((acc, lang) => {
      acc[lang] = {
        question: "",
        options: { A: "", B: "", C: "", D: "" },
        explanation: "",
      };
      return acc;
    }, {}),
  });

  // Load categories and subjects (once)
  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [catRes, subRes] = await Promise.all([
          API.get("/categories"),
          API.get("/subjects"),
        ]);
        setCategories(catRes.data);
        setSubjectGroup(subRes.data || []);
      } catch (err) {
        console.error("Initial load failed:", err);
      }
    };
    loadInitial();
  }, []);

  // Load question data
  useEffect(() => {
    const fetchQuestion = async () => {
      try {
        const res = await API.get(`/questions/single/${question_id}`);
        const data = res.data;
        if (data.status === 1) {
          const q = {
            category: data.category,
            subject: data.subject,
            correct_option: data.correct_option,
            translations: data.translations,
          };
          setForm(q);
          const selected = subjectGroup.find(
            (item) => item.category_id === data.category
          );
          setSubjects(selected?.subjects || []);
        } else {
          setMessage("Question not found");
        }
      } catch (error) {
        console.error("Error loading question:", error);
        setMessage("Failed to load question");
      }
    };

    if (subjectGroup.length > 0) fetchQuestion();
  }, [subjectGroup, question_id]);

  const handleCategoryChange = (e) => {
    const selectedCategory = e.target.value;
    setForm({ ...form, category: selectedCategory, subject: "" });

    const selected = subjectGroup.find(
      (item) => item.category_id === selectedCategory
    );
    setSubjects(selected?.subjects || []);
  };

  const handleChange = (lang, field, value) => {
    setForm((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [lang]: {
          ...prev.translations[lang],
          [field]: value,
        },
      },
    }));
  };

  const handleOptionChange = (lang, optionKey, value) => {
    setForm((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [lang]: {
          ...prev.translations[lang],
          options: {
            ...prev.translations[lang].options,
            [optionKey]: value,
          },
        },
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.patch(`/questions/update/${question_id}`, form);
      const data = res.data;

    //   if (!data.status) throw new Error(data.msg || "Error");

      setMessage("Question updated successfully!");
      setTimeout(() => navigate("/questions", { state: { reload: true } }), 2000);
    } catch (err) {
      console.error(err);
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/questions" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="row g-2 d-flerx justify-content-center">
            <div className="col-12 col-md-12">
              <div className="future-card p-3">
                <div className="register-card p-4">
                  <h2 className="text-lg font-semibold mb-4">Edit Question</h2>

                  <form onSubmit={handleSubmit}>
                    <div className="row g-2">
                      {/* Category Dropdown */}
                      <div className="col-12 col-md-4 form-group">
                        <select
                          className="form-select"
                          value={form.category}
                          onChange={handleCategoryChange}
                        >
                          <option value="">Select Category</option>
                          {categories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                        <label>Category</label>
                      </div>

                      {/* Subject Dropdown */}
                      <div className="col-12 col-md-4 form-group">
                        <select
                          className="form-select"
                          value={form.subject}
                          onChange={(e) =>
                            setForm({ ...form, subject: e.target.value })
                          }
                        >
                          <option value="">Select Subject</option>
                          {subjects.map((sub) => (
                            <option key={sub.id} value={sub.id}>
                              {sub.name}
                            </option>
                          ))}
                        </select>
                        <label>Subject</label>
                      </div>

                      {/* Correct Option */}
                      <div className="col-12 col-md-4 form-group">
                        <select
                          className="form-select"
                          value={form.correct_option}
                          onChange={(e) =>
                            setForm({ ...form, correct_option: e.target.value })
                          }
                        >
                          <option value="">Select</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                        </select>
                        <label>Correct Option</label>
                      </div>

                      {/* Multilingual Fields */}
                      {languages.map((lang) => (
                        <div key={lang} className="row g-2">
                          <h3 className="font-bold uppercase pb-1 text-lg">
                            {lang}:
                          </h3>

                          <div className="col-12 form-group">
                            <input
                              type="text"
                              className="form-control"
                              value={form.translations[lang]?.question || ""}
                              onChange={(e) =>
                                handleChange(lang, "question", e.target.value)
                              }
                            />
                            <label>Question</label>
                          </div>

                          {["A", "B", "C", "D"].map((opt) => (
                            <div
                              key={opt}
                              className="col-12 col-md-3 form-group"
                            >
                              <input
                                type="text"
                                className="form-control"
                                value={
                                  form.translations[lang]?.options?.[opt] || ""
                                }
                                onChange={(e) =>
                                  handleOptionChange(lang, opt, e.target.value)
                                }
                              />
                              <label>Option {opt}</label>
                            </div>
                          ))}

                          <div className="col-12 form-group">
                            <textarea
                              className="form-control"
                              value={
                                form.translations[lang]?.explanation || ""
                              }
                              onChange={(e) =>
                                handleChange(
                                  lang,
                                  "explanation",
                                  e.target.value
                                )
                              }
                            />
                            <label>Explanation</label>
                          </div>
                        </div>
                      ))}

                      <div className="col-12">
                        <button type="submit" className="defaltBtn">
                          <span>Update Question</span>
                        </button>
                      </div>
                    </div>
                  </form>

                  {message && (
                    <div className="alert border-0 text-sm alert-info mt-2">{message}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default EditQuestion;
