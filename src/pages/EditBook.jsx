import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API from '../utils/axios';
import { getAuthToken } from '../utils/getAuthToken';
import { decodeToken } from '../utils/decodeToken';
import Swal from 'sweetalert2';
const EditBook = () => {
    const { bookId } = useParams();
  const authToken = getAuthToken();
  const userData = decodeToken(authToken);
  const adminId = userData.adminId



  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
    const [form, setForm] = useState({
    title: "",
    author: "",
    category: "",
    subcategory: "",
    ebookPrice: "",
    ebookSalePrice: "",
    ebookDiscount: "",
    hardCopyPrice: "",
    hardCopySalePrice: "",
    hardCopyDiscount: "",
    bookLanguage: "",
    defaultRatings: "",
    defaultRatingUser: "",
    coverImage: "",
    bookUrl: "",
     totalPages:"",
    description: "",
    createdBy: adminId
  });
  const [errors, setErrors] = useState({});
  const [bookData, setBookdata]=useState()


 useEffect(() => {
  const fetchBook = async () => {
    try {
      const res = await API.get(`/books/${bookId}`);
      const book = res.data.book;
      console.log(book);

      setBookdata(book || []);
      setForm({
        title: book.title || "",
        author: book.author || "",
        category: book.category || "",
        subcategory: book.subcategory || "",
        ebookPrice: book.ebookPrice || "",
        ebookSalePrice: book.ebookSalePrice || "",
        ebookDiscount: book.ebookDiscount || "",
        hardCopyPrice: book.hardCopyPrice || "",
        hardCopySalePrice: book.hardCopySalePrice || "",
        hardCopyDiscount: book.hardCopyDiscount || "",
        bookLanguage: book.bookLanguage || "",
        defaultRatings: book.defaultRatings || "",
        defaultRatingUser: book.defaultRatingUser || "",
        coverImage: book.coverImage || "",
        bookUrl: book.bookUrl || "",
        totalPages: book.totalPages || "",
        description: book.description || "",
        createdBy: adminId
      });

      // 👇 ADD THIS BLOCK:
      if (book.category) {
        const res2 = await API.get(`/books/category/${book.category}`);
        setSubcategories(res2.data.data?.subcategories || []);
      }

    } catch (err) {
      console.error("Error fetching book details", err);
    }
  };

  fetchBook();
}, [bookId, adminId]);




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

  // Fetch subcategories based on category
  const handleCategoryChange = async (e) => {
    const categoryId = e.target.value;
    setForm({ ...form, category: categoryId, subcategory: "" });
    setErrors({ ...errors, category: "" });

    if (!categoryId) {
      setSubcategories([]);
      return;
    }
    try {
      const res = await API.get(`/books/category/${categoryId}`);
      setSubcategories(res.data.data?.subcategories || []);
    } catch (err) {
      console.error("Error fetching subcategories", err);
      setSubcategories([]);
    }
  };

  // Handle input changes + validation hide
  const handleChange = (e) => {
    const { name, value } = e.target;
    let updatedForm = { ...form, [name]: value };
    let updatedErrors = { ...errors, [name]: "" };

    // Auto calculate discounts
    if (name === "ebookPrice" || name === "ebookSalePrice") {
      const price = name === "ebookPrice" ? value : form.ebookPrice;
      const sale = name === "ebookSalePrice" ? value : form.ebookSalePrice;
      if (price && sale && parseFloat(price) > 0) {
        const discount = (((price - sale) / price) * 100).toFixed(2);
        updatedForm.ebookDiscount = discount;
      }
    }
    if (name === "hardCopyPrice" || name === "hardCopySalePrice") {
      const price = name === "hardCopyPrice" ? value : form.hardCopyPrice;
      const sale = name === "hardCopySalePrice" ? value : form.hardCopySalePrice;
      if (price && sale && parseFloat(price) > 0) {
        const discount = (((price - sale) / price) * 100).toFixed(2);
        updatedForm.hardCopyDiscount = discount;
      }
    }

    setForm(updatedForm);
    setErrors(updatedErrors);
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Required fields check
    const requiredFields = [
      "title", "category", "subcategory", "ebookPrice", "ebookSalePrice", "ebookDiscount",
       "bookLanguage", "coverImage", "bookUrl", "totalPages"
    ];
    const newErrors = {};
    requiredFields.forEach(field => {
      if (!form[field]) newErrors[field] = `${field} is required`;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      ...form,
      ebookPrice: Number(form.ebookPrice),
      ebookSalePrice: Number(form.ebookSalePrice),
      ebookDiscount: Number(form.ebookDiscount),
      hardCopyPrice: Number(form.hardCopyPrice),
      hardCopySalePrice: Number(form.hardCopySalePrice),
      hardCopyDiscount: Number(form.hardCopyDiscount),
       totalPages: Number(form.totalPages),
      defaultRatings: Number(form.defaultRatings),
      defaultRatingUser: Number(form.defaultRatingUser)
    };


    try {
      const res = await API.put(`/books/${bookId}`, payload);
      if (res.data.status) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: res.data.message || 'Book Update successfully',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
          customClass: { popup: 'custom-toast' },
        }).then(() => {
          // navigate("/books");
        });
      }

    } catch (err) {
      console.error(err);

      if (err) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: err.response?.data?.message,
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
          customClass: { popup: 'custom-toast' },
        });
      }
    }
  };

  return (
    <div className="wrap-content" id="content">
      <div className="container-fluid">
        <Link to="/books" className="backBtn">
          <i className="fas fa-long-arrow-alt-left"></i>
        </Link>
        <section>
          <div className="row g-2">
            <div className="col-12 col-md-8">
              <div className="future-card p-3">
                <h4 className="text-lg mb-3">Add New Book</h4>
                <form onSubmit={handleSubmit}>
                  <div className="row g-2">

                    {/* Title */}
                    <div className="col-12 col-md-12 form-group">
                      <input type="text" className="form-control" name="title"
                        value={form.title} onChange={handleChange} />
                      <label className="form-label">Book Title</label>
                      {errors.title && <p className="text-danger text-sm">{errors.title}</p>}
                    </div>

                    {/* Author */}
                    <div className="col-12 col-md-4 form-group">
                      <input type="text" className="form-control" name="author"
                        value={form.author} onChange={handleChange} />
                      <label className="form-label">Author</label>
                    </div>

                    {/* Category */}
                    <div className="col-12 col-md-4 form-group">
                      <select className="form-select" name="category"
                        value={form.category} onChange={handleCategoryChange}>
                        <option value="">Select</option>
                        {categories.map(cat => (
                          <option key={cat._id} value={cat.category_name}>{cat.category_name}</option>
                        ))}
                      </select>
                      <label className="form-label">Category Name</label>
                      {errors.category && <p className="text-danger text-sm">{errors.category}</p>}
                    </div>

                    {/* SubCategory */}
                    <div className="col-12 col-md-4 form-group">
                      <select className="form-select" name="subcategory"
                        value={form.subcategory}
                        onChange={handleChange}
                        disabled={!form.category}>
                        <option value="">Select</option>
                        {subcategories.map((sub, idx) => (
                          <option key={idx} value={sub.name}>{sub.name}</option>
                        ))}
                      </select>
                      <label className="form-label">SubCategory</label>
                      {errors.subcategory && <p className="text-danger text-sm">{errors.subcategory}</p>}
                    </div>

                    {/* ebookPrice */}
                    <div className="col-12 col-md-4 form-group">
                      <input type="number" className="form-control" name="ebookPrice"
                        value={form.ebookPrice} onChange={handleChange} />
                      <label className="form-label">ebookPrice</label>
                      {errors.ebookPrice && <p className="text-danger text-sm">{errors.ebookPrice}</p>}
                    </div>

                    {/* ebookSalePrice */}
                    <div className="col-12 col-md-4 form-group">
                      <input type="number" className="form-control" name="ebookSalePrice"
                        value={form.ebookSalePrice} onChange={handleChange} />
                      <label className="form-label">ebookSalePrice</label>
                      {errors.ebookSalePrice && <p className="text-danger text-sm">{errors.ebookSalePrice}</p>}
                    </div>

                    {/* ebookDiscount */}
                    <div className="col-12 col-md-4 form-group">
                      <input type="text" className="form-control" name="ebookDiscount"
                        value={form.ebookDiscount} readOnly />
                      <label className="form-label">ebookDiscount (%)</label>
                      {errors.ebookDiscount && <p className="text-danger text-sm">{errors.ebookDiscount}</p>}
                    </div>

                    {/* hardCopyPrice */}
                    <div className="col-12 col-md-4 form-group">
                      <input type="number" className="form-control" name="hardCopyPrice"
                        value={form.hardCopyPrice} onChange={handleChange} />
                      <label className="form-label">hardCopyPrice</label>
                      {errors.hardCopyPrice && <p className="text-danger text-sm">{errors.hardCopyPrice}</p>}
                    </div>

                    {/* hardCopySalePrice */}
                    <div className="col-12 col-md-4 form-group">
                      <input type="number" className="form-control" name="hardCopySalePrice"
                        value={form.hardCopySalePrice} onChange={handleChange} />
                      <label className="form-label">hardCopySalePrice</label>
                      {errors.hardCopySalePrice && <p className="text-danger text-sm">{errors.hardCopySalePrice}</p>}
                    </div>

                    {/* hardCopyDiscount */}
                    <div className="col-12 col-md-4 form-group">
                      <input type="text" className="form-control" name="hardCopyDiscount"
                        value={form.hardCopyDiscount} readOnly />
                      <label className="form-label">hardCopyDiscount (%)</label>
                      {errors.hardCopyDiscount && <p className="text-danger text-sm">{errors.hardCopyDiscount}</p>}
                    </div>

                    {/* Language */}
                    <div className="col-12 col-md-4 form-group">
                      <select className="form-select" name="bookLanguage"
                        value={form.bookLanguage} onChange={handleChange}>
                        <option value="" hidden>Choose...</option>
                        <option value="en">English</option>
                        <option value="hi">Hindi</option>
                        <option value="bn">Bengali</option>
                        <option value="mr">Marathi</option>
                        <option value="pr">Punjabi</option>
                        <option value="gu">Gujarati</option>
                        <option value="or">Oriya</option>
                        <option value="ta">Tamil</option>
                        <option value="te">Telugu</option>
                        <option value="kr">Kannada</option>
                      </select>
                      <label className="form-label">Language</label>
                      {errors.bookLanguage && <p className="text-danger text-sm">{errors.bookLanguage}</p>}
                    </div>

                    {/* Ratings */}
                    <div className="col-12 col-md-4 form-group">
                      <input type="text" className="form-control" name="defaultRatings"
                        value={form.defaultRatings} onChange={handleChange} />
                      <label className="form-label">defaultRatings</label>
                    </div>

                    <div className="col-12 col-md-4 form-group">
                      <input type="text" className="form-control" name="defaultRatingUser"
                        value={form.defaultRatingUser} onChange={handleChange} />
                      <label className="form-label">defaultRatingUser</label>
                    </div>

                    {/* coverImage */}
                    <div className="col-12 col-md-6 form-group">
                      <input type="text" className="form-control" name="coverImage"
                        value={form.coverImage} onChange={handleChange} />
                      <label className="form-label">coverImage</label>
                      {errors.coverImage && <p className="text-danger text-sm">{errors.coverImage}</p>}
                    </div>

                    {/* bookUrl */}
                    <div className="col-12 col-md-3 form-group">
                      <input type="text" className="form-control" name="bookUrl"
                        value={form.bookUrl} onChange={handleChange} />
                      <label className="form-label">bookUrl</label>
                      {errors.bookUrl && <p className="text-danger text-sm">{errors.bookUrl}</p>}
                    </div>

                     {/* totalPages */}
                    <div className="col-12 col-md-3 form-group">
                      <input type="number" className="form-control" name="totalPages"
                        value={form.totalPages} onChange={handleChange}/>
                      <label className="form-label">Total Pages</label>
                      {errors.totalPages && <p className="text-danger text-sm">{errors.totalPages}</p>}
                    </div>

                    {/* description */}
                    <div className="col-12 form-group">
                      <textarea className="form-control" name="description"
                        value={form.description} onChange={handleChange} />
                      <label>Description</label>
                    </div>

                    {/* Submit */}
                    <div className="col-12">
                      <button type="submit" className="defaltBtn">
                        <span>Update Book</span>
                      </button>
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
};

export default EditBook;
