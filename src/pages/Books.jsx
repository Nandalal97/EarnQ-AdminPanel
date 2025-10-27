import React, { useEffect, useState } from "react";
import API from "../utils/axios";
import ReloadButton from "../components/ReloadButton";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
function Books() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState(""); // empty = show all
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [totalBooks, setTotalBooks] = useState(0);
  const [categories, setCategories] = useState([]);

  // filters
  const [language, setLanguage] = useState("");
  const [category, setCategory] = useState("");
  const limit = 10;

  // Fetch all categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await API.get("/books/category/all");
        setCategories(res.data.data || []);
      } catch (err) {
        console.error("Error fetching categories", err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch books from API
  const fetchBooks = async () => {
    try {
      setLoading(true);

      const params = { page, limit };
      if (search.trim() !== "") params.search = search;
      if (language) params.language = language;
      if (category) params.category = category;

      const res = await API.get("/books/allbooks", { params });

      if (res.data.success) {
        setBooks(res.data.books);
        setTotalPages(res.data.pages);
        setTotalBooks(res.data.total);
      }

      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  // Run when filters/search/page changes
  useEffect(() => {
    fetchBooks();
  }, [page, search, language, category]);

  // const handleView = (bookId) => {
  //   alert(bookId);
  // };
  const handleEdit = (bookId) => {
    navigate(`/book/edit/${bookId}`);
  };
  const handleDelete = async (bookId) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this book!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "small-alert",
        confirmButton: "custom-confirm-btn",
        cancelButton: "custom-cancel-btn",
      },
      buttonsStyling: false,
      reverseButtons: true,
    });
    if (result.isConfirmed) {
      try {
        await API.delete(`/books/${bookId}`);
        fetchBooks();
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Book deleted successfully",
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
          customClass: { popup: "custom-toast" },
        });
      } catch (error) {
        console.error(error);

        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "error",
          title: error?.response?.data?.message || "Delete failed",
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
        });
      }
    }
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <div className="future-card p-3">
          <h4 className="mb-3 text-lg">Books List</h4>

          {/* Header */}
          <div className="d-flex justify-content-between pb-2">
            <div>
              <h5 className="text-lg">Contests ({totalBooks})</h5>
              <p className="text-sm">View and manage all contests.</p>
            </div>

            <div>
              <ReloadButton />
              <span
                className="bg-one color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                onClick={() => navigate("/books/addBook")}
              >
                Add New Book
              </span>

              <span
                className="bg-success color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                onClick={() => navigate("/books/category")}
              >
                Add Category
              </span>
              <span
                className="bg-two color-white me-1 py-1 px-2 rounded-1 cursor-pointer text-lg"
                onClick={() => navigate("/books/order")}
              >
                Order
              </span>
            </div>
          </div>

          {/* Filters */}
          <div className="row mb-3">
            <div className="col-md-4 mb-2">
              <input
                type="text"
                className="form-control"
                placeholder="Search by title, author, description..."
                value={search}
                onChange={(e) => {
                  setPage(1); // reset page on new search
                  setSearch(e.target.value);
                }}
              />
            </div>
            <div className="col-md-3 mb-2">
              <select
                className="form-select"
                value={language}
                onChange={(e) => {
                  setPage(1);
                  setLanguage(e.target.value);
                }}
              >
                <option value="">All Languages</option>
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="bn">Bengali</option>
                
                {/* Add more as needed */}
              </select>
            </div>
            <div className="col-md-3 mb-2">
              <select
                className="form-select"
                value={category}
                onChange={(e) => {
                  setPage(1);
                  setCategory(e.target.value);
                }}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.category_name}>
                    {cat.category_name}
                  </option>
                ))}
                {/* Add more as needed */}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="row">
            <div className="col-12">
              <div className="table-responsive">
                <table className="table table-bordered table-striped table-sm text-sm">
                  <thead className="text-sm">
                    <tr>
                      <th>#</th>
                      <th>Img</th>
                      <th>Title</th>
                      <th>Lang</th>
                      <th>Pages</th>
                      <th>Category</th>
                      <th>Sub Category</th>
                      <th>Price (ebook)</th>
                      <th>Price (Hard Book)</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {loading ? (
                      <tr>
                        <td colSpan="8" className="text-center">
                          Loading...
                        </td>
                      </tr>
                    ) : books.length > 0 ? (
                      books.map((book, idx) => (
                        <tr key={book._id}>
                          <td>{(page - 1) * limit + idx + 1}</td>
                          <td>
                            {book.coverImage ? (
                              <img
                                src={book.coverImage}
                                alt={book.title}
                                style={{ width: "40px", height: "50px" }}
                              />
                            ) : (
                              "—"
                            )}
                          </td>
                          <td>
                            {book.title} <br />
                            <span className="text-muted">
                              Id: {book.bookId}
                            </span>
                          </td>
                          <td>{book.bookLanguage}</td>
                          <td>{book.totalPages}</td>
                          <td>{book.category}</td>
                          <td>{book.subcategory}</td>
                          <td>
                            ₹{book.ebookSalePrice}{" "}
                            <del className="text-danger">{book.ebookPrice}</del>
                          </td>
                          <td>
                            ₹{book.hardCopySalePrice}{" "}
                            <del className="text-danger">
                              {book.hardCopyPrice}
                            </del>
                          </td>
                          <td>
                            {/* <span
                              className="bg-success text-sm p-1 color-white cursor-pointer me-1"
                              onClick={() => handleView(book._id)}
                            >
                              <i className="far fa-eye"></i>
                            </span> */}
                            <span
                              className="bg-one text-sm p-1 color-white cursor-pointer me-1"
                              onClick={() => handleEdit(book._id)}
                            >
                              <i className="far fa-edit"></i>
                            </span>
                            <span
                              className="bg-danger text-sm p-1 color-white cursor-pointer me-1"
                              onClick={() => handleDelete(book._id)}
                            >
                              <i className="fas fa-trash-alt"></i>
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="text-center">
                          No books found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <span className={`btn-one bg-one text-sm color-white cursor-pointer ${page === 1 ? "disabled bg-secondary" : ""}`} onClick={() => {if (page > 1) setPage(page - 1);}}>
                    ← Prev
                  </span>

                  <span className="text-muted">
                    Page {page} of {totalPages}
                  </span>

                  <span className={`btn-one bg-one text-sm color-white cursor-pointer ${ page === totalPages ? "disabled bg-secondary" : ""}`} onClick={() => {if (page < totalPages) setPage(page + 1);}}>
                    Next →
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Books;
