import React, { useEffect, useState } from 'react';
import { Link, useNavigate  } from 'react-router-dom';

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

const Category = () => {
    const [categoryNames, setCategoryNames] = useState({});
    const [allCategory, setAllCategory] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
const navigate = useNavigate();
    const handleChange = (lang, value) => {
        setCategoryNames(prev => ({
            ...prev,
            [lang]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Check if all languages are filled
        for (const lang of languages) {
            if (!categoryNames[lang.code] || !categoryNames[lang.code].trim()) {
                setError(`Category name in ${lang.label} is required.`);
                return;
            }
        }

        try {
            const token = getAuthToken()

            const res = await API.post(
                '/add-category',
                { categoryName: categoryNames },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (res.data.status) {
                setSuccess('Category added successfully!');
                setCategoryNames({});
                setAllCategory(prev => [...prev, { categoryName: categoryNames }]);
            } else {
                setError(res.data.message || 'Failed to add category.');
            }
        } catch (err) {
            console.error('API Error:', err);
            setError(err?.response?.data?.message || 'Something went wrong. Please try again.');
        }

        fetchCategory();
    };

    const fetchCategory = async () => {
        try {
            const res = await API.get('/categories');
            setAllCategory(res.data);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchCategory();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            setError('');
            setSuccess('');
        }, 3000);
        return () => clearTimeout(timer);
    }, [error, success]);

    const handleEdit = (id) => {
       navigate(`/category/edit-category/${id}`);
    }

const handleDelete = async (catId) => {
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'You will not be able to recover this category!',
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
            const res = await API.delete(`/categories/delete/${catId}`);
            fetchCategory();

            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Category deleted successfully',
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
                        <div className="col-12 col-md-6">
                            <div className="future-card p-3">
                                <h4 className="mb-3 text-xlg">Add Category</h4>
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
                                                <span>Add Category</span>
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                        <div className="col-12 col-md-6">
                            <div className="future-card px-3 py-2">
                                <h4 className="mb-3 pt-2 text-xlg">Category List</h4>
                                <table className="table table-bordered table-striped table-sm text-sm">
                                    <thead className='text-sm'>
                                        <tr>
                                            <th>Category Name</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className='test-sm'>
                                        {allCategory.map((categories, index) => (
                                            <tr key={index}>
                                                <td>{categories.name}</td>
                                                <td>
                                                    <span className="bg-one text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleEdit(categories._id)}>
                                                        <i className="far fa-edit"></i>
                                                    </span>
                                                    <span className="bg-danger text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleDelete(categories._id)}>
                                                        <i className="fas fa-trash-alt"></i>
                                                    </span>



                                                </td>
                                            </tr>
                                        ))}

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

export default Category;
