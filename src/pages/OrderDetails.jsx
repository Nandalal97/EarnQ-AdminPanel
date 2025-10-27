// OrderDetails.jsx
import React, { useEffect, useState } from "react";
import API from "../utils/axios";
import { Link, useLocation } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function OrderDetails() {
    const location = useLocation();
    const { id } = location.state || {};

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (!id) {
            setError("Order ID is required");
            return;
        }

        const fetchOrder = async () => {
            setLoading(true);
            try {
                const res = await API.get(`/books/admin/orders/${id}`);
                if (res.data?.status === 1) {
                    setOrder(res.data.order);
                } else {
                    setError(res.data?.message || "Order not found");
                }
            } catch (err) {
                console.error(err);
                setError(err?.response?.data?.message || err.message || "Failed to fetch order");
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [id]);

    const handleStatusUpdate = async (newStatus) => {
        if (!order?._id) return;
        setUpdating(true);
        try {
            const res = await API.put(`/books/admin/orders/${order._id}/status`, {
                orderStatus: newStatus,
            });
            if (res.data?.status === 1) {
                setOrder((prev) => ({ ...prev, orderStatus: newStatus }));
            } else {
                alert(res.data?.message || "Failed to update status");
            }
        } catch (err) {
            console.error(err);
            alert(err?.response?.data?.message || err.message);
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="wrap-content" id="content">
            <div className="container-fluid">
                <Link to="/books/order" className="backBtn"><i className="fas fa-long-arrow-alt-left"></i></Link>
                <section>
                    <div className="row g-2">
                        <div className="col-12 col-md-12">
                            <div className="future-card p-3">
                                <div className="order-details">
                                    {/* Header & Status */}
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h6 className="mb-1">
                                            Order Details - {order?.orderId || "Loading..."}
                                        </h6>
                                        <div className=" d-flex align-items-center">
                                            <select
                                                className="form-select w-auto"
                                                value={order?.orderStatus || "Pending"}
                                                disabled={updating || loading}
                                                onChange={(e) => handleStatusUpdate(e.target.value)}
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="Process">Process</option>
                                                <option value="Completed">Complete</option>
                                                <option value="Rejected">Rejected</option>
                                                <option value="Failed">Failed</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Loading / Error / No Order */}
                                    {loading && (
                                        <div className="text-center p-3">Loading order...</div>
                                    )}
                                    {error && (
                                        <div className="alert alert-danger">{error}</div>
                                    )}
                                    {!loading && !error && !order && (
                                        <div className="text-muted">No order selected.</div>
                                    )}
                                    <hr className="mt-1" />
                                    {/* Order Details */}
                                    {!loading && !error && order && (
                                        <div className="row g-2">
                                            {/* Customer Info */}
                                            <div className="col-12 col-md-5">
                                                <h5 className="mb-2 text-md">Customer Info</h5>
                                                <table className="table table-bordered mb-0 table-sm text-sm">
                                                    <tbody>
                                                        <tr>
                                                            <th>Customer Name</th>
                                                            <td>
                                                                {order.userData?.first_name}{" "}
                                                                {order.userData?.last_name}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <th>Phone</th>
                                                            <td>{order.PhoneNumber || "-"}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>Shipping Address</th>
                                                            <td>{order.shippingAddress || "-"}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>Payment Method</th>
                                                            <td>{order.paymentMethod}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>Transaction ID</th>
                                                            <td>{order.transactionId}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>Current Status</th>
                                                            <td>{order.status}</td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>

                                            {/* Ordered Items */}
                                            <div className="col-12 col-md-7">
                                                <h5 className="mb-2 text-md">Ordered Books</h5>
                                                <table className="table table-bordered table-sm">
                                                    <thead className="text-sm">
                                                        <tr>
                                                            <th>#</th>
                                                            <th>Image</th>
                                                            <th>Title</th>
                                                            <th>Author</th>
                                                            <th>Qty</th>
                                                            <th>Price</th>
                                                            <th>Total</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="text-sm">
                                                        {order.items?.map((it, idx) => {
                                                            const book = it.bookId || {};
                                                            return (
                                                                <tr key={it._id}>
                                                                    <td>{idx + 1}</td>
                                                                    <td>
                                                                        {book.coverImage ? (
                                                                            <img
                                                                                src={book.coverImage}
                                                                                alt={book.title}
                                                                                style={{
                                                                                    width: "40px",
                                                                                    height: "50px",
                                                                                }}
                                                                            />
                                                                        ) : (
                                                                            <span className="text-muted small">
                                                                                No Image
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                    <td>{it.title || book.title}</td>
                                                                    <td>{book.author}</td>
                                                                    <td>{it.quantity}</td>
                                                                    <td>₹{it.salePrice ?? it.price}</td>
                                                                    <td>
                                                                        ₹
                                                                        {(it.salePrice ?? it.price) *
                                                                            (it.quantity ?? 1)}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>

                                            {/* Totals */}
                                            <div className="col-12 col-md-5 mt-3">
                                                <table className="table table-bordered">
                                                    <tbody>
                                                        <tr>
                                                            <th>Subtotal</th>
                                                            <td>₹{order.totalAmount}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>Discount</th>
                                                            <td>₹{order.discount}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>Grand Total</th>
                                                            <td>₹{order.finalAmount}</td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )}
                                    {/* End Order Details */}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
