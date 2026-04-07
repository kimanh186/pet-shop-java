import { useEffect, useState } from "react";
import ProductService from "../services/ProductService";
import CategoryService from "../services/CategoryService";
import ProductCard from "../components/ProductCard";
import CategorySidebar from "../components/CategorySidebar";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catId, setCatId] = useState(null);
  const [query, setQuery] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // 🔹 Lấy danh mục và sản phẩm ban đầu
  useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

  // 🔹 Lấy danh mục
  const loadCategories = async () => {
    try {
      const res = await CategoryService.getAll();
      setCategories(res.data || []);
    } catch (err) {
      console.error("Lỗi khi tải danh mục:", err);
    }
  };

  // 🔹 Lấy sản phẩm
  const loadProducts = async () => {
  try {
    const data = await ProductService.getAll();
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data.content)
        ? data.content
        : [];
    setProducts(list);
  } catch (err) {
    console.error("Lỗi khi tải sản phẩm:", err);
  }
};

  // 🔹 Tìm kiếm và lọc
  const handleSearch = async () => {
    try {
      let data = await ProductService.getAll();
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data.content)
          ? data.content
          : [];

      let filtered = list;

      // Lọc theo tên
      if (query.trim()) {
        const nameLower = query.toLowerCase();
        filtered = filtered.filter((p) =>
          p.name.toLowerCase().includes(nameLower)
        );
      }

      // Lọc theo giá
      const min = Number(minPrice) || 0;
      const max = Number(maxPrice) || Infinity;
      filtered = filtered.filter((p) => p.price >= min && p.price <= max);

      // Lọc theo danh mục
      if (catId) {
        filtered = filtered.filter(
          (p) => Number(p.categoryId) === Number(catId)
        );
      }

      setProducts(filtered);
    } catch (err) {
      console.error("Lỗi khi tìm kiếm:", err);
    }
  };

  // 🔹 Reset bộ lọc
  const handleReset = () => {
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setCatId(null);
    loadProducts();
  };

  // 🔹 Tự lọc khi chọn danh mục
  useEffect(() => {
    handleSearch();
  }, [catId]);

  // 🔹 JSX giao diện
  return (
    <div className="shop-page">
      {/* Sidebar danh mục */}
      <CategorySidebar
        onSelect={setCatId}
        selected={catId}
        categories={categories}
      />

      {/* Khu vực chính */}
      <div className="shop-main">
        {/* Bộ lọc tìm kiếm */}
        <div className="filter-row">
          <input
            placeholder="Tìm theo tên..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <input
            type="number"
            placeholder="Giá từ"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
          <input
            type="number"
            placeholder="Giá đến"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
          <button className="btn" onClick={handleSearch}>
            Tìm kiếm
          </button>
          <button className="btn-ghost" onClick={handleReset}>
            Reset
          </button>
        </div>

        <div className="product-grid">
          {products.length === 0 ? (
            <div>Không có sản phẩm nào</div>
          ) : (
            products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAddFavorite={() => {
                  const fav = JSON.parse(localStorage.getItem("favorites") || "[]");
                  if (!fav.find((x) => x.id === p.id)) {
                    fav.push(p);
                    localStorage.setItem("favorites", JSON.stringify(fav));
                    alert("Đã thêm vào yêu thích!");
                  }
                }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
