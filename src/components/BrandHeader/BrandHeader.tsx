import React from "react";

const BrandHeader: React.FC = () => (
  <header className="brand">
    <a href="#/">
      <img className="logo" src="logo-light.webp" alt="RE MOVE" />
    </a>
    <div className="tagline" lang="he" dir="rtl">
      כוח · סיבולת · שיקום
    </div>
  </header>
);

export default BrandHeader;
