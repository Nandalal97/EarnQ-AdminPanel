import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import './App.css';

import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';

import Home from './pages/Home';
import About from './components/About';
import AdminLogin from './pages/Login';
import AddQuestions from './pages/AddQuestions';
import UserList from './pages/UserList';
import AllQuestions from './pages/AllQuestions';
import EditQuestion from './pages/EditQuestion';
import PrivateRoute from './components/PrivateRoute';
import Subcription from './pages/subcription';
import UserSubscriptionDetails from './pages/UserSubscriptionDetails';
import Category from './pages/category';
import Subjects from './pages/Subjects';
import Contest from './pages/Contest';
import AddContest from './pages/AddContest';
import EditContest from './pages/EditContest';
import AddContestQuestion from './pages/AddContestQuestion';
import ContestQuestions from './pages/ContestQuestions';
import EditContestQuestion from './pages/EditContestQuestion';
import ContestStats from './pages/ContestStats';
import ContestBookings from './pages/ContestBookings';
import ContestScoreboard from './pages/ContestScoreboard';
import Contact from './pages/Contact';
import Withdrawals from './pages/Withdrawals';
import UserSummary from './pages/userSummary';
import QuestionsSet from './pages/QuestionsSet';
import EditCategory from './pages/EditCategory';
import EditSubject from './pages/EditSubject';
import Report from './pages/Report';
import AdminUser from './pages/AdminUser';
import EditAdmin from './pages/EditAdmin';
import AdminDetails from './pages/AdminDetails';
import Books from './pages/Books';
import AddBook from './pages/AddBook';
import AddBookCategory from './pages/AddBookCategory';
import EditBookCategory from './pages/EditBokkCategory';
import EditBook from './pages/EditBook';
import BookOrders from './pages/BookOrder';
import Invoice from './pages/invoice';
import OrderDetails from './pages/OrderDetails';
import CurrentAffairsMcq from './pages/CurrentAffairsMcq';
import TalentSearch from './pages/TalentSearch';
import EditTalentContest from './pages/EditTalentContest';
import TalentContestAnalytics from './pages/TalentContestAnalytics';
import TalentScorer from './pages/TalentScorer';
import TalentContestNewQuestion from './pages/TalentContestNewQuestion';
import TalentContestQuestions from './pages/TalentContestQuestions';
import TalentContestNewQuestionEdit from './pages/TalentContestNewQuestionEdit';

import Affiliate from './pages/Affiliate';
import AffiliateRegistration from './pages/AffiliateRegister';
import AffiliateSingleDetails from './pages/AffiliateSingleDetails';
import AffiliateEdit from './pages/AffiliateEdit';

// Wrapper to use useLocation in root App
const AppWrapper = () => {
  const location = useLocation();
  const hideLayout = location.pathname === '/login'; // hide navbar/footer for login

  return (
    <>
      {!hideLayout && <Navbar />}

      <Routes>
        <Route path="/login" element={<AdminLogin />} />
        <Route path="/" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Home /></PrivateRoute>} />
        <Route path="/about" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><About /></PrivateRoute>} />

        <Route path="/users" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><UserList /></PrivateRoute>} />
        <Route path="/category" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Category /></PrivateRoute>} />
        <Route path="/category/edit-category/:id" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><EditCategory /></PrivateRoute>} />
        <Route path="/subject" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Subjects /></PrivateRoute>} />
        <Route path="/subject/edit-subject/:id" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><EditSubject /></PrivateRoute>} />
        <Route path="/questions" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AllQuestions /></PrivateRoute>} />
        <Route path="/questions/add-question" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AddQuestions /></PrivateRoute>} />
        <Route path="/edit-question/:question_id" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><EditQuestion /></PrivateRoute>} />
        <Route path="/contest" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Contest /></PrivateRoute>} />
        <Route path="/contest/add-contest" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AddContest /></PrivateRoute>} />
        <Route path="/contest/edit" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><EditContest /></PrivateRoute>} />


        <Route path="/contest/Booking" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><ContestStats /></PrivateRoute>} />
        <Route path="/contest/Booking-details" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><ContestBookings /></PrivateRoute>} />
        <Route path="/contest/score" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><ContestScoreboard /></PrivateRoute>} />
        <Route path="/contest/questions-set" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><QuestionsSet /></PrivateRoute>} />
        <Route path="/contest/questions-set/questions" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><ContestQuestions /></PrivateRoute>} />
        <Route path="/contest/questions-set/new-question" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AddContestQuestion /></PrivateRoute>} />
        <Route path="/contest/questions-set/edit-question" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><EditContestQuestion /></PrivateRoute>} />

        <Route path="/subcription" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Subcription /></PrivateRoute>} />
        <Route path="/subcription/details" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><UserSubscriptionDetails /></PrivateRoute>} />
        <Route path="/contact" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Contact /></PrivateRoute>} />


        <Route path="/withdrawals" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Withdrawals /></PrivateRoute>} />
        <Route path="/userSummary" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><UserSummary /></PrivateRoute>} />
        <Route path="/report" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Report /></PrivateRoute>} />


        <Route path="/books" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Books /></PrivateRoute>} />
        <Route path="/books/addBook" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AddBook /></PrivateRoute>} />
        <Route path="/book/Edit/:bookId" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><EditBook /></PrivateRoute>} />
        <Route path="/books/category" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AddBookCategory /></PrivateRoute>} />
        <Route path="/books/category/edit/:categoryId" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><EditBookCategory /></PrivateRoute>} />

        <Route path="/books/order" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><BookOrders /></PrivateRoute>} />
        <Route path="/books/order/invoice" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Invoice /></PrivateRoute>} />
        <Route path="/books/order-details" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><OrderDetails /></PrivateRoute>} />


        <Route path="/current-affairs" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><CurrentAffairsMcq /></PrivateRoute>} />


         <Route path="/talent" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><TalentSearch /></PrivateRoute>}/>
         <Route path="/talent/edit" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><EditTalentContest /></PrivateRoute>}/>
         <Route path="/talent/scorer" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><TalentScorer /></PrivateRoute>}/>
         <Route path="/talent/analytics" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><TalentContestAnalytics /></PrivateRoute>}/>
         <Route path="/talent/question/add" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><TalentContestNewQuestion /></PrivateRoute>}/>
         <Route path="/talent/questions" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><TalentContestQuestions /></PrivateRoute>}/>
         <Route path="/talent/questions/edit" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><TalentContestNewQuestionEdit /></PrivateRoute>}/>
         
         
         
         <Route path="/affiliate/registration" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AffiliateRegistration /></PrivateRoute>}/>
         <Route path="/affiliate" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><Affiliate /></PrivateRoute>}/>
         <Route path="/affiliate/details" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AffiliateSingleDetails /></PrivateRoute>}/>
         <Route path="/affiliate/edit" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AffiliateEdit /></PrivateRoute>}/>


        <Route path="/admin" element={<PrivateRoute allowedRoles={['Superadmin', 'Admin']}><AdminUser /></PrivateRoute>} />
        <Route path="/admin/edit-admin/:id" element={<EditAdmin />} />
        <Route path="/admin/details/:id" element={<AdminDetails />} />



      </Routes>

      {/* {!hideLayout && <BottomNav />} */}
    </>
  );
};

function App() {
  return (
    <Router>
      <AppWrapper />
    </Router>
  );
}

export default App;
