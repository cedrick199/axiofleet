import React from "react";
import { Link } from "react-router-dom";
import "./NavBar.css";
import logoA_axiofleet from "../public/logoA_axiofleet.png";

export default function Logo() {
  return (
    <div className="logo-container">
      <Link to="/">
        <img
          src={logoA_axiofleet}
          alt="Logo Axiofleet"
          className="logo-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/150x50?text=Logo";
          }}
        />
      </Link>
    </div>
  );
}
