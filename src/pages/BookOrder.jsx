import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import axios from "axios";
import API from "../utils/axios";
import { Link, useNavigate } from "react-router-dom";

export default function BookOrdersPage() {
    const navigate = useNavigate()
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const itemsPerPage = 10;

    // ---- Server-side fetch ----
    useEffect(() => {
       const fetchOrders = async () => {
  setLoading(true);
  try {
    const params = { search, page: currentPage, limit: itemsPerPage };

    if (statusFilter !== "all") params.orderStatus = statusFilter;
    if (typeFilter !== "all")
      params.type = typeFilter.toLowerCase() === "e-book" ? "ebook" : "hardcopy";

    const today = new Date();
    const addDays = (date, days) => {
      const copy = new Date(date);
      copy.setDate(copy.getDate() + days);
      return copy.toISOString();
    };

    switch (dateFilter) {
      case "today":
        const start = new Date(today.setHours(0, 0, 0, 0));
        const end = new Date(today.setHours(23, 59, 59, 999));
        params.from = start.toISOString();
        params.to = end.toISOString();
        break;
      case "7days":
        params.from = addDays(today, -7);
        params.to = today.toISOString();
        break;
      case "15days":
        params.from = addDays(today, -15);
        params.to = today.toISOString();
        break;
      case "30days":
        params.from = addDays(today, -30);
        params.to = today.toISOString();
        break;
      default:
        break;
    }

    const res = await API.get("/books/admin/orders/all", { params });
    if (res.data.status === 1) {
      setOrders(res.data.orders);
      setTotalPages(res.data.totalPages);
    }
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};


        fetchOrders();
    }, [search, statusFilter, typeFilter, dateFilter, currentPage]);

    const getStatusBadge = (status) => {
        switch (status) {
            case "Completed":
                return "badge bg-success rounded-1";
            case "Pending":
                return "badge bg-warning text-dark rounded-1";
            case "Rejected":
                return "badge bg-danger rounded-1";
            case "Process":
                return "badge bg-primary rounded-1";
            case "Failed":
                return "badge bg-danger rounded-1";
            default:
                return "badge bg-secondary rounded-1";
        }
    };

    const getOrderTypes = (items) => {
        const types = Array.from(
            new Set(items.map((item) => (item.format === "ebook" ? "eBook" : "Hard Copy")))
        );

        return types.map((type, index) => {
            const colorClass = type === "eBook" ? "text-success" : "color-two";

            return (
                <span key={type} className={colorClass}>
                    {type}
                    {index < types.length - 1 && ", "}
                </span>
            );
        });
    };
    const handleOrderDetails = (order) => {
        navigate('/books/order-details', { state: { id: order._id } });
    };


    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <Link to="/books" className="backBtn"><i className="fas fa-long-arrow-alt-left"></i></Link>
                <section>
                    <div className="row g-2 d-flex justify-content-between">
                        <div className="col-12 col-md-12">
                            <div className="future-card p-3">
                                <h2 className="mb-3 text-md">
                                    <i className="fa fa-book me-2"></i> Book Orders
                                </h2>

                                {/* Filters */}
                                <div className="row mb-3">
                                    <div className="col-md-3 mb-2">
                                        <div className="input-group">
                                            <span className="input-group-text">
                                                <i className="fa fa-search"></i>
                                            </span>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Search by Order ID..."
                                                value={search}
                                                onChange={(e) => setSearch(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div className="col-md-2 mb-2">
                                        <select
                                            className="form-select"
                                            value={statusFilter}
                                            onChange={(e) => setStatusFilter(e.target.value)}
                                        >
                                            <option value="all">All Status</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Pending">Pending</option>
                                            <option value="Rejected">Rejected</option>
                                            <option value="Process">Process</option>
                                            <option value="Failed">Failed</option>
                                        </select>

                                    </div>

                                    <div className="col-md-2 mb-2">
                                        <select
                                            className="form-select"
                                            value={typeFilter}
                                            onChange={(e) => setTypeFilter(e.target.value)}
                                        >
                                            <option value="all">All Types</option>
                                            <option value="E-Book">E-Book</option>
                                            <option value="Hard Copy">Hard Copy</option>
                                        </select>
                                    </div>

                                    <div className="col-md-3 mb-2">
                                        <select
                                            className="form-select"
                                            value={dateFilter}
                                            onChange={(e) => {
                                                setDateFilter(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                        >
                                            <option value="today">Today</option>
                                            <option value="7days">Last 7 Days</option>
                                            <option value="15days">Last 15 Days</option>
                                            <option value="30days">Last 30 Days</option>
                                            <option value="all">All Dates</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Orders Table */}
                                <div className="table-responsive">
                                    <table className="table table-bordered table-striped table-sm text-sm">
                                        <thead className="text-sm">
                                            <tr>
                                                <th>#</th>
                                                <th>Order ID</th>
                                                <th>User ID</th>
                                                <th>Total Items</th>
                                                <th>Type</th>
                                                <th>Total Amount</th>
                                                <th>Status</th>
                                                <th>Date</th>
                                                <th className="text-end">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm">
                                            {orders.length > 0 ? (
                                                orders.map((o, ind) => (
                                                    <tr key={o._id}>
                                                        <td>{(currentPage - 1) * itemsPerPage + ind + 1}</td>
                                                        <td>{o.orderId}</td>
                                                        <td>{o.userId}</td>
                                                        <td>{o.totalItems}</td>
                                                        <td>{getOrderTypes(o.items)}</td>

                                                        <td>₹{o.totalAmount}</td>
                                                        <td>
                                                            <span className={getStatusBadge(o.orderStatus)}>
                                                                {o.orderStatus}
                                                            </span>
                                                        </td>
                                                        <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                                                        <td className="text-end">
                                                            <span className="bg-success text-sm p-1 color-white cursor-pointer me-2"
                                                                onClick={() => handleOrderDetails(o)}>
                                                                <i className="fa fa-eye"></i>
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="8" className="text-center py-4 text-muted">
                                                        No orders found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="d-flex justify-content-between align-items-center mt-3">
                                        <span
                                            className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === 1 ? "disabled bg-secondary" : ""
                                                }`}
                                            onClick={() => {
                                                if (currentPage > 1) setCurrentPage(currentPage - 1);
                                            }}
                                        >
                                            ← Prev
                                        </span>

                                        <span className="text-muted">
                                            Page {currentPage} of {totalPages}
                                        </span>

                                        <span
                                            className={`btn-one bg-one text-sm color-white cursor-pointer ${currentPage === totalPages ? "disabled bg-secondary" : ""
                                                }`}
                                            onClick={() => {
                                                if (currentPage < totalPages)
                                                    setCurrentPage(currentPage + 1);
                                            }}
                                        >
                                            Next →
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
