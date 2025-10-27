import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/axios';

const languages = ['en', 'hi', 'bn', 'mr', 'gu', 'pa', 'ta', 'te', 'kn', 'or'];

function AddQuestions() {
    const [message, setMessage] = useState('');
    const [categories, setCategories] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [errors, setErrors] = useState({});
    const navigator = useNavigate();
    const [form, setForm] = useState({
        category: '',
        subject: '',
        correct_option: '',
        translations: languages.reduce((acc, lang) => {
            acc[lang] = {
                question: '',
                options: { A: '', B: '', C: '', D: '' },
                explanation: ''
            };
            return acc;
        }, {})
    });

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await API.get('/categories');

                setCategories(res.data);
            } catch (err) {
                console.error('Failed to load categories:', err);
            }
        };
        fetchCategories();
    }, []);


    const handleCategoryChange = (e) => {
        const selectedCategory = e.target.value;
        setForm({ ...form, category: selectedCategory, subject: '' });

        const fetchSubjects = async () => {
            try {
                const res = await API.get('/subjects');
                const selected = res.data.find(
                    item => item.category_id === selectedCategory
                );
                const subjectList = selected?.subjects || [];
                setSubjects(subjectList);
                // ✅ Log the full subject list
                
            } catch (err) {
                console.error('Failed to load subjects:', err);
                setSubjects([]);
            }
        };

        fetchSubjects();
    };



    const handleChange = (lang, field, value) => {
        setForm(prev => ({
            ...prev,
            translations: {
                ...prev.translations,
                [lang]: {
                    ...prev.translations[lang],
                    [field]: value
                }
            }
        }));
    };

    const handleOptionChange = (lang, optionKey, value) => {
        setForm(prev => ({
            ...prev,
            translations: {
                ...prev.translations,
                [lang]: {
                    ...prev.translations[lang],
                    options: {
                        ...prev.translations[lang].options,
                        [optionKey]: value
                    }
                }
            }
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!form.category.trim()) newErrors.category = 'Category is required';
        if (!form.subject.trim()) newErrors.subject = 'Subject is required';
        if (!form.correct_option) newErrors.correct_option = 'Correct option is required';

        const languages = Object.keys(form.translations);

        languages.forEach((lang) => {
            const t = form.translations[lang];

            // Always validate English
            if (lang === 'en') {
                if (!t.question.trim()) newErrors[`question-${lang}`] = `Question (${lang}) is required`;
                ['A', 'B', 'C', 'D'].forEach(opt => {
                    if (!t.options[opt].trim()) newErrors[`option-${lang}-${opt}`] = `Option ${opt} (${lang}) is required`;
                });
                if (!t.explanation.trim()) newErrors[`explanation-${lang}`] = `Explanation (${lang}) is required`;
            }

            // For other languages: if question is filled, then require options + explanation
            else if (t.question.trim()) {
                ['A', 'B', 'C', 'D'].forEach(opt => {
                    if (!t.options[opt].trim()) newErrors[`option-${lang}-${opt}`] = `Option ${opt} (${lang}) is required`;
                });
                if (!t.explanation.trim()) newErrors[`explanation-${lang}`] = `Explanation (${lang}) is required`;
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) {
            setMessage('');
            return;
        }

        try {
            const res = await API.post('/questions/add-question', form, {
                headers: { 'Content-Type': 'application/json' }
            });
            setMessage('Question added successfully!');
            setErrors({});
            setForm({
                category: '',
                subject: '',
                correct_option: '',
                translations: languages.reduce((acc, lang) => {
                    acc[lang] = {
                        question: '',
                        options: { A: '', B: '', C: '', D: '' },
                        explanation: ''
                    };
                    return acc;
                }, {})
            });

            setSubjects([]);
        } catch (err) {
            console.error(err);
            setMessage(`Error: ${err.message}`);
        }
    };

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(''), 4000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <Link to="/questions" className='backBtn'><i className="fas fa-long-arrow-alt-left"></i></Link>
                <section>
                    <div className="row g-2 d-flerx justify-content-center">
                        <div className="col-12 col-md-12">
                            <div className="future-card p-3">
                                <div className="register-card">
                                    <div className='d-flex justify-content-between'>
                                        <div>
                                            <h2 className="text-lg font-semibold mb-4 color-primary"><i className="fas fa-plus-circle"></i> Add Question</h2>
                                        </div>
                                        <div>
                                            <span className='bg-one color-white me-1 pt-0 pb-1 px-2 rounded-1 cursor-pointer text-lg' onClick={() => navigator('/category')}>Category</span>
                                            <span className='bg-one color-white me-1 pt-0 pb-1 px-2 rounded-1 cursor-pointer text-lg' onClick={() => navigator('/subject')}>Subject</span>

                                        </div>
                                    </div>



                                    <form onSubmit={handleSubmit}>
                                        <div className="row g-2">
                                            <div className="col-12 col-md-4 form-group">
                                                <select
                                                    className={`form-select ${errors.category ? 'is-invalid' : ''}`}
                                                    value={form.category}
                                                    onChange={handleCategoryChange}
                                                >
                                                    <option value="">Select Category</option>
                                                    {categories.map(cat => (
                                                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                                                    ))}
                                                </select>
                                                <label>Category</label>
                                                {errors.category && <small className="text-danger">{errors.category}</small>}
                                            </div>
                                            <div className="col-12 col-md-4 form-group">
                                                <select
                                                    className={`form-select bg-white ${errors.subject ? 'is-invalid' : ''}`}
                                                    value={form.subject}
                                                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                                                    disabled={!form.category} // Disable when category not selected
                                                >
                                                    <option value="">Select Subject</option>
                                                    {subjects.map(sub => (
                                                        <option key={sub.id} value={sub.id}>{sub.name}</option>
                                                    ))}
                                                </select>
                                                <label>Subject</label>
                                                {errors.subject && <small className="text-danger">{errors.subject}</small>}
                                            </div>

                                            <div className="col-12 col-md-4 form-group">
                                                <select
                                                    className={`form-select ${errors.correct_option ? 'is-invalid' : ''}`}
                                                    value={form.correct_option}
                                                    onChange={(e) => setForm({ ...form, correct_option: e.target.value })}
                                                >
                                                    <option value="">Select</option>
                                                    <option value="A">A</option>
                                                    <option value="B">B</option>
                                                    <option value="C">C</option>
                                                    <option value="D">D</option>
                                                </select>
                                                <label>Correct Option</label>
                                                {errors.correct_option && <small className="text-danger">{errors.correct_option}</small>}
                                            </div>

                                            {languages.map((lang) => (
                                                <div key={lang} className=" row g-2">
                                                    <h3 className="font-bold uppercase pb-1 text-lg">{lang}:</h3>
                                                    <div className="col-12 form-group">
                                                        <input
                                                            type="text"
                                                            className={`form-control ${errors[`question-${lang}`] ? 'is-invalid' : ''}`}
                                                            value={form.translations[lang].question}
                                                            onChange={(e) => handleChange(lang, 'question', e.target.value)}
                                                        />
                                                        <label>Question</label>
                                                        {errors[`question-${lang}`] && <small className="text-danger">{errors[`question-${lang}`]}</small>}
                                                    </div>

                                                    {['A', 'B', 'C', 'D'].map(opt => (
                                                        <div key={opt} className="col-12 col-md-3 form-group">
                                                            <input
                                                                type="text"
                                                                className={`form-control ${errors[`option-${lang}-${opt}`] ? 'is-invalid' : ''}`}
                                                                value={form.translations[lang].options[opt]}
                                                                onChange={(e) => handleOptionChange(lang, opt, e.target.value)}
                                                            />
                                                            <label>Option {opt}</label>
                                                            {errors[`option-${lang}-${opt}`] && <small className="text-danger">{errors[`option-${lang}-${opt}`]}</small>}
                                                        </div>
                                                    ))}

                                                    <div className="col-12 form-group">
                                                        <textarea
                                                            className={`form-control ${errors[`explanation-${lang}`] ? 'is-invalid' : ''}`}
                                                            value={form.translations[lang].explanation}
                                                            onChange={(e) => handleChange(lang, 'explanation', e.target.value)}
                                                        />
                                                        <label>Explanation</label>
                                                        {errors[`explanation-${lang}`] && <small className="text-danger">{errors[`explanation-${lang}`]}</small>}
                                                    </div>
                                                </div>
                                            ))}

                                            <div className="col-12">
                                                <button type="submit" className="defaltBtn">
                                                    <span>Add Questions</span>
                                                </button>
                                            </div>
                                        </div>
                                    </form>

                                    <div className='mt-2'>
                                        {/* {message && (
                                        <div className="alert alert-success border-0 text-sm">{message}</div>
                                    )} */}
                                        {message && (
                                            <div className={`alert text-sm border-0 ${message.startsWith('Error') ? 'alert-danger' : 'alert-success'}`}>
                                                {message}
                                            </div>
                                        )}

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default AddQuestions;