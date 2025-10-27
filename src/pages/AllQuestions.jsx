import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import API from '../utils/axios';
import { getAuthToken } from '../utils/getAuthToken';
import Swal from 'sweetalert2';
import RenderRichText from '../components/RenderRichText';
import { decodeToken } from '../utils/decodeToken';

function AllQuestions() {
  const navigate = useNavigate();
  const location = useLocation();
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedLang, setSelectedLang] = useState('en'); // new language filter
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(10);

  const authToken = getAuthToken();
  const userData = decodeToken(authToken);
  const UserId = userData.adminId;

useEffect(() => {
  if (location.state?.reload) {
    fetchQuestions();
    navigate(location.pathname, { replace: true }); // remove state after reload
  }
}, [location]);

  // Fetch categories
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

  // Fetch subjects when category changes
  useEffect(() => {
    const fetchSubjects = async () => {
      if (!selectedCategory) {
        setSubjects([]);
        return;
      }
      try {
        const res = await API.get('/subjects');
        const selected = res.data.find(item => item.category_id === selectedCategory);
        const subjectList = selected?.subjects || [];
        setSubjects(subjectList);
        console.log('subjectList', subjectList);
        
      } catch (err) {
        console.error('Failed to load subjects:', err);
        setSubjects([]);
      }
    };
    fetchSubjects();
  }, [selectedCategory]);

  // Fetch questions when filters change
  useEffect(() => {
    fetchQuestions();
  }, [selectedCategory, selectedSubject, page, limit, selectedLang]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const params = { page, limit, lang: selectedLang };
      if (selectedCategory) params.category = selectedCategory;
      if (selectedSubject) params.subject = selectedSubject;

      const res = await API.get(`/questions/admin/filter?userId=${UserId}`, {
        params,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = res.data;
      console.log(res.data);
      
      setQuestions(data.allQuestions || []);
      setTotalQuestions(data.totalQuestions || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      if (err.response?.data?.message === 'Invalid token') {
        Swal.fire({
          icon: 'warning',
          title: 'Session Expired',
          text: 'Please login again.',
          confirmButtonText: 'OK',
          customClass: { popup: 'small-alert', confirmButton: 'custom-confirm-btn' },
        }).then(() => navigate('/login'));
      }

      console.error(err);
      setError(err.response?.data?.message || 'Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (dir) => {
    if (dir === 'prev' && page > 1) setPage(page - 1);
    else if (dir === 'next' && page < totalPages) setPage(page + 1);
  };

  const handleDelete = async (qId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this Question!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      customClass: { popup: 'small-alert', confirmButton: 'custom-confirm-btn', cancelButton: 'custom-cancel-btn' },
      buttonsStyling: false,
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      try {
        await API.delete(`/questions/delete/${qId}`);
        fetchQuestions();
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Question deleted successfully',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
          customClass: { popup: 'custom-toast' },
        });
      } catch (error) {
        console.error(error);
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: error?.response?.data?.message || 'Delete failed',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
        });
      }
    }
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="row g-2">
            <div className="col-12">
              <div className="future-card p-3">
                <div className="d-flex justify-content-between align-items-center pb-3">
                  <div>
                    <h6>All Questions <small>({totalQuestions})</small></h6>
                  </div>
                  <div>
                    <span
                      className="bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                      onClick={() => navigate('/questions/add-question')}
                    >
                      Add Question
                    </span>
                  </div>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <div className="row g-2 mb-3">
                  <div className="col-12 col-md-4">
                    <select
                      className="form-select"
                      value={selectedCategory}
                      onChange={(e) => { setSelectedCategory(e.target.value); setSelectedSubject(''); setPage(1); }}
                    >
                      <option value="">All Categories</option>
                      {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                    </select>
                  </div>

                  <div className="col-6 col-md-3">
                    <select
                      className="form-select"
                      value={selectedSubject}
                      onChange={(e) => { setSelectedSubject(e.target.value); setPage(1); }}
                      disabled={!selectedCategory}
                    >
                      <option value="">All Subjects</option>
                      {subjects.map((sub) => <option key={sub._id} value={sub.id}>{sub.name}</option>)}
                    </select>
                  </div>

                  <div className="col-6 col-md-2">
                    <select
                      className="form-select"
                      value={selectedLang}
                      onChange={(e) => { setSelectedLang(e.target.value); setPage(1); }}
                    >
                      <option value="en">English</option>
                      <option value="hi">Hindi</option>
                      <option value="bn">Bengali</option>
                      {/* Add other languages here */}
                    </select>
                  </div>

                  <div className="col-6 col-md-3">
                    <select
                      className="form-select"
                      value={limit}
                      onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
                    >
                      <option value={10}>Show 10</option>
                      <option value={20}>Show 20</option>
                      <option value={50}>Show 50</option>
                      <option value={100}>Show 100</option>
                    </select>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-sm text-sm table-bordered table-striped">
                    <thead className="text-sm">
                      <tr>
                        <th>#</th>
                        <th>Category</th>
                        <th>Subject</th>
                        <th>Question</th>
                        <th>Correct Option</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {loading ? (
                        <tr>
                          <td colSpan="6" className="text-center text-muted">Loading questions...</td>
                        </tr>
                      ) : questions.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="text-center text-muted">No questions found.</td>
                        </tr>
                      ) : (
                        questions.map((q, i) => (
                          <tr key={q._id}>
                            <td>{(page - 1) * limit + i + 1}</td>
                            <td>{q.category?.categoryName?.[selectedLang] || '-'}</td>
                            <td>{q.subject?.subjectName?.[selectedLang] || '-'}</td>
                            <td>
                              <RenderRichText text={q.translations?.[selectedLang]?.question || ''} />
                            </td>
                            <td>{q.correct_option}</td>
                            <td>
                              <Link to={`/edit-question/${q._id}`} className="text-primary text-lg btn-one py-0 text-center">
                                <i className="fas fa-edit"></i>
                              </Link>
                              <span className="bg-danger text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleDelete(q._id)}>
                                <i className="fas fa-trash-alt"></i>
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="d-flex justify-content-between mt-3">
                  <span
                    className={`btn-one bg-one text-sm color-white cursor-pointer ${page === 1 ? 'bg-secondary' : ''}`}
                    onClick={() => page > 1 && handlePageChange('prev')}
                  >
                    ← Prev
                  </span>
                  <span
                    className={`btn-one bg-one text-sm color-white cursor-pointer ${page === totalPages ? 'bg-secondary' : ''}`}
                    onClick={() => page < totalPages && handlePageChange('next')}
                  >
                    Next →
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AllQuestions;
