import React, { useEffect, useState } from 'react';
import API from '../utils/axios';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';


function AdminUser() {
const navigate = useNavigate();
    const [adminUser, setAdminUser] = useState([]);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        gender: '',
        aadhar: '',
        panCard: '',
        bankAccount: '',
        bankName: '',
        ifscCode: '',
        profileImage: '',
        aadharUrl: '',
        panCardUrl: '',
        address: '',
        password: '',
        confirmPassword: '',
        role: ''
    });

    const [errors, setErrors] = useState({});
    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'phone') {
            // Only digits and max 10 characters
            if (!/^\d*$/.test(value)) return;
            if (value.length > 10) return;
        }
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: '' })); // clear error on input
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Full Name is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Invalid email';
        if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
        else if (formData.phone.length !== 10) newErrors.phone = 'Phone must be 10 digits';
        if (!formData.gender) newErrors.gender = 'Gender is required';
        if (!formData.role) newErrors.role = 'Select User Role';
        if (!formData.password) newErrors.password = 'Password is required';
        if (!formData.confirmPassword) newErrors.confirmPassword = 'Confirm Password is required';
        if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        const token = localStorage.getItem('token');

        try {
            const res = await API.post('/admin/register', formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
   fetchAdmins();
            Swal.fire({
                icon: 'success',
                title: 'Admin registered successfully',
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
            setFormData({
                name: '', email: '', phone: '', gender: '', aadhar: '', panCard: '', bankAccount: '',
                bankName: '', ifscCode: '', profileImage: '', aadharUrl: '', panCardUrl: '',
                address: '', password: '', confirmPassword: '', role: ''
            });
            setErrors({});
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error?.response?.data?.msg || 'Registration failed',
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

  const fetchAdmins = async () => {
    try {
        const res = await API.get('/admin/all');
        setAdminUser(res.data.admins);
    } catch (error) {
        console.log(error);
    }
};

useEffect(() => {
    fetchAdmins();
}, []);


    const handleEdit = (adminId) => {
         navigate(`/admin/edit-admin/${adminId}`);
    };

    const handleView = (adminId) => {
          navigate(`/admin/details/${adminId}`);
};


    const handleDelete = (adminId) => {
        Swal.fire({
            title: 'Are you sure?',
            text: 'Do you want to delete this admin?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!',
            customClass: {
                popup: 'small-alert',
                confirmButton: 'custom-confirm-btn',
                cancelButton: 'custom-cancel-btn'

            },
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const token = localStorage.getItem('token');
                    await API.delete(`/admin/delete/${adminId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });

                  
                     fetchAdmins();

                    Swal.fire({
                        icon: 'success',
                        title: 'Admin has been deleted.!',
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
                } catch (error) {
                    Swal.fire({
                        icon: 'error',
                        
                        title: error?.response?.data?.msg || 'Failed to delete admin',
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
            }
        });
    };


    return (
        <>
            <div className="wrap-content" id="content">
                <div className="container-fluid">
                    <section>
                        <div className="row g-2">
                            <div className="col-12 col-md-6">
                                <div className="future-card p-3">
                                    <h5 className=" mb-4">Admin Registration</h5>
                                    <form onSubmit={handleSubmit}>
                                        <div className="row g-2">
                                            <div className="col-12 col-md-6 form-group">
                                                <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} />
                                                <label className="form-label">Full Name</label>
                                                {errors.name && <div className="text-danger text-sm">{errors.name}</div>}
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} />
                                                <label className="form-label">Email</label>
                                                {errors.email && <div className="text-danger text-sm">{errors.email}</div>}
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="tel" className="form-control" name="phone" value={formData.phone} onChange={handleChange} />
                                                <label className="form-label">Phone</label>
                                                {errors.phone && <div className="text-danger text-sm">{errors.phone}</div>}
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <select className="form-select" name="gender" value={formData.gender} onChange={handleChange}>
                                                    <option disabled value="">Choose...</option>
                                                    <option>Male</option>
                                                    <option>Female</option>
                                                    <option>Other</option>
                                                </select>
                                                <label className="form-label">Gender</label>
                                                {errors.gender && <div className="text-danger text-sm">{errors.gender}</div>}
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="text" className="form-control" name="aadhar" value={formData.aadhar} onChange={handleChange} />
                                                <label className="form-label">Aadhar No</label>
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="text" className="form-control" name="panCard" value={formData.panCard} onChange={handleChange} />
                                                <label className="form-label">Pan No</label>
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="text" className="form-control" name="bankAccount" value={formData.bankAccount} onChange={handleChange} />
                                                <label className="form-label">Bank A/C No.</label>
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="text" className="form-control" name="bankName" value={formData.bankName} onChange={handleChange} />
                                                <label className="form-label">Bank Name</label>
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="text" className="form-control" name="ifscCode" value={formData.ifscCode} onChange={handleChange} />
                                                <label className="form-label">IFSC Code</label>
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="text" className="form-control" name="profileImage" value={formData.profileImage} onChange={handleChange} />
                                                <label className="form-label">Profile Image Url</label>
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="text" className="form-control" name="aadharUrl" value={formData.aadharUrl} onChange={handleChange} />
                                                <label className="form-label">Aadhar Url</label>
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="text" className="form-control" name="panCardUrl" value={formData.panCardUrl} onChange={handleChange} />
                                                <label className="form-label">Pan Card Url</label>
                                            </div>

                                            <div className="col-12 form-group">
                                                <textarea className="form-control" name="address" value={formData.address} onChange={handleChange}></textarea>
                                                <label>Address</label>
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="password" className="form-control" name="password" value={formData.password} onChange={handleChange} />
                                                <label className="form-label">Password</label>
                                                {errors.password && <div className="text-danger text-sm">{errors.password}</div>}
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <input type="password" className="form-control" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} />
                                                <label className="form-label">Confirm Password</label>
                                                {errors.confirmPassword && <div className="text-danger text-sm">{errors.confirmPassword}</div>}
                                            </div>

                                            <div className="col-12 col-md-6 form-group">
                                                <select className="form-select" name="role" value={formData.role} onChange={handleChange}>
                                                    <option disabled value="">Choose...</option>
                                                    <option>Superadmin</option>
                                                    <option>Admin</option>
                                                    <option>Support</option>
                                                </select>
                                                <label className="form-label">Admin Role</label>
                                                {errors.role && <div className="text-danger text-sm">{errors.role}</div>}
                                            </div>

                                            <div className="col-12 col-md-12">
                                                <button type="submit" className="defaltBtn">
                                                    <span>Register</span>
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                            <div className="col-12 col-md-6">
                                <div className="future-card p-3">
                                    <table className="table table-bordered table-hover table-sm align-middle">
                                        <thead className='text-sm'>
                                            <tr>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Phone</th>
                                                <th>action</th>
                                            </tr>
                                        </thead>
                                        <tbody className='text-sm'>

                                            {adminUser && adminUser.length > 0 ? (
                                                adminUser.map((admins, index) => (
                                                    <tr key={admins._id}>
                                                        <td>{admins.name}</td>
                                                        <td>{admins.email}</td>
                                                        <td>{admins.phone}</td>
                                                        <td>
                                                            <span className="bg-success text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleView(admins._id)}>
                                                                <i className="far fa-eye"></i>
                                                            </span>
                                                            <span className="bg-one text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleEdit(admins._id)}>
                                                                <i className="far fa-edit"></i>
                                                            </span>
                                                            <span className="bg-danger text-sm p-1 color-white cursor-pointer me-1" onClick={() => handleDelete(admins._id)}>
                                                                <i className="fas fa-trash-alt"></i>
                                                            </span>

                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="4" className="text-center">No admin users found</td>
                                                </tr>
                                            )}


                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

export default AdminUser;
