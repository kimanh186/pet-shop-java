import React, { useEffect, useState } from "react";
import "../styles.css";

const images = [
  "/images/bann2.jpg",
  "/images/banner4.png",
  "/images/banner5.png",
];

export default function Banner() {
  const [current, setCurrent] = useState(0);

  // Tự động chuyển ảnh sau 4 giây
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Chuyển thủ công
  const nextSlide = () => setCurrent((current + 1) % images.length);
  const prevSlide = () => setCurrent((current - 1 + images.length) % images.length);

  return (
    <div className="banner-slider">
      <div
        className="banner-wrapper"
        style={{
          transform: `translateX(-${current * 100}%)`,
          transition: "transform 0.8s ease-in-out",
        }}
      >
        {images.map((img, index) => (
          <div
            key={index}
            className="banner-slide"
            style={{ backgroundImage: `url(${img})` }}
          ></div>
        ))}
      </div>
      <button className="banner-btn prev" onClick={prevSlide}>
        ❮
      </button>
      <button className="banner-btn next" onClick={nextSlide}>
        ❯
      </button>

      {/* Dấu chấm chỉ vị trí */}
      <div className="banner-dots">
        {images.map((_, index) => (
          <span
            key={index}
            className={`dot ${index === current ? "active" : ""}`}
            onClick={() => setCurrent(index)}
          ></span>
        ))}
      </div>
    </div>
  );
}
