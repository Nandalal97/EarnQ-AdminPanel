import React, { useEffect, useState } from 'react';
import { Link,useNavigate  } from 'react-router-dom';
import API from '../utils/axios';
import { decodeToken } from '../utils/decodeToken';
import { getAuthToken } from '../utils/getAuthToken';
import Swal from 'sweetalert2';
const languages = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'bn', label: 'Bengali' },
  { code: 'gu', label: 'Gujarati' },
  { code: 'mr', label: 'Marathi' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'kn', label: 'Kannada' },
  { code: 'pa', label: 'Punjabi' },
  { code: 'or', label: 'Odia' },
];

const Subjects = () => {
  const navigate = useNavigate();
  const [subjectNames, setSubjectNames] = useState({});
  const [categoryId, setCategoryId] = useState('');
  const [allCategory, setAllCategory] = useState([]);
  const [allSubject, setAllSubject] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (lang, value) => {
    setSubjectNames(prev => ({
      ...prev,
      [lang]: value,
    }));
  };

  // Fetch all categories
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await API.get('/categories');
        setAllCategory(res.data || []);
      } catch (error) {
        console.error(error);
        setError('Failed to load categories.');
      }
    };
    fetchCategory();
  }, []);

  // Fetch all subjects
  const fetchSubjects = async () => {
    try {
      const res = await API.get('/subjects/all');
      setAllSubject(res.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // Auto-hide messages
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);



  // Handle add subject
  const handleSubmit = async (e) => {
    e.preventDefault();



    for (const lang of languages) {
      if (!subjectNames[lang.code] || !subjectNames[lang.code].trim()) {
        setError(`Subject name in ${lang.label} is required.`);
        return;
      }
    }

    if (!categoryId) {
      setError('Please select a category.');
      return;
    }

    const token = getAuthToken();
    const adminData = decodeToken(token);
    const createdBy = adminData.adminId;
    if (!createdBy) {
      setError("User not authenticated.");
      return;
    }

    try {
      const res = await API.post('/subjects/add-subject', {
        subjectName: subjectNames,
        categoryId,
        createdBy,
      },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

      if (res.data.status) {
        setSuccess('Subject added successfully!');
        setSubjectNames({});
        setCategoryId('');
        fetchSubjects();
      } else {
        setError(res.data.msg || 'Failed to add subject.');
      }
    } catch (err) {
      console.error('API Error:', err);
      setError(err.response?.data?.msg || 'Something went wrong.');
    }
  };

  const handleEdit=(subId)=>{
    navigate(`/subject/edit-subject/${subId}`);
  }

  const handleDelete = async (subId) => {
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'You will not be able to recover this Subject!',
        icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      customClass: {
        popup: 'small-alert',
        confirmButton: 'custom-confirm-btn',
        cancelButton: 'custom-cancel-btn'
      },
      buttonsStyling: false,
      reverseButtons: true,
    });

    if (result.isConfirmed) {
        try {
            const res = await API.delete(`/subjects/single-subject/delete/${subId}`);
             fetchSubjects();
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Subject deleted successfully',
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true,
                customClass: { popup: 'custom-toast' }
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
        <Link to="/questions/add-question" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="row g-2">
            {/* Add Subject Form */}
            <div className="col-12 col-md-5">
              <div className="future-card p-3">
                <h4 className="mb-3 text-xlg">Add Subject</h4>
                <form onSubmit={handleSubmit}>
                  <div className="row g-2">
                    <div className="col-12 col-md-12 form-group">
                      <select
                        className="form-select"
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                      >
                        <option value="" disabled>Choose...</option>
                        {allCategory.map((cat, index) => (
                          <option key={index} value={cat._id}>{cat.name}</option>
                        ))}
                      </select>
                      <label className="form-label">Category</label>
                    </div>

                    <div className="col-12 col-md-12">
                      <div className="row g-1">
                        {languages.map(({ code, label }) => (
                          <div className="col-12 form-group" key={code}>
                            <input
                              type="text"
                              className="form-control"
                              placeholder=""
                              value={subjectNames[code] || ''}
                              onChange={(e) =>
                                handleChange(code, e.target.value)
                              }
                            />
                            <label className="form-label text-sm">{`Subject in ${label}`}</label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {error && (
                      <small className="text-danger text-sm">{error}</small>
                    )}
                    {success && (
                      <small className="text-success text-sm">{success}</small>
                    )}

                    <div className="col-12">
                      <button type="submit" className="defaltBtn">
                        <span>Add Subject</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {/* List of Subjects */}
            <div className="col-12 col-md-7">
              <div className="future-card px-3 py-2 pt-3">
                <h5 className="mb-2 text-lg">Subjects</h5>
                <table className="table table-sm table-bordered">
                  <thead>
                    <tr>
                      <th>SL No.</th>
                      <th>Category</th>
                      <th>Subject (English)</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allSubject.length === 0 ? (
                      <tr><td colSpan="2" className="text-center">No subjects found</td></tr>
                    ) : (
                      allSubject.map((subject, index) => (
                        <tr key={index}>
                          <td>{index + 1}</td>
                          <td>{subject.categoryName}</td>
                          <td>{subject.subjectName || '-'}</td>
                          <td>
                            <span className="bg-one text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleEdit(subject._id)}>
                              <i className="far fa-edit"></i>
                            </span>
                            <span className="bg-danger text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleDelete(subject._id)}>
                              <i className="fas fa-trash-alt"></i>
                            </span>

                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Subjects;
