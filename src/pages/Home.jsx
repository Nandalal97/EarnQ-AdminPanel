import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from '../utils/axios';
import moment from 'moment';
import GenderChart from "../components/GenderChart";
import MonthlyUserChart from "../components/MonthlyUserChart";
import StateWiseUserChart from "../components/StateWiseUserChart";

const Home = () => {
  
  const [summaryData, setSummaryData] = useState({});
  const [contesSummary, setContestSummary] = useState([])
  const [latestUser, setLatestUser] = useState([])

  useEffect(() => {
    const fetchSummaryData = async () => {
      const res = await API.get('/admin/stats-overview');
      // console.log(res.data);
      setSummaryData(res.data.data)
    }
    fetchSummaryData();
  }, []);

  useEffect(() => {
    const fetchContestSummary = async () => {
      const res = await API.get('/contest/admin/contests-summary');
      // console.log(res.data);
      setContestSummary(res.data.data)
    }
    fetchContestSummary();

  }, []);

  useEffect(()=>{
    const fetchLatestUser=async()=>{

      const res= await API.get('/admin/latest-users');
      // console.log(res.data);
      setLatestUser(res.data.data)
    }
    fetchLatestUser()

  },[])


  return (
    <>

      <div className="wrap-content">
        <div className="container-fluid">
          <section>
            <div className="row g-2">
              <div className="col-12 col-md-3">
                <div className="future-card p-3">
                  <h5 className="color-primary pb-1"><i className="bi bi-people-fill"></i> {summaryData.totalUsers}</h5>
                  <p className="text-lg">All Registered Users <Link to={'/users'}><i className="bi bi-link-45deg color-primary"></i></Link> </p>
                  <i className="bi bi-people-fill icon1"></i>
                </div>
              </div>
              <div className="col-12 col-md-3">
                <div className="future-card p-3">
                  <h5 className="color-primary pb-1"><i className="bi bi-people-fill"></i> {summaryData.last7DaysUsers}</h5>
                  <p className="text-lg">Last 7 days Users <Link to={'/users'}><i className="bi bi-link-45deg color-primary"></i></Link> </p>
                  <i className="bi bi-people-fill icon1"></i>
                </div>
              </div>
              <div className="col-12 col-md-3">
                <div className="future-card p-3">
                  <h5 className="color-primary pb-1"><i className="bi bi-question-circle"></i> {summaryData.totalQuestions}</h5>
                  <p className="text-lg"> Questions <Link to={'/questions'}><i className="bi bi-link-45deg color-primary"></i></Link> </p>
                  <i className="bi bi-question-lg icon1"></i>
                </div>
              </div>
              <div className="col-12 col-md-3">
                <div className="future-card p-3">
                  <h5 className="color-primary pb-1"><i className="bi bi-trophy"></i> {summaryData.totalContests}</h5>
                  <p className="text-lg">Availble Contests <Link to={'/contest'}><i className="bi bi-link-45deg color-primary"></i></Link> </p>
                  <i className="bi bi-trophy icon1"></i>
                </div>
              </div>
            </div>
          </section>
          <section>
            <div className="mtb-10">
              <div className="row g-2">
                <div className="col-12 col-md-6">
                  <div className="future-card p-2 pt-3">
                    <div className="d-flex justify-content-between pb-2">
                      <h5 className="text-lg">Contests  </h5>
                      <span className="color-primary text-sm cursor-pointer"><Link to={'/contest'}>View All</Link></span>
                    </div>
                    <div className="table-responsive">
                      <table className="table table-bordered table-striped table-sm text-sm">
                        <tbody className="text-sm">
                          {contesSummary.length > 0 ? (
                            <>
                              {contesSummary.map((item, index) => (
                                <tr key={index}>
                                  <td>{item.title}</td>
                                  {/* <td>{new Date(item.startTime).toLocaleString()}</td> */}
                                  <td>{moment(item.startTime).format('D-MMM-YYYY')}</td>
                                  <td>{moment(item.startTime).format('hh:mm A')}</td>
                                  <td>{item.duration} mins</td>
                                  <td><span style={{ color: item.status === 'Completed' ? 'text-danger' : item.status === 'Running' ? 'green' : 'color-primary' }} >{item.status}</span></td>
                                </tr>
                              ))}
                            </>
                          ) : (
                            <tr>
                              <td colSpan={4}>No data found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="future-card p-2 pt-3">
                    <div className="d-flex justify-content-between pb-2">
                      <h5 className="text-lg">New Users  </h5>
                      <span className="color-primary text-sm cursor-pointer"><Link to={'/users'}>View All</Link></span>
                    </div>
                    <div className="table-responsive">
                      <table className="table table-bordered table-striped table-sm text-sm">
                        <tbody className="text-sm">
                          {latestUser.length > 0 ? (
                            <>

                              {latestUser.map((users, index) => (
                                <tr key={index}>
                                  <td>{users.first_name} {users.middle_name} {users.last_name}</td>
                                  <td>{users.email}</td>
                                  <td>{users.phone_number}</td>
                                  <td>{users.gender}</td>
                                  <td>{moment(users.createdAt).format('DD MMM YY')}</td>
                                  
                                </tr>
                              ))}
                            </>
                          ) : (
                            <tr>
                              <td colSpan={4}>No data found</td>
                            </tr>
                          )}


                        </tbody>
                      </table>
                    </div>


                  </div>
                </div>

                <div className="col-12 col-md-5">
                      <GenderChart/>
                </div>
                <div className="col-12 col-md-7">
                  <MonthlyUserChart/>
                </div>

                <div className="col-12 col-md-6">
                <StateWiseUserChart/>
                
                </div> 

              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default Home;
