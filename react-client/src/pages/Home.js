import Banner from "../components/Banner";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductService from "../services/ProductService";
import ProductCard from "../components/ProductCard";
import "../styles2.css";

export default function Home() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    ProductService.getAll({ size: 8 })
      .then((data) => {
        console.log("Sản phẩm từ API:", data);
        setFeatured(data);
      })
      .catch((err) => console.error("Lỗi khi tải sản phẩm:", err));
  }, []);

  return (
    <div className="home-container">
      <Banner />
      <section className="container mx-auto mt-10 mb-16 px-4">
        <div className="flex justify-between items-center border-b border-gray-300 pb-2 mb-6">
          <h2 className="product-price-detail">
            Sản phẩm nổi bật
          </h2>

        </div>

        <div className="product-grid">  
          {featured.map((p) => (
          <div key={p.id} className="flex justify-center">
            <ProductCard product={p} />
          </div>
        ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <Link to="/shop" className="btn">Xem tất cả sản phẩm</Link>
        </div>
      </section>
    </div>
  );
}
