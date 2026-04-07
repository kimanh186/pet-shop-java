import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Favorites() {
  const [fav, setFav] = useState([]);
  useEffect(()=> setFav(JSON.parse(localStorage.getItem("favorites") || "[]")), []);

  function remove(id) {
    const f = fav.filter(x=>x.id !== id);
    setFav(f);
    localStorage.setItem("favorites", JSON.stringify(f));
  }

  if (!fav.length) return <div className="section"><h2>Chưa có sản phẩm yêu thích</h2></div>;

  return (
    <div className="section">
      <h2>Sản phẩm yêu thích</h2>
      <div className="product-grid">
        {fav.map(p => (
          <div key={p.id} className="card">
            <Link to={`/product/${p.id}`}><img src={p.image || "/placeholder.png"} alt={p.name} /></Link>
            <div className="card-body">
              <h4>{p.name}</h4>
              <div className="price">{Number(p.price).toLocaleString()}₫</div>
              <div className="card-actions">
                <Link className="btn" to={`/product/${p.id}`}>Xem</Link>
                <button className="btn-ghost" onClick={()=>remove(p.id)}>Xóa</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
