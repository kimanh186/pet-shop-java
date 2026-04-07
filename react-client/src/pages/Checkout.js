import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import UserService from "../services/UserService";
import AddressService from "../services/AddressService";

export default function Checkout() {
  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "" });
  const [showAddressList, setShowAddressList] = useState(false); // hiển thị danh sách địa chỉ
  const navigate = useNavigate();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(saved);

    const username = localStorage.getItem("username");
    if (!username) return;

    // Lấy profile user
    UserService.getProfile(username)
      .then(user => {
        setForm(f => ({ ...f, name: user.name || f.name, phone: user.phone || f.phone }));
      });

    // Lấy danh sách địa chỉ
    AddressService.getAddresses(username)
      .then(list => {
        setAddresses(list);
        const defaultAddress = list.find(a => a.defaultAddress);
        if (defaultAddress) {
          setForm(f => ({
            ...f,
            name: defaultAddress.receiverName,
            phone: defaultAddress.phone,
            address: defaultAddress.addressLine,
            note: defaultAddress.note || ""
          }));
        }
      })
      .catch(err => console.error("Lỗi lấy địa chỉ:", err));
  }, []);

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  const handleSelectAddress = (addr) => {
    setForm({
      name: addr.receiverName,
      phone: addr.phone,
      address: addr.addressLine,
      note: addr.note || ""
    });
    setShowAddressList(false);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }
    if (cart.length === 0) {
      alert("Giỏ hàng trống!");
      return;
    }

    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shippingFee = 30000;
    const totalAmount = subtotal + shippingFee;

    const orderData = {
      userId: 1,
      name: form.name,
      email: "example@gmail.com",
      phone: form.phone,
      address: form.address,
      subtotal,
      shippingFee,
      total: totalAmount,
      items: cart.map(i => ({ productId: i.id, quantity: i.qty, price: i.price })),
    };

    try {
      await axios.post("http://localhost:8080/api/orders/create", orderData);
      alert("Đặt hàng thành công!");
      localStorage.removeItem("cart");
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra khi đặt hàng!");
    }
  }

  if (cart.length === 0) return <div className="section"><h2>Giỏ hàng trống</h2></div>;

  return (
    <div className="section">
      <h2>Thanh toán</h2>
      <div className="checkout-container">

        {/* Form thanh toán */}
        <form className="checkout-form" onSubmit={handleSubmit}>
          <label>Họ tên:
            <input type="text" name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>Số điện thoại:
            <input type="text" name="phone" value={form.phone} onChange={handleChange} required />
          </label>
          <label>Địa chỉ:
            <input type="text" name="address" value={form.address} onChange={handleChange} required />
          </label>
          <label>Ghi chú:
            <textarea name="note" value={form.note} onChange={handleChange} rows="3" />
          </label>

          {/* Nút đổi địa chỉ */}
          <button type="button" onClick={() => setShowAddressList(!showAddressList)} className="btn">
            {showAddressList ? "Đóng danh sách địa chỉ" : "Đổi địa chỉ"}
          </button>

          {showAddressList && (
            <div className="address-list">
              {addresses.map(addr => (
                <div key={addr.id} className="address-card" onClick={() => handleSelectAddress(addr)}>
                  {addr.defaultAddress && <span className="default">Mặc định</span>}
                  <p><b>{addr.receiverName}</b></p>
                  <p>{addr.phone}</p>
                  <p>{addr.addressLine}</p>
                  {addr.note && <p>Ghi chú: {addr.note}</p>}
                </div>
              ))}
            </div>
          )}

          <button type="submit" className="btn">Xác nhận đặt hàng</button>
        </form>

        {/* Tổng đơn hàng */}
        <div className="checkout-summary">
          <h3>Đơn hàng của bạn</h3>
          <table>
            <tbody>
              {cart.map(i => (
                <tr key={i.id}>
                  <td>{i.name}</td>
                  <td>{i.qty} × {Number(i.price).toLocaleString()}₫</td>
                  <td><strong>{Number(i.qty * i.price).toLocaleString()}₫</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
          <h4>Tổng cộng: {Number(total).toLocaleString()}₫</h4>
        </div>
      </div>
    </div>
  );
}
