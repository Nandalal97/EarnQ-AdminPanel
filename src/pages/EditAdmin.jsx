import React, { useEffect, useState } from 'react';
import API from '../utils/axios';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

function EditAdmin() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        gender: '',
        aadharNo: '',
        panCard: '',
        bankAccount: '',
        bankName: '',
        ifscCode: '',
        profileImage: '',
        aadharUrl: '',
        panCardUrl: '',
        address: '',
        role: '',
        isActive:''
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        const fetchAdmin = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await API.get(`/admin/single/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setFormData(res.data.admin);
            } catch (err) {
                Swal.fire('Error', 'Unable to fetch admin details', 'error');
            }
        };
        fetchAdmin();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'phone') {
            if (!/^\d*$/.test(value)) return;
            if (value.length > 10) return;
        }
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: '' }));
    };
    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Full Name is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Invalid email';
        if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
        else if (formData.phone.length !== 10) newErrors.phone = 'Phone must be 10 digits';
        if (!formData.gender) newErrors.gender = 'Gender is required';
        if (!formData.role) newErrors.role = 'Role is required';
        return newErrors;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }
        try {
            const token = localStorage.getItem('token');
            await API.put(`/admin/update/${id}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            Swal.fire({
                icon: 'success',
                title: 'Admin updated successfully',
                toast: true,
                position: 'top-end',
                timer: 3000,
                showConfirmButton: false,
                customClass: {
                    popup: 'custom-toast',
                    title: 'custom-toast-title',
                    icon: 'custom-toast-icon',
                },
            });
            navigate('/admin');
        } catch (err) {
            Swal.fire({
                icon: 'error',

                title: err?.response?.data?.msg || 'Failed to update admin',
                toast: true,
                position: 'top-end',
                timer: 3000,
                showConfirmButton: false,
                customClass: {
                    popup: 'custom-toast-error',
                    title: 'custom-toast-title',
                    icon: 'custom-toast-icon',
                },
            });
        }
    };

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <section>
                    <div className="future-card p-3 max-w-3xl mx-auto">
                        <h5 className="mb-4">Edit Admin</h5>
                        <form onSubmit={handleSubmit}>
                            <div className="row g-2">
                                <div className="col-md-6 form-group">
                                    <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} />
                                    <label className="form-label">Full Name</label>
                                    {errors.name && <div className="text-danger text-sm">{errors.name}</div>}
                                </div>
                                <div className="col-md-6 form-group">
                                    <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} />
                                    <label className="form-label">Email</label>
                                    {errors.email && <div className="text-danger text-sm">{errors.email}</div>}
                                </div>
                                <div className="col-md-6 form-group">
                                    <input type="tel" name="phone" className="form-control" value={formData.phone} onChange={handleChange} />
                                    <label className="form-label">Phone</label>
                                    {errors.phone && <div className="text-danger text-sm">{errors.phone}</div>}
                                </div>
                                <div className="col-md-6 form-group">
                                    <select name="gender" className="form-select" value={formData.gender} onChange={handleChange}>
                                        <option value="">Choose...</option>
                                        <option>Male</option>
                                        <option>Female</option>
                                        <option>Other</option>
                                    </select>
                                    <label className="form-label">Gender</label>
                                    {errors.gender && <div className="text-danger text-sm">{errors.gender}</div>}
                                </div>

                                <div className="col-md-6 form-group">
                                    <input type="text" name="aadharNo" minLength={12} maxLength={12} className="form-control" value={formData.aadharNo} onChange={handleChange} />
                                    <label className="form-label">Aadhar</label>
                                </div>

                                <div className="col-md-6 form-group">
                                    <input type="text" name="panCard" className="form-control" value={formData.panCard} onChange={handleChange} />
                                    <label className="form-label">Pan No</label>
                                </div>

                                <div className="col-md-6 form-group">
                                    <input type="text" name="bankAccount" className="form-control" value={formData.bankAccount} onChange={handleChange} />
                                    <label className="form-label">Bank A/C</label>
                                </div>

                                <div className="col-md-6 form-group">
                                    <input type="text" name="bankName" className="form-control" value={formData.bankName} onChange={handleChange} />
                                    <label className="form-label">Bank Name</label>
                                </div>

                                <div className="col-md-6 form-group">
                                    <input type="text" name="ifscCode" className="form-control" value={formData.ifscCode} onChange={handleChange} />
                                    <label className="form-label">IFSC</label>
                                </div>

                                <div className="col-md-6 form-group">
                                    <input type="text" name="profileImage" className="form-control" value={formData.profileImage} onChange={handleChange} />
                                    <label className="form-label">Profile Image URL</label>
                                </div>

                                <div className="col-md-6 form-group">
                                    <input type="text" name="aadharUrl" className="form-control" value={formData.aadharUrl} onChange={handleChange} />
                                    <label className="form-label">Aadhar URL</label>
                                </div>

                                <div className="col-md-6 form-group">
                                    <input type="text" name="panCardUrl" className="form-control" value={formData.panCardUrl} onChange={handleChange} />
                                    <label className="form-label">Pan Card URL</label>
                                </div>

                                <div className="col-12 form-group">
                                    <textarea name="address" className="form-control" value={formData.address} onChange={handleChange}></textarea>
                                    <label>Address</label>
                                </div>

                                <div className="col-md-6 form-group">
                                    <select name="role" className="form-select" value={formData.role} onChange={handleChange}>
                                        <option value="">Choose...</option>
                                        <option>Superadmin</option>
                                        <option>Admin</option>
                                        <option>Support</option>
                                    </select>
                                    <label className="form-label">Role</label>
                                    {errors.role && <div className="text-danger text-sm">{errors.role}</div>}
                                </div>
                                <div className="col-md-6 form-group">
                                    <select name="isActive" className="form-select" value={formData.isActive} onChange={handleChange}>
                                        <option value="">Choose...</option>
                                        <option>active</option>
                                        <option>inActive</option>
                                      
                                    </select>
                                    <label className="form-label">Status</label>
                                    
                                </div>

                                <div className="col-md-12">
                                    <button type="submit" className="defaltBtn">
                                        <span>Update</span>
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default EditAdmin;
