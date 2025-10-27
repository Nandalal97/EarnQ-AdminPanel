import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAuthToken } from '../utils/getAuthToken';
import { decodeToken } from '../utils/decodeToken';
import API from '../utils/axios';
import Swal from 'sweetalert2';
import moment from 'moment';

const QuestionsSet = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [editingSetId, setEditingSetId] = useState(null);
  const[totalSets, setTotalSets]=useState(0);
  const [formData, setFormData] = useState({
    title: '',
    language: '',
    subject: '',
  });
  const [errors, setErrors] = useState({});
  const [questionSets, setQuestionSets] = useState([]);
  const [search, setSearch] = useState({
    title: '',
    language: '',
    subject: '',
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limitPerPage = 10;

  const languageMap = {
    en: 'English',
    hi: 'Hindi',
    bn: 'Bengali',
    ta: 'Tamil',
    te: 'Telugu',
    gu: 'Gujarati',
    mr: 'Marathi',
    kn: 'Kannada',
    or: 'Odia',
    pa: 'Punjabi',
  };

  const fetchData = async () => {
    try {
      const token = getAuthToken();
      const res = await API.get('/contest/questionSet/all', {
        params: {
          page,
          limit: limitPerPage,
          title: search.title,
          language: search.language,
          subject: search.subject,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data.success) {
        setQuestionSets(res.data.data || []);
        setTotalPages(res.data.totalPages || 1);
        setTotalSets(res.data.totalSets || 0)
      }
    } catch (err) {
      console.error('Error fetching question sets:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, search]);

  const handleSearchChange = (e) => {
    setSearch({ ...search, [e.target.name]: e.target.value });
    setPage(1);
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.language.trim()) newErrors.language = 'Language is required';
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const token = getAuthToken();
      const user = decodeToken(token);

      const dataToSend = {
        ...formData,
        createdBy: user.adminId,
      };

      let res;
      if (editingSetId) {
        res = await API.put(`/contest/questionSet/update/${editingSetId}`, dataToSend, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
      } else {
        res = await API.post('/contest/questionSet/create', dataToSend, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
      }

      if (res.data.success) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: editingSetId ? 'Set updated successfully!' : 'Set created successfully!',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        });
        setShowModal(false);
        setFormData({ title: '', language: '', subject: '' });
        setEditingSetId(null);
        setErrors({});
        fetchData();
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: 'Error saving Question Set',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    }
  };

  const handleView = (questionSetId) => {
    localStorage.setItem('questionSetId', questionSetId);
    navigate('/contest/questions-set/questions');
  };

  const handleEdit = async (id) => {
    try {
      const token = getAuthToken();
      const res = await API.get(`/contest/questionSet/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success && res.data.data) {
        const { title, language, subject } = res.data.data;
        setFormData({ title, language, subject });
        setEditingSetId(id);
        setErrors({});
        setShowModal(true);
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Failed to load question set for editing', 'error');
    }
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will delete the question set and all related questions!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
      customClass: {
        popup: 'small-alert',
        confirmButton: 'custom-confirm-btn',
        cancelButton: 'custom-cancel-btn',
      },
      buttonsStyling: false,
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = getAuthToken();
          const res = await API.delete(`/contest/questionSet/delete/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (res.data.success) {
            Swal.fire({
              toast: true,
              position: 'top-end',
              icon: 'success',
              text: 'Question set and its questions were deleted successfully.',
              showConfirmButton: false,
              timer: 3000,
              timerProgressBar: true,
            });
            fetchData(); // refresh table
          } else {
            Swal.fire('Error', res.data.message || 'Failed to delete.', 'error');
          }
        } catch (error) {
          console.error('Delete failed:', error);
          Swal.fire('Error', 'Server error. Failed to delete.', 'error');
        }
      }
    });
  };


  return (
    <>
      <div className="wrap-content" id="content">
        <div className="container-fluid">
          <Link to="/contest" className="backBtn">
            <i className="fas fa-long-arrow-alt-left"></i>
          </Link>

          <section>
            <div className="row g-2">
              <div className="col-12">
                <div className="future-card p-3">
                  <div className="d-flex justify-content-between pb-2">
                    <div>
                      <h5 className="text-lg">Questions Set <span className='text-sm'> ({totalSets}) </span></h5>
                      <p className="text-sm">View and manage all Questions set.</p>
                    </div>
                    <div>
                      <span
                        className="bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                        onClick={() => {
                          setEditingSetId(null);
                          setFormData({ title: '', language: '', subject: '' });
                          setErrors({});
                          setShowModal(true);
                        }}
                      >
                        <i className="fas fa-plus-circle"></i> Add
                      </span>
                    </div>
                  </div>

                  {/* 🔍 Search Fields */}
                  <div className="row g-2 mb-3">
                    <div className="col-md-4">
                      <input type="text" name="title" className="form-control" placeholder="Search by title" value={search.title} onChange={handleSearchChange} />
                    </div>
                    <div className="col-md-4">
                      <input type="text" name="subject" className="form-control" placeholder="Search by subject" value={search.subject} onChange={handleSearchChange} />
                    </div>
                    <div className="col-md-4">
                      <select name="language" className="form-select" value={search.language} onChange={handleSearchChange}>
                        <option value="">All Languages</option>
                        {Object.entries(languageMap).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Table */}
                  <div className="table-responsive">
                    <table className="table table-bordered table-hover table-sm align-middle">
                      <thead className="text-sm">
                        <tr>
                          <th>Sl.No.</th>
                          <th>Title</th>
                          
                          <th>Language</th>
                          <th>Subject</th>
                          <th>Questions</th>
                          <th>CreateAt</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {questionSets.length > 0 ? (
                          questionSets.map((set, index) => (
                            <tr key={set._id}>
                              <td>{(page - 1) * limitPerPage + index + 1}</td>
                              <td>{set.title}</td>
                              
                              <td>{languageMap[set.language] || set.language}</td>
                              <td>{set.subject}</td>
                              <td>{set.totalQuestions}</td>
                              <td>{moment(set.createdAt).format('D-MMM-YY - hh:mm A')}</td>
                              <td>
                                <span className="bg-success text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleView(set._id)}>
                                  <i className="far fa-eye"></i>
                                </span>
                                <span className="bg-one text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleEdit(set._id)}>
                                  <i className="far fa-edit"></i>
                                </span>
                                <span className={`text-sm p-1 me-1 ${set.totalQuestions === 0 ? 'bg-danger text-white cursor-pointer': 'bg-secondary text-muted cursor-not-allowed'}`}
                                  onClick={() => set.totalQuestions === 0 && handleDelete(set._id)} ><i className="fas fa-trash-alt"></i>
                                </span>


                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="7" className="text-center">No data found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <span
                        className={`btn-one bg-one text-sm color-white cursor-pointer ${page === 1 ? 'disabled bg-secondary' : ''}`}
                        onClick={() => page > 1 && setPage(prev => prev - 1)}
                      >
                        ← Prev
                      </span>
                      <span className="text-sm">Page {page} of {totalPages}</span>
                      <span
                        className={`btn-one bg-one text-sm color-white cursor-pointer ${page === totalPages ? 'disabled bg-secondary' : ''}`}
                        onClick={() => page < totalPages && setPage(prev => prev + 1)}
                      >
                        Next →
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
          <div className="bg-white rounded shadow p-4" style={{ width: '100%', maxWidth: '500px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="m-0 color-primary"><i className="bi bi-plus-circle"></i> {editingSetId ? 'Edit Question Set' : 'New Question Set'}</h6>
              <span className="btn-close text-xsm cursor-pointer" onClick={() => setShowModal(false)}></span>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="row g-2">
                <div className="col-12 form-group">
                  <input type="text" name="title" className={`form-control ${errors.title ? 'is-invalid' : ''}`} value={formData.title} onChange={handleChange} />
                  <label className="form-label">Contest Title</label>
                  {errors.title && <div className="invalid-feedback d-block">{errors.title}</div>}
                </div>
                <div className="col-12 form-group">
                  <select name="language" className={`form-select text-sm ${errors.language ? 'is-invalid' : ''}`} value={formData.language} onChange={handleChange}>
                    <option value="">Select Language</option>
                    {Object.entries(languageMap).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                  <label className="form-label">Language</label>
                  {errors.language && <div className="invalid-feedback d-block">{errors.language}</div>}
                </div>
                <div className="col-12 form-group">
                  <input type="text" name="subject" className={`form-control ${errors.subject ? 'is-invalid' : ''}`} value={formData.subject} onChange={handleChange} />
                  <label className="form-label">Subject</label>
                  {errors.subject && <div className="invalid-feedback d-block">{errors.subject}</div>}
                </div>
                <div className="col-12">
                  <button type="submit" className="bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg border-0">
                    {editingSetId ? 'Update Set' : 'Add New Set'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default QuestionsSet;
