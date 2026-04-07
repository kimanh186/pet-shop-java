import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ProductService from "../services/ProductService";
import "../styles.css";
import BrandService from "../services/BrandService";
import ReviewService from "../services/ReviewService";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [review, setReview] = useState({
    name: localStorage.getItem("username") || "",
    rating: 5,
    comment: ""
  });
  const [brandName, setBrandName] = useState("");
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await ProductService.getById(id);
        setProduct(data);

        const resBrands = await BrandService.getAll();
        const brands = resBrands.data || resBrands;
        const brand = brands.find((b) => Number(b.id) === Number(data.brandId));
        setBrandName(brand ? brand.name || brand.title : "Không rõ");
        const resReviews = await ReviewService.getByProduct(id);
        setReviews(resReviews.data || []);
      } catch (err) {
        console.error("Lỗi khi tải sản phẩm:", err);
      }
    };
    fetchData();
  }, [id]);


  function addToCart() {
    if (!product) return;
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const item = cart.find((i) => i.id === product.id);
    if (item) item.qty += 1;
    else
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        qty: 1,
        image: product.image || "/placeholder.png",
      });
    localStorage.setItem("cart", JSON.stringify(cart));
    navigate("/cart");
  }
  async function submitReview(e) {
    e.preventDefault();
    if (!review.name.trim() || !review.comment.trim())
      return alert("Vui lòng nhập đầy đủ thông tin!");

    try {
      await ReviewService.add({
        productId: id,
        name: review.name,
        rating: review.rating,
        comment: review.comment,
      });

      const resReviews = await ReviewService.getByProduct(id);
      setReviews(resReviews.data || []);
      setReview({ name: "", rating: 5, comment: "" });
    } catch (err) {
      console.error("Lỗi khi gửi đánh giá:", err);
      alert("Không thể gửi đánh giá. Vui lòng thử lại!");
    }
  }

  if (!product) return <div className="container">Đang tải...</div>;

  return (
    <div className="product-detail container vertical">
      <div className="detail-image">
        <img
          src={
            product.image
              ? `http://localhost:8080${product.image}`
              : "/placeholder.png"
          }
          alt={product.name}
        />
      </div>

      <div className="detail-info">
        <h1 className="product-title">{product.name}</h1>
        <p className="product-category">
          <strong>Thương hiệu:</strong> {brandName}
        </p>

        <p className="product-price-detail">
          {Number(product.price).toLocaleString()}₫
        </p>

        <div className="qty-control">
          <button onClick={() => setProduct({ ...product, qty: Math.max(1, (product.qty || 1) - 1) })}>−</button>
          <span>{product.qty || 1}</span>
          <button onClick={() => setProduct({ ...product, qty: (product.qty || 1) + 1 })}>＋</button>
        </div>

        <div className="actions">
          <button
            className="btn big-btn"
            onClick={() => {
              const cart = JSON.parse(localStorage.getItem("cart") || "[]");
              const existing = cart.find((i) => i.id === product.id);
              if (existing) existing.qty += product.qty || 1;
              else
                cart.push({
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  qty: product.qty || 1,
                  image: product.image || "/placeholder.png",
                });
              localStorage.setItem("cart", JSON.stringify(cart));
              navigate("/cart");
            }}
          >
            Thêm vào giỏ
          </button>
          <button className="btn-ghost" onClick={() => navigate(-1)}>
            ← Quay lại
          </button>
        </div>

        <div className="shipping-info">
          <img className="truck-icon" src="/images/truck.png" alt="Truck" />
          <div>
            <strong>Miễn phí vận chuyển</strong>
            <p>Tối đa 30K cho đơn hàng từ 500K</p>
            <p>Hỏa tốc 4h trong nội thành HCM</p>
          </div>
        </div>


        <div className="product-desc">
          <h3>Mô tả sản phẩm</h3>
          <p>{product.description || "Không có mô tả."}</p>
        </div>

        <div className="product-reviews">
          <h3>Đánh giá sản phẩm</h3>
          <form onSubmit={submitReview} className="review-form">
            {!localStorage.getItem("username") && (
              <input
                type="text"
                placeholder="Tên của bạn"
                value={review.name}
                onChange={(e) => setReview({ ...review, name: e.target.value })}
                required
              />
            )}

            <select
              value={review.rating}
              onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} ⭐
                </option>
              ))}
            </select>

            <textarea
              placeholder="Nhập nội dung đánh giá..."
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              required
            ></textarea>

            <button type="submit" className="btn">
              Gửi đánh giá
            </button>
          </form>


          <div className="review-list">
            {reviews.length === 0 ? (
              <p>Chưa có đánh giá nào.</p>
            ) : (
              reviews.map((r, i) => (
                <div key={i} className="review-item">
                  <strong>{r.name}</strong> — <span>{r.rating} ⭐</span>
                  <p>{r.comment}</p>
                  <small>{r.date}</small>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}