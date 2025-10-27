import React, { useEffect, useState } from "react";
import API from "../utils/axios";
import moment from "moment-timezone";
import Swal from "sweetalert2";
import { Link, useNavigate, useLocation } from "react-router-dom";

function AffiliateSingleDetails() {
    const [affiliate, setAffiliate] = useState(null);
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    const id = location.state;
    // console.log(id);


    const fetchAffiliate = async () => {
        try {
            setLoading(true);
            const res = await API.get(`/affiliate/dashboard/single/${id}`);
            setAffiliate(res.data.affiliate);
            console.log(res.data.affiliate);

        } catch (err) {
            console.error("Error fetching analytics:", err);
            Swal.fire("Error", err?.response?.data?.message || "Failed to fetch analytics", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAffiliate();
    }, [id]);

    if (loading) {
        return <p className="text-center mt-3">Loading analytics...</p>;
    }

    if (!affiliate) {
        return <p className="text-center mt-3 text-danger">No Affiliate available</p>;
    }

    return (
        <>
            <div className="wrap-content" id="content">
                <div className="container-fluid">
                    <Link to="/affiliate" className="backBtn">
                        <i className="fas fa-long-arrow-alt-left"></i>
                    </Link>

                    <section>
                        <div className="row g-2">

                            <div className="col-12 col-md-6">
                                <div className="future-card p-3">
                                    <h6 className=" pb-2 border-bottom">User details:</h6>
                                    <div className="table-responsive">
                                        <table className="table table-bordered table-hover table-sm align-middle">
                                            <tbody>
                                                <tr>
                                                    <td>Id</td>
                                                    <td>{affiliate._id || "N/A"}</td>
                                                </tr>
                                                <tr>
                                                    <td>Name</td>
                                                    <td className="fw-semibold">{affiliate.name || "N/A"}</td>
                                                </tr>
                                                <tr>
                                                    <td>Email</td>
                                                    <td>{affiliate.email || "N/A"}</td>
                                                </tr>
                                                <tr>
                                                    <td>Phone</td>
                                                    <td>{affiliate.phone || "N/A"} </td>
                                                </tr>
                                                <tr>
                                                    <td>Pan Card</td>
                                                    <td>{affiliate.panCardNo || "N/A"}{" "}
                                                        {affiliate?.panCardNoUrl && (
                                                            <span>
                                                                <Link
                                                                    to={affiliate.panCardNoUrl}
                                                                    className="text-primary"
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    <i className="bi bi-box-arrow-up-right"></i>
                                                                </Link>
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Aadhar Card</td>
                                                    <td>{affiliate.aadharCardNo || "N/A"} {" "}
                                                        {affiliate?.aadharCardNoUrl && (
                                                            <span>
                                                                <Link
                                                                    to={affiliate.aadharCardNoUrl}
                                                                    className="text-primary"
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    <i className="bi bi-box-arrow-up-right"></i>
                                                                </Link>
                                                            </span>
                                                        )}
                                                    
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Affiliate Code</td>
                                                    <td className="fw-semibold">{affiliate.referralCode || "N/A"}</td>
                                                </tr>
                                                <tr>
                                                    <td>Status</td>
                                                    <td
                                                        className={`${affiliate.status === "Approved" ? "text-success" : affiliate.status === "Rejected" ? "text-danger" : "text-warning"}`}>
                                                        {affiliate.status || "N/A"}
                                                    </td>
                                                </tr>
                                                {affiliate.status === "Rejected" && (
                                                    <>
                                                        <tr>
                                                            <td
                                                                colSpan={2}
                                                                className={`fw-bold ${affiliate.status === "Rejected" ? "text-danger" : ""}`}
                                                            >
                                                                Rejection Reason:
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td colSpan={2}>
                                                                {affiliate.rejectionReason}
                                                            </td>
                                                        </tr>
                                                    </>
                                                )}



                                            </tbody>
                                        </table>
                                    </div>

                                </div>
                            </div>

                            <div className="col-12 col-md-6">
                                <div className="row g-2 mb-1">
                                    <div className="col-6 col-md-6">
                                        <div className="future-card p-3">
                                            <h5 className="color-primary pb-1">
                                                <i className="bi bi-people-fill"></i> {affiliate.totalReferrals}
                                            </h5>
                                            <p className="text-lg">Total Referrals</p>
                                            <i className="bi bi-people-fill icon1"></i>
                                        </div>
                                    </div>

                                    <div className="col-6 col-md-6">
                                        <div className="future-card p-3">
                                            <h5 className="color-primary pb-1">
                                                <i className="bi bi-currency-rupee"></i> {affiliate.totalCommissionEarned}
                                            </h5>
                                            <p className="text-lg">Total Commission</p>
                                            <i className="bi bi-currency-rupee icon1"></i>
                                        </div>
                                    </div>
                                </div>

                                <div className="future-card p-3">
                                    <h6 className=" pb-2 border-bottom">Bank Details:</h6>
                                    <div className="table-responsive">
                                        <table className="table table-bordered table-hover table-sm align-middle">
                                            <tbody>

                                                <tr>
                                                    <td>Bank Name</td>
                                                    <td>{affiliate.bankName || "N/A"}</td>
                                                </tr>
                                                <tr>
                                                    <td>Bank A/C No.</td>
                                                    <td>{affiliate.bankAccountNumber || "N/A"}</td>
                                                </tr>
                                                <tr>
                                                    <td>IFSC Code</td>
                                                    <td>{affiliate.ifscCode || "N/A"}</td>
                                                </tr>
                                                <tr>
                                                    <td>UPI Id</td>
                                                    <td>{affiliate.upiId || "N/A"}</td>
                                                </tr>
                                                <tr>
                                                    <td colSpan={2} className="fw-semibold">Promotion Platforms:</td>

                                                </tr>
                                                {affiliate.promotionPlatforms.map((p, index) => (
                                                    <tr key={index}>
                                                        <td>{p.platform}</td>
                                                        <td className="text-primary"><Link to={p.url} target="_blank" rel="noopener noreferrer">{p.url || "N/A"}</Link> </td>
                                                    </tr>
                                                ))}




                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                            </div>


                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

export default AffiliateSingleDetails;
