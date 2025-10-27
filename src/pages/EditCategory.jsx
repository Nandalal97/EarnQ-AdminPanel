import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../utils/axios';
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

const EditCategory = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [categoryNames, setCategoryNames] = useState({});
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (lang, value) => {
        setCategoryNames(prev => ({
            ...prev,
            [lang]: value,
        }));
    };

    const fetchCategory = async () => {
        try {
            const token = getAuthToken();
            const res = await API.get(`/categories/single/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setCategoryNames(res.data?.categoryName || {});
        } catch (err) {
            console.error(err);
            setError('Failed to load category');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        for (const lang of languages) {
            if (!categoryNames[lang.code] || !categoryNames[lang.code].trim()) {
                setError(`Category name in ${lang.label} is required.`);
                return;
            }
        }

        try {
            const token = getAuthToken();
            const res = await API.put(
                `/categories/edit/${id}`,
                { categoryName: categoryNames },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );


            if (res.data.status) {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Category updated successfully',
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true,
                    customClass: { popup: 'custom-toast' }
                });
                navigate(-1); // go back
            } else {
                setError(res.data.message || 'Failed to update category.');
            }
        } catch (err) {
            console.error('API Error:', err);
            setError(err?.response?.data?.message || 'Something went wrong. Please try again.');
        }
    };

    useEffect(() => {
        fetchCategory();
    }, []);

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <Link to="/category" className="backBtn">
                    <i className="fas fa-long-arrow-alt-left"></i>
                </Link>
                <section>
                    <div className="row g-2">
                        <div className="col-12 col-md-8">
                            <div className="future-card p-3">
                                <h4 className="mb-3 text-xlg">Edit Category</h4>
                                <form onSubmit={handleSubmit}>
                                    <div className="row g-1">
                                        {languages.map(({ code, label }) => (
                                            <div className="col-12 form-group" key={code}>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder=""
                                                    value={categoryNames[code] || ''}
                                                    onChange={(e) =>
                                                        handleChange(code, e.target.value)
                                                    }
                                                />
                                                <label className="form-label text-sm">
                                                    {`Category Name in ${label}`}
                                                </label>
                                            </div>
                                        ))}
                                        {error && <small className="text-danger">{error}</small>}
                                        {success && <small className="text-success">{success}</small>}
                                        <div className="col-12">
                                            <button type="submit" className="defaltBtn">
                                                <span>Update Category</span>
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default EditCategory;
