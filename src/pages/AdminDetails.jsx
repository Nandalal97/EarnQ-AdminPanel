import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../utils/axios';

const AdminDetails = () => {
    const { id } = useParams();
    const [admin, setAdmin] = useState(null);

    useEffect(() => {
        const fetchAdminDetails = async () => {
            try {
                const res = await API.get(`/admin/single/${id}`);
                if (res.data?.admin) {
                    setAdmin(res.data.admin);
                } else {
                    setAdmin(null);
                }
            } catch (err) {
                console.error('Error:', err);
                setAdmin(null);
            }
        };

        fetchAdminDetails();
    }, [id]);

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <Link to="/admin" className='backBtn'><i className="fas fa-long-arrow-alt-left"></i></Link>
                <section>
                       <div className="future-card p-3">
                            <h5 className="mb-2">Admin Details</h5>

                       {!admin ? (
                    <div className="alert alert-warning">No data found for this admin.</div>
                ) : (
                    <div>
                    <div className="table-responsive">
                    <table className='table table-bordered table-sm'>
                            <tbody className='text-sm'>
                                <tr>
                                    <td rowSpan={5} style={{ width: 150 }}>
                                        <img src="https://cdn-icons-png.flaticon.com/512/8893/8893666.png" alt="" style={{ width: 100, height: 120 }} />
                                    </td>
                                    <td><strong>UserId:</strong></td>
                                    <td>{admin._id}</td>
                                    <td><strong>Gender:</strong> </td>
                                    <td>{admin.gender || 'NA'}</td>
                                </tr>
                                <tr>
                                    <td><strong>Name:</strong> </td>
                                    <td>{admin.name}</td>
                                    <td><strong>Role:</strong> </td>
                                    <td>{admin.role}</td>
                                </tr>
                                <tr>
                                    <td><strong>Email:</strong> </td>
                                    <td>{admin.email}</td>
                                    <td><strong>Aadhar Number:</strong> </td>
                                    <td>{admin.aadharNo || 'NA'}</td>
                                </tr>
                                <tr>
                                    <td><strong>Phone:</strong> </td>
                                    <td>{admin.phone}</td>
                                    <td><strong>PAN Card:</strong> </td>
                                    <td>{admin.panCard || 'NA'}</td>
                                </tr>
                                <tr>
                                    <td><strong>Address:</strong> </td>
                                    <td>{admin.address || 'NA'}</td>
                                    <td><strong>Status:</strong> </td>
                                    <td>{admin.isActive ? 'Active' : 'Inactive'}</td>
                                </tr>
                            </tbody>
                        </table>

                    </div>
                        

                        <h6 className="pb-2 color-primary">User Bank Details</h6>
                        <div className="table-responsive">
                        <table className='table table-bordered table-sm'>
                            <tbody className='text-sm'>
                                <tr>
                                    <td><strong>Bank Name:</strong> </td>
                                    <td>{admin.BankName || 'NA'}</td>
                                    <td><strong>Account Number:</strong> </td>
                                    <td>{admin.bankAccount || 'NA'}</td>
                                    <td><strong>IFSC Code:</strong> </td>
                                    <td>{admin.ifscCode || 'NA'}</td>
                                </tr>
                            </tbody>
                        </table>

                        </div>
                        

                        <h6 className="pb-2 color-primary">User Documents</h6>
                        <div className="table-responsive">
                         <table className='table table-bordered table-sm'>
                            <tbody className='text-sm'>
                                <tr>
                                    <td><strong>Aadhar card:</strong> </td>
                                    <td>{admin.aadharUrl ? <img src={admin.aadharUrl} alt="Aadhar" width="80" /> : 'N/A'}</td>
                                    <td><strong>Pan Card:</strong> </td>
                                    <td>{admin.panCardUrl ? <img src={admin.panCardUrl} alt="PAN" width="80" /> : 'N/A'}</td>
                                </tr>
                            </tbody>
                        </table>

                        </div>
                       
                    </div>
                )}

                       </div>
                </section>
           

                
            </div>
        </div>
    );
};

export default AdminDetails;
