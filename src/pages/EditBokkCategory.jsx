import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API from "../utils/axios";

function EditBookCategory() {
  const { categoryId } = useParams(); // get category ID from URL
  const navigate = useNavigate();

  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [subcategories, setSubcategories] = useState([{ name: "", description: "", isNew: true }]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  // Fetch existing category data
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await API.get(`/books/category/all`);
        const category = res.data.data.find(cat => cat._id === categoryId);
        if (category) {
          setCategoryName(category.category_name);
          setDescription(category.description || "");
          // Mark existing subcategories as not removable
          const existingSubs = category.subcategories.map(sub => ({ ...sub, isNew: false }));
          setSubcategories(existingSubs.length ? existingSubs : [{ name: "", description: "", isNew: true }]);
        } else {
          setMessage("Category not found");
          setIsError(true);
        }
      } catch (err) {
        setMessage(err.response?.data?.message || "Error fetching category");
        setIsError(true);
      }
    };
    fetchCategory();
  }, [categoryId]);

  // Add subcategory field
  const addSubcategoryField = () => {
    setSubcategories([...subcategories, { name: "", description: "", isNew: true }]);
  };

  // Update subcategory field
  const handleSubcategoryChange = (index, field, value) => {
    const newSubs = [...subcategories];
    newSubs[index][field] = value;
    setSubcategories(newSubs);
  };

  // Remove newly added subcategory
  const handleRemoveSubcategory = (index) => {
    const newSubs = [...subcategories];
    newSubs.splice(index, 1);
    setSubcategories(newSubs);
  };

  // Delete existing subcategory from DB
const handleDeleteExistingSubcategory = async (subId) => {
  if (!window.confirm("Are you sure you want to delete this subcategory?")) return;

  try {
    const res = await API.delete(`/books/category/${categoryId}/subcategory/${subId}`);
    // Update local state
    setSubcategories(res.data.data.subcategories.map(sub => ({ ...sub, isNew: false })));
    setMessage(res.data.message);
    setIsError(false);

     setTimeout(() => {
        setMessage("");
      }, 2000);
  } catch (err) {
    setMessage(err.response?.data?.message || "Error deleting subcategory");
    setIsError(true);
  }
};


  // Submit updated data
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put(`/books/category/${categoryId}`, {
        category_name: categoryName,
        description,
        subcategories
      });
      setMessage(res.data.message);
      setIsError(false);

      // Redirect after 3 seconds
      setTimeout(() => {
        navigate("/books/category");
      }, 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error updating category");
      setIsError(true);
    }
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/books/category" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="row g-2 d-flex justify-content-between">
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
                      {subcategories.map((sub, index) => (
                        <div key={index} className="row mt-3 g-1 items-center">
                          <div className="col-12 col-md-4 form-group">
                            <input
                              type="text"
                              className="form-control"
                              value={sub.name}
                              onChange={(e) => handleSubcategoryChange(index, "name", e.target.value)}
                              required={!sub.isNew ? true : false} // existing required, new optional
                            />
                            <label className="form-label">Sub-Category Name</label>
                          </div>
                          <div className="col-12 col-md-7 form-group">
                            <input
                              type="text"
                              className="form-control"
                              value={sub.description}
                              onChange={(e) => handleSubcategoryChange(index, "description", e.target.value)}
                            />
                            <label className="form-label">Description</label>
                          </div>
                         <div className="col-12 col-md-1 form-group text-end">
  {sub.isNew ? (
    <button
      type="button"
      className="btn btn-sm btn-danger"
      onClick={() => handleRemoveSubcategory(index)}
    >
      &times;
    </button>
  ) : (
    <button
      type="button"
      className="btn btn-sm btn-danger"
      onClick={() => handleDeleteExistingSubcategory(sub._id)}
    >
      &times;
    </button>
  )}
</div>

                        </div>
                      ))}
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
                        <span>Update Category</span>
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
          </div>
        </section>
      </div>
    </div>
  );
}

export default EditBookCategory;
