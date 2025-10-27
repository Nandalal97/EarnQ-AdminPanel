import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../utils/axios';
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

const EditSubject = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [subjectNames, setSubjectNames] = useState({});
  const [categoryId, setCategoryId] = useState('');
  const [allCategory, setAllCategory] = useState([]);
  const [error, setError] = useState('');

  const handleChange = (lang, value) => {
    setSubjectNames(prev => ({
      ...prev,
      [lang]: value
    }));
  };

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await API.get('/categories');
        setAllCategory(res.data);
      } catch (err) {
        setError('Failed to load categories');
      }
    };
    fetchCategories();
  }, []);

  // Fetch subject data
 useEffect(() => {
  const fetchSubject = async () => {
    try {
      const res = await API.get(`/subjects/single-subject/${id}`);
    //   console.log(res.data);
      
      const data = res.data;
      
      if (data) {
        setSubjectNames(data.subjectName || {});
        setCategoryId(data.categoryId || '');
      } else {
        setError('No data returned');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch subject');
    }
  };
  fetchSubject();
}, [id]);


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

    try {
      const res = await API.put(`/subjects/single-subject/edit/${id}`, {
        subjectName: subjectNames,
        categoryId
      });

      if (res.data.status === 1) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Subject updated successfully',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
          customClass: { popup: 'custom-toast' }
        });
        navigate('/subject'); // redirect back to list
      } else {
        setError(res.data.msg || 'Failed to update');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.msg || 'Update failed');
    }
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/subject" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="col-md-6">
            <div className="future-card p-3">
              <h4 className="mb-3 text-xlg">Edit Subject</h4>
              <form onSubmit={handleSubmit}>
                <div className="row g-2">
                  <div className="col-12 col-md-12 form-group">
                    <select
                      className="form-select"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                    >
                      <option value="" disabled>Select category</option>
                      {allCategory.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <label className="form-label">Category</label>
                  </div>

                  {languages.map(({ code, label }) => (
                    <div className="col-12 form-group" key={code}>
                      <input
                        type="text"
                        className="form-control"
                        value={subjectNames[code] || ''}
                        onChange={(e) => handleChange(code, e.target.value)}
                      />
                      <label className="form-label text-sm">{`Subject in ${label}`}</label>
                    </div>
                  ))}

                  {error && (
                    <small className="text-danger text-sm">{error}</small>
                  )}

                  <div className="col-12">
                    <button type="submit" className="defaltBtn">
                      <span>Update Subject</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default EditSubject;
