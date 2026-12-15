import React from "react";
import { Link } from "react-router";

const BrandHeader: React.FC = () => (
  <header className="brand">
    <Link to="/">
      <img className="logo" src="logo-light.webp" alt="RE MOVE" />
    </Link>
    <div className="tagline" lang="he" dir="rtl">
      כוח · סיבולת · שיקום
    </div>
  </header>
);

export default BrandHeader;
