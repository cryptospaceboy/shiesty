import React, { useState } from "react";
import "./RoleCardGenerator.css";

export default function RoleCardGenerator() {
  const [step, setStep] = useState(1);
  const [amountToSend, setAmountToSend] = useState(0);
  const [txHash, setTxHash] = useState("");
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [username, setUsername] = useState("");
  const [photo, setPhoto] = useState(null);

  const generateRandomAmount = () => {
    const amount = (Math.random() * 4 + 1).toFixed(2); 
    setAmountToSend(amount);
    setStep(2);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) setPhoto(URL.createObjectURL(file));
  };

  const checkTransaction = async () => {
    if (!txHash || txHash.length !== 88) {
      alert("❗️ Invalid transaction hash. Please check and try again.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("https://shiesty-backend.vercel.app/verify-tx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txHash }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert("Error: " + (err.error || "Unknown error"));
        setLoading(false);
        return;
      }

      const data = await res.json();
      setResult(data);
      setRole(data.role);

      setStep(3);
    } catch (err) {
      console.error(err);
      alert("Error checking transaction. Please try again.");
    }

    setLoading(false);
  };

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case "vip": return "#FFD700";
      case "diamond": return "#00BFFF";
      case "holder": return "#FF8C00";
      case "fox": return "#FF4500";
      default: return "#FFFFFF";
    }
  };

  return (
    <div className="role-gen-container">
      <h2 className="main-title">SHIESTY HOLDER CARD GENERATOR</h2>

      {step === 1 && (
        <button onClick={generateRandomAmount} className="btn">
          Generate Amount to Send
        </button>
      )}

      {step === 2 && (
        <div className="step-box">
          <p>
            🚀 Please send exactly <b>{amountToSend}</b> SHIESTY tokens to your
            own wallet address.
          </p>
          <p>Then paste the transaction hash below:</p>
          <input
            type="text"
            placeholder="Enter transaction hash"
            value={txHash}
            onChange={(e) => setTxHash(e.target.value)}
            className="input"
          />
          <button onClick={checkTransaction} className="btn">
            Check Role
          </button>
          {loading && <p className="loading">Checking transaction...</p>}
        </div>
      )}

      {step === 3 && role && (
        <div className="step-box">
          <p>Your role: <b style={{ color: getRoleColor(role) }}>{role}</b></p>

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="input"
          />

          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="file"
          />

          <div className="card-wrapper">
            <div id="holder-card" className="holder-card">
              <h2 className="card-header">SHIESTY CARD</h2>
              <img src="/logo.png" alt="Token Logo" className="logo" />
              {photo && <img src={photo} alt="User" className="user-photo" />}
              <h3 className="username">{username}</h3>
              <p className="role" style={{ color: getRoleColor(role) }}>
                {role}
              </p>
              <p>Token Balance: {result?.tokenBalance || 0}</p>
            </div>
          </div>

          {/* Screenshot manually instead of download */}
          <p style={{ marginTop: "10px", fontSize: "0.9rem" }}>
            📸 Take a screenshot to flex your SHIESTY CARD</p>
        </div>
      )}
    </div>
  );
}