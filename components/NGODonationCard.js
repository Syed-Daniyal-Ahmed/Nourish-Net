'use client';

export default function NGODonationCard({ donation, statusColors }) {
  const handleAccept = async () => {
    try {
      const res = await fetch("/api/donations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ donationId: donation._id }),
      })

      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Failed to accept donation")
        return
      }

      alert("Donation accepted successfully! Redirecting...")
      window.location.reload()
    } catch (err) {
      alert("Error: " + err.message)
    }
  }

  return (
    <div
      style={{
        backgroundColor: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: "8px",
        padding: "1.5rem",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1rem" }}>
        <div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: "bold", marginBottom: "0.5rem" }}>
            {donation.foodDetails}
          </h3>
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
            <strong>From:</strong> {donation.donor?.name} ({donation.donor?.email})
          </p>
        </div>
        <div
          style={{
            backgroundColor: statusColors[donation.status],
            color: "#fff",
            padding: "0.5rem 1rem",
            borderRadius: "20px",
            fontSize: "0.85rem",
            fontWeight: "600",
          }}
        >
          {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
            Quantity
          </p>
          <p style={{ fontWeight: "500" }}>{donation.quantity}</p>
        </div>
        <div>
          <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
            Pickup Address
          </p>
          <p style={{ fontWeight: "500" }}>{donation.pickupAddress}</p>
        </div>
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
          Preferred Pickup Time
        </p>
        <p style={{ fontWeight: "500" }}>
          {new Date(donation.pickupTime).toLocaleString()}
        </p>
      </div>

      <button
        onClick={handleAccept}
        style={{
          backgroundColor: "#10b981",
          color: "#fff",
          padding: "0.75rem 1.5rem",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
          fontWeight: "600",
          fontSize: "0.95rem",
          width: "100%",
          transition: "background-color 0.2s",
        }}
        onMouseOver={(e) => (e.target.style.backgroundColor = "#059669")}
        onMouseOut={(e) => (e.target.style.backgroundColor = "#10b981")}
      >
        Accept Donation
      </button>
    </div>
  )
}
