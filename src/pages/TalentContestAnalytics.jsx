import React, { useEffect, useState } from "react";
import API from "../utils/axios";
import moment from "moment-timezone";
import Swal from "sweetalert2";
import { Link, useNavigate, useLocation } from "react-router-dom";

function TalentContestAnalytics() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    const contestId = location.state;

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const res = await API.get(`/admin/talent/contest/analytics/${contestId}`);
            setAnalytics(res.data.analytics);
        } catch (err) {
            console.error("Error fetching analytics:", err);
            Swal.fire("Error", err?.response?.data?.message || "Failed to fetch analytics", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, [contestId]);

    if (loading) {
        return <p className="text-center mt-3">Loading analytics...</p>;
    }

    if (!analytics) {
        return <p className="text-center mt-3 text-danger">No analytics available</p>;
    }

    return (
        <>
            <div className="wrap-content" id="content">
                <div className="container-fluid">
                <Link to="/talent" className="backBtn">
                          <i className="fas fa-long-arrow-alt-left"></i>
                        </Link>
                    <section>
                        <div className="row g-2">
                            {/* <h3 className="mb-3">Contest Analytics</h3> */}
                            <div className="col-12 col-md-12">
                                <div className="future-card p-3">
                                    <h6 className="color-two">{analytics.contestTitle}</h6>
                                    <p className="text-sm">
                                        {/* Duration:{" "} */}
                                        {moment(analytics.startDate).format("DD-MMM-YYYY")} to{" "}
                                        {moment(analytics.endDate).format("DD-MMM-YYYY")}
                                    </p>
                                </div>
                            </div>

                            <div className="col-6 col-md-3">
                                <div className="future-card p-3">
                                    <h5 className="color-primary pb-1"><i className="bi bi-people-fill"></i> {analytics.totalBookings}</h5>
                                    <p className="text-lg">Total Bookings</p>
                                    <i className="bi bi-people-fill icon1"></i>
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="future-card p-3">
                                    <h5 className="color-primary pb-1"><i className="bi bi-people-fill"></i> {analytics.totalSlots}</h5>
                                    <p className="text-lg">Total Slots</p>
                                    <i className="bi bi-diagram-3 icon1"></i>
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="future-card p-3">
                                    <h5 className="color-primary pb-1"><i className="bi bi-people-fill"></i> {analytics.examTakenCount}</h5>
                                    <p className="text-lg">Exam Taken</p>
                                    {/* <i className="bi bi-people-fill icon1"></i> */}
                                    <i class="bi bi-check2-square icon1"></i>
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="future-card p-3">
                                    <h5 className="color-primary pb-1"><i className="bi bi-people-fill"></i> {analytics.liveExamCount}</h5>
                                    <p className="text-lg">Live Exams</p>

                                    <i class="bi bi-activity icon1"></i>
                                </div>
                            </div>

                            <div className="col-12 col-md-4">
                                <div className="future-card p-3">
                                    <h6 className="text-center pb-1 border-bottom ">Gender</h6>
                                    <div className="row g-2 pt-2">
                                        <div className="col-4 col-md-4">
                                            <div className="">
                                                <h6 className="color-primary pb-1"><i class="bi bi-gender-male"></i> {analytics.genderDistribution.male}</h6>
                                                <p className="text-lg">Male</p>
                                            </div>
                                        </div>
                                        <div className="col-4 col-md-4">
                                            <div className="">
                                                <h6 className="color-primary pb-1"><i class="bi bi-gender-female"></i> {analytics.genderDistribution.female}</h6>
                                                <p className="text-lg">Female</p>
                                            </div>
                                        </div>
                                        <div className="col-4 col-md-4">
                                            <div className="">
                                                <h6 className="color-primary pb-1"><i class="bi bi-gender-ambiguous"></i> {analytics.genderDistribution.other}</h6>
                                                <p className="text-lg">Other</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="col-md-4">
                                <div className="future-card p-3">
                            
                                    <h6 className="text-center pb-1 border-bottom ">Bookings</h6>
                                    <div className="row g-2 pt-2">
                                    {analytics.bookingsPerSlot.map((slot) => (
                                        <div className="col-3 col-md-3" key={slot.slotId}>
                                            <div className="">
                                                <h6 className="color-primary pb-1"><i class="bi bi-people"></i> {slot.count}</h6>
                                                <p className="text-lg">{slot.slotId}</p>
                                            </div>
                                        </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="col-md-4">
                                <div className="future-card p-3">
                                    <h6 className="text-center pb-1 border-bottom ">Scores</h6>
                                    <div className="row g-2 pt-2">
                                        <div className="col-4 col-md-4">
                                            <div className="">
                                                <h6 className="color-primary pb-1"><i class="bi bi-award"></i> {analytics.averageScore}</h6>
                                                <p className="text-lg">Average</p>
                                            </div>
                                        </div>
                                        <div className="col-4 col-md-4">
                                            <div className="">
                                                <h6 className="color-primary pb-1"><i class="bi bi-trophy"></i> {analytics.highestScore}</h6>
                                                <p className="text-lg">Highest</p>
                                            </div>
                                        </div>
                                        <div className="col-4 col-md-4">
                                            <div className="">
                                                <h6 className="color-primary pb-1"><i class="bi bi-award"></i> {analytics.lowestScore}</h6>
                                                <p className="text-lg">Lowest</p>
                                            </div>
                                        </div>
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

export default TalentContestAnalytics;
