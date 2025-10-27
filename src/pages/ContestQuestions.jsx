import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/axios';
import Swal from 'sweetalert2';


import RenderRichText from '../components/RenderRichText'

function ContestQuestions() {
    const navigate = useNavigate();
    const [questionSetId, setQuestionSetId] = useState("");
    const [contestQuestions, setContestQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalQuestions, setTotalQuestions] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const questionsPerPage = 10;
    useEffect(() => {
        const setId = localStorage.getItem('questionSetId');

        if (!setId) {
            navigate('/contest');
            return;
        }
        setQuestionSetId(setId);
    }, [navigate]);

    const fetchQuestions = useCallback(async () => {
        if (!questionSetId) return;
        setLoading(true);
        try {
            const res = await API.get(`/contest/questionSet/questions/${questionSetId}?page=${currentPage}&limit=${questionsPerPage}`);
            const data = res.data?.data || [];
            setContestQuestions(data);
            setTotalQuestions(res.data?.pagination?.total || 0);
            setTotalPages(res.data?.pagination?.totalPages || 1);
        } catch (error) {
            console.error('Error fetching contest questions:', error);
            setContestQuestions([]);
        } finally {
            setLoading(false);
        }
    }, [questionSetId, currentPage]);

    useEffect(() => {
        fetchQuestions();
    }, [fetchQuestions]);

    const handleNext = () => {
        if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
    };

    const handlePrev = () => {
        if (currentPage > 1) setCurrentPage((prev) => prev - 1);
    };

    const handleDelete = async (id) => {
        Swal.fire({
            title: 'Are you sure?',
            text: 'Do you want to delete this question?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!',
            customClass: {
                popup: 'small-alert',
                confirmButton: 'custom-confirm-btn',
                cancelButton: 'custom-cancel-btn',
            },
            buttonsStyling: false,
            reverseButtons: true,
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await API.delete(`/contest/questionSet/question/delete/${id}`);
                    Swal.fire({
                        icon: 'warning',
                        title: 'Deleted!',
                        text: 'Question deleted successfully.',
                        showConfirmButton: false,
                        timer: 2000,
                        customClass: { popup: 'small-alert' },
                    });
                    fetchQuestions(); // Reload data after deletion
                } catch (error) {
                    console.error('Delete failed:', error);
                    Swal.fire('Error', 'Failed to delete question.', 'error');
                }
            }
        });
    };


    const addQuestion=()=>{
          localStorage.removeItem('questionSetId');
          localStorage.setItem('questionSetId', questionSetId);
        navigate('/contest/questions-set/new-question')

    }

    if (!questionSetId) return null;

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <Link to="/contest/questions-set" className="backBtn">
                    <i className="fas fa-long-arrow-alt-left"></i>
                </Link>

                <section>
                    <div className="future-card p-3">
                        <div className='d-flex justify-content-between mb-3 align-items-center'>
                            <div>
                                <h6 className="text-lg">All Questions ({totalQuestions})</h6>
                            <p className='text-sm'> <span className='fw-semibold'>SetId:</span> {questionSetId}</p>
                            </div>
                            <span className="bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                                onClick={addQuestion}>
                                Add Question
                            </span>
                        </div>


                        <div className="mb-3">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search question..."
                                value={searchText}
                                onChange={(e) => {
                                    setSearchText(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>


                        <div className="table-responsive">
                            <table className="table table-sm table-bordered table-hover table-striped align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>#</th>
                                        <th>Ques.</th>
                                        <th>Option A</th>
                                        <th>Option B</th>
                                        <th>Option C</th>
                                        <th>Option D</th>
                                        <th>Correct</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="8" className="text-center text-muted">Loading questions...</td></tr>
                                    ) : contestQuestions.length === 0 ? (
                                        <tr><td colSpan="8" className="text-center text-muted">No questions found.</td></tr>
                                    ) : (
                                        contestQuestions
                                            .filter(q => q.questionText.toLowerCase().includes(searchText.toLowerCase()))
                                            .map((q, index) => (
                                                <tr key={q._id}>
                                                    <td>{(currentPage - 1) * questionsPerPage + index + 1}</td>
                                                    {/* <td><RenderRichText text={q.questionText} /></td> */}
                                                    <td><RenderRichText text={q.questionText.length > 50 ? q.questionText.slice(0, 50) + "..." : q.questionText} /> </td>
                                                    
                                                    <td><RenderRichText text={q.options[0].length > 20 ? q.options[0].slice(0, 20) + "..." : q.options[0]} /></td>
                                                    <td><RenderRichText text={q.options[1].length > 20 ? q.options[0].slice(0, 20) + "..." : q.options[1]} /></td>
                                                    <td><RenderRichText text={q.options[2].length > 20 ? q.options[0].slice(0, 20) + "..." : q.options[2]} /></td>
                                                    <td><RenderRichText text={q.options[3].length > 20 ? q.options[0].slice(0, 20) + "..." : q.options[3]} /></td>
                                                    

                                                    {/* <td><RenderRichText text={q.options[0]} /></td>
                                                    <td><RenderRichText text={q.options[1]} /></td>
                                                    <td><RenderRichText text={q.options[2]} /></td>
                                                    <td><RenderRichText text={q.options[3]} /></td> */}
                                                    <td>{['A', 'B', 'C', 'D'][q.correctAnswer]}</td>
                                                    <td>
                                                        <span className="bg-one text-sm p-1 color-white cursor-pointer me-1"
                                                            onClick={() =>
                                                                navigate('/contest/questions-set/edit-question', {
                                                                    state: { question: q },
                                                                })
                                                            }
                                                        >
                                                            <i className="far fa-edit"></i>
                                                        </span>
                                                        <span className="bg-danger text-sm p-1 color-white cursor-pointer"
                                                            onClick={() => handleDelete(q._id)}
                                                        >
                                                            <i className="fas fa-trash-alt"></i>
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 1 && (
                            <div className="d-flex justify-content-between align-items-center mt-3 gap-2">
                                <span
                                    className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === 1 ? 'disabled bg-secondary' : ''}`}
                                    onClick={handlePrev}
                                >
                                    ← Prev
                                </span>
                                <span className="text-sm">Page {currentPage} of {totalPages}</span>
                                <span
                                    className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === totalPages ? 'disabled bg-secondary' : ''}`}
                                    onClick={handleNext}
                                >
                                    Next →
                                </span>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default ContestQuestions;
