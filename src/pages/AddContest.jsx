import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/axios';
import { getAuthToken } from '../utils/getAuthToken';
import { decodeToken } from '../utils/decodeToken';

const AddContest = () => {
  const navigate = useNavigate();

  // Auth
  const token = getAuthToken();
  let user = null;
  try {
    user = decodeToken(token);
  } catch (err) {
    console.error('Invalid token');
  }

  // State
  const [questionSet, setQuestionSet] = useState([]);
 const [formData, setFormData] = useState({
  questionSetId: '',
  title: '',
  subtitle: '',
  entryFee: '',
  prizeAmount: '',
  duration: '',
  startDate: '',
  startClock: '',
  language: '',
  createdBy: user?.adminId || '',
});


  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch Question Sets
  useEffect(() => {
    const fetchQuestionSets = async () => {
      try {
        const res = await API.get('/contest/questionSet/allSet');
        setQuestionSet(res.data.data || []);
        console.log(res.data);
        
      } catch (error) {
        console.error('Error fetching question sets:', error);
      }
    };
    fetchQuestionSets();
  }, []);

  // Input handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    const numberOnlyFields = ['entryFee', 'prizeAmount', 'duration'];
    if (numberOnlyFields.includes(name) && !/^\d*$/.test(value)) return;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    Object.entries(formData).forEach(([key, value]) => {
      if (String(value).trim() === '') {
        newErrors[key] = 'This field is required.';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setErrorMessage('Please fill all required fields.');
      setSuccessMessage('');
      return;
    }

    try {
      const res = await API.post('/contest/create', formData);
      if (res.data?.status) {
        setSuccessMessage('Contest created successfully!');
        setErrorMessage('');
        setTimeout(() => navigate('/contest'), 2000);
      } else {
        setErrorMessage(res.data?.msg || 'Failed to create contest.');
        setSuccessMessage('');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.msg || 'Server error occurred.');
      setSuccessMessage('');
    }

    console.log(formData);
  };




  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
        setErrorMessage('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);


  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/contest" className="backBtn"><i className="fas fa-long-arrow-alt-left"></i></Link>
        <section>
          <div className="row g-2">
            <div className="col-12 col-md-6">
              <div className="future-card p-3">
                <h4 className="text-lg mb-3">Add Contest</h4>
                <form onSubmit={handleSubmit}>
                  <div className="row g-2">

                    {/* Question Set */}
                    <div className="col-12 col-md-12 mb-2 form-group">
                      <select
                        name="questionSetId"
                        className="form-select bg-white"
                        value={formData.questionSetId}
                        onChange={handleChange}
                      >
                        <option value="">Choose Question Set</option>
                        {questionSet.map((set) => (
                          <option key={set._id} value={set._id}>
                            {set.title}
                          </option>
                        ))}
                      </select>
                      <label className="form-label">Select Question Set</label>
                      {errors.questionSetId && <small className="text-danger">{errors.questionSetId}</small>}
                    </div>

                    {/* Title */}
                    <div className="col-12 col-md-6 form-group">
                      <input type="text" className="form-control" name="title" value={formData.title} onChange={handleChange} />
                      <label className="form-label">Contest Title</label>
                      {errors.title && <small className="text-danger">{errors.title}</small>}
                    </div>

                    {/* Subtitle */}
                    <div className="col-12 col-md-6 form-group">
                      <input type="text" className="form-control" name="subtitle" value={formData.subtitle} onChange={handleChange} />
                      <label className="form-label">Sub Title</label>
                      {errors.subtitle && <small className="text-danger">{errors.subtitle}</small>}
                    </div>

                    {/* Entry Fee */}
                    <div className="col-12 col-md-6 form-group">
                      <input type="text" className="form-control" name="entryFee" value={formData.entryFee} onChange={handleChange} />
                      <label className="form-label">Entry Fee</label>
                      {errors.entryFee && <small className="text-danger">{errors.entryFee}</small>}
                    </div>

                    {/* Prize Amount */}
                    <div className="col-12 col-md-6 form-group">
                      <input type="text" className="form-control" name="prizeAmount" value={formData.prizeAmount} onChange={handleChange} />
                      <label className="form-label">Prize Amount</label>
                      {errors.prizeAmount && <small className="text-danger">{errors.prizeAmount}</small>}
                    </div>

                    {/* Duration */}
                    <div className="col-12 col-md-6 form-group">
                      <input type="text" className="form-control" name="duration" value={formData.duration} onChange={handleChange} />
                      <label className="form-label">Duration (in minutes)</label>
                      {errors.duration && <small className="text-danger">{errors.duration}</small>}
                    </div>

                    {/* Start Date */}
                    <div className="col-12 col-md-6 form-group">
                      <input type="date" className="form-control" name="startDate" value={formData.startDate} onChange={handleChange} />
                      <label className="form-label">Start Date</label>
                      {errors.startDate && <small className="text-danger">{errors.startDate}</small>}
                    </div>

                    {/* Start Clock */}
                    <div className="col-12 col-md-6 form-group">
                      <select className="form-select" name="startClock" value={formData.startClock} onChange={handleChange}>
                        <option value="" disabled hidden>Choose...</option>
                        <>
                          {/* Morning: 7:00 AM to 11:30 AM */}
                          <option value="07:00">7:00 AM</option>
                          <option value="07:30">7:30 AM</option>
                          <option value="08:00">8:00 AM</option>
                          <option value="08:30">8:30 AM</option>
                          <option value="09:00">9:00 AM</option>
                          <option value="09:30">9:30 AM</option>
                          <option value="10:00">10:00 AM</option>
                          <option value="10:30">10:30 AM</option>
                          <option value="11:00">11:00 AM</option>
                          <option value="11:30">11:30 AM</option>

                          {/* Evening: 3:30 PM to 9:30 PM */}
                          <option value="15:30">3:30 PM</option>
                          <option value="16:00">4:00 PM</option>
                          <option value="16:30">4:30 PM</option>
                          <option value="17:00">5:00 PM</option>
                          <option value="17:30">5:30 PM</option>
                          <option value="18:00">6:00 PM</option>
                          <option value="18:30">6:30 PM</option>
                          <option value="19:00">7:00 PM</option>
                          <option value="19:30">7:30 PM</option>
                          <option value="20:00">8:00 PM</option>
                          <option value="20:30">8:30 PM</option>
                          <option value="21:00">9:00 PM</option>
                          <option value="21:30">9:30 PM</option>
                        </>



                      </select>
                      <label className="form-label">Start Time</label>
                      {errors.startClock && <small className="text-danger">{errors.startClock}</small>}
                    </div>
                    {/* Language */}
                    <div className="col-12 col-md-6 form-group">
                      <select className="form-select" name="language" value={formData.language} onChange={handleChange}>
                        <option value="" disabled hidden>Choose...</option>
                        <option value="en">English</option>
                        <option value="hi">Hindi</option>
                        <option value="bn">Bengali</option>
                        <option value="mr">Marathi</option>
                        <option value="pr">Punjabi</option>
                        <option value="gu">Gujarati</option>
                        <option value="or">Oriya</option>
                        <option value="ta">Tamil</option>
                        <option value="te">Telugu</option>
                        <option value="kr">Kannada</option>
                      </select>
                      <label className="form-label">Language</label>
                      {errors.language && <small className="text-danger">{errors.language}</small>}
                    </div>

                    {/* Submit Button */}
                    <div className="col-12">
                      <button type="submit" className="defaltBtn">
                        <span>Create Contest</span>
                      </button>
                    </div>
                  </div>
                </form>

                {errorMessage && <div className="text-danger text-sm mt-2 text-sm">{errorMessage}</div>}
                {successMessage && <div className="text-success text-sm mt-2 text-sm">{successMessage}</div>}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AddContest;
