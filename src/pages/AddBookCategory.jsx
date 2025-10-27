import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/axios';

const AddBookCategory = () => {
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [subcategories, setSubcategories] = useState([{ name: "", description: "" }]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Fetch categories - reusable
  const fetchCategories = async () => {
    try {
      const res = await API.get("/books/category/all");
      setCategories(res.data.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || "Error fetching categories");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Add a new subcategory input
  const addSubcategoryField = () => {
    setSubcategories(prev => [...prev, { name: "", description: "" }]);
  };

  // Update subcategory values
  const handleSubcategoryChange = (index, field, value) => {
    const newSubs = [...subcategories];
    newSubs[index][field] = value;
    setSubcategories(newSubs);
  };

  // Remove a newly added blank subcategory row
  const handleRemoveSubcategory = (index) => {
    setSubcategories(prev => {
      const next = [...prev];
      next.splice(index, 1);
      // Always keep at least one empty row to preserve UX
      return next.length ? next : [{ name: "", description: "" }];
    });
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Filter out blank subcategories
      const filteredSubcategories = subcategories.filter(
        sub => sub.name.trim() !== ""
      );

      const res = await API.post("/books/category/new", {
        category_name: categoryName,
        description,
        subcategories: filteredSubcategories
      });

      setMessage(res.data.message);
      setIsError(false);
      setCategoryName("");
      setDescription("");
      setSubcategories([{ name: "", description: "" }]);

      // Hide success message after 3 seconds
      setTimeout(() => setMessage(""), 3000);

      // Refresh category list
      fetchCategories();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error occurred");
      setIsError(true);
    }
  };

  // Edit category
  const handleEdit = (catId) => {
    navigate(`/books/category/edit/${catId}`);
  };

  // Delete category
  const handleDelete = async (catId) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      const res = await API.delete(`/books/category/${catId}`);
      setMessage(res.data.message);
      setIsError(false);
      fetchCategories();
            setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error deleting category");
      setIsError(true);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-danger">{error}</p>;

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/books" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="row g-2 d-flex justify-content-between">

            {/* Add Category Form */}
            <div className="col-12 col-md-5">
              <div className="future-card p-3">
                <form onSubmit={handleSubmit}>
                  <div className="row g-2">

                    {/* Category Name */}
                    <div className="col-12 col-md-12 form-group">
                      <select
                        className="form-select"
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                      >
                        <option value="">Select</option>
                        <option value="Competitive Exams">Competitive Exams</option>
                        <option value="School & College">School & College</option>
                        <option value="Skill Development">Skill Development</option>
                        <option value="GK & Current Affairs">GK & Current Affairs</option>
                        <option value="Others">Others</option>
                      </select>
                      <label className="form-label">Category Name</label>
                    </div>

                    {/* Description */}
                    <div className="col-12 col-md-12 form-group">
                      <input
                        type="text"
                        className="form-control"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                      <label className="form-label">Description</label>
                    </div>

                    {/* Subcategories */}
                    <div className="col-12 col-md-12">
                      <p className="block mb-1 font-semibold">Subcategories</p>
                      {subcategories.map((sub, index) => {
                        const isBlank = !sub.name.trim() && !sub.description.trim();
                        return (
                          <div key={index} className="row mt-3 g-1">
                            <div className="col-12 col-md-4 form-group">
                              <input
                                type="text"
                                className="form-control"
                                value={sub.name}
                                onChange={(e) => handleSubcategoryChange(index, "name", e.target.value)}
                              />
                              <label className="form-label">Sub-Category Name</label>
                            </div>
                            <div className="col-12 col-md-8 form-group d-flex align-items-start">
                              <div className="flex-grow-1">
                                <input
                                  type="text"
                                  className="form-control"
                                  value={sub.description}
                                  onChange={(e) => handleSubcategoryChange(index, "description", e.target.value)}
                                />
                                <label className="form-label">Description</label>
                              </div>
                              {/* Remove button shows only when row is blank */}
                              {isBlank && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-danger ms-2"
                                  onClick={() => handleRemoveSubcategory(index)}
                                  title="Remove empty row"
                                >
                                  &times;
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-primary py-1 text-sm"
                          onClick={addSubcategoryField}
                        >
                          + Add subcategory
                        </button>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="col-12">
                      <button type="submit" className="defaltBtn">
                        <span>Add New Category</span>
                      </button>
                    </div>

                    {/* Message */}
                    <div className="mt-2">
                      {message && (
                        <p className={`text-sm ${isError ? "text-danger" : "text-success"}`}>
                          {message}
                        </p>
                      )}
                    </div>

                  </div>
                </form>
              </div>
            </div>

            {/* Categories Table */}
            <div className="col-12 col-md-6">
              <div className="table-responsive">
                <table className="table table-bordered table-striped table-sm text-sm">
                  <thead className="text-sm">
                    <tr>
                      <th>#</th>
                      <th>Category</th>
                      <th>Sub-Category</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {categories.map((cat, index) => (
                      <tr key={cat._id}>
                        <td>{index + 1}</td>
                        <td>{cat.category_name}</td>
                        <td>
                          <ul className="mb-0">
                            {cat.subcategories.map((sub, i) => (
                              <li key={i}>{sub.name}</li>
                            ))}
                          </ul>
                        </td>
                        <td>
                          <span
                            className="bg-primary text-sm p-1 px-2 text-white cursor-pointer me-1"
                            onClick={() => handleEdit(cat._id)}
                          >
                            <i className="far fa-edit"></i>
                          </span>
                          <span
                            className="bg-danger text-sm p-1 px-2 text-white cursor-pointer me-1"
                            onClick={() => handleDelete(cat._id)}
                          >
                            <i className="fas fa-trash-alt"></i>
                          </span>
                        </td>
                      </tr>
                    ))}
                    {categories.length === 0 && (
                      <tr>
                        <td colSpan="4" className="text-center">No categories found.</td>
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
  );
};

export default AddBookCategory;
