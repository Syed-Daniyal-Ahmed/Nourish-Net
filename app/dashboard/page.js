// app/dashboard/page.js
import { auth } from "@/auth"
import Navbar from "@/components/navbar"
import NGODonationCard from "@/components/NGODonationCard"
import { redirect } from "next/navigation"
import { dbConnect } from "@/lib/db"
import Donation from "@/models/Donation"

export default async function DashboardPage() {
  const session = await auth()

  // If there is no session, protect the route manually by redirecting to login
  if (!session) {
    redirect("/login")
  }

  await dbConnect()

  let donations = []

  // Fetch donations based on user role
  if (session.user?.role === "donor") {
    // Donor: Fetch their own donations
    donations = await Donation.find({ donor: session.user.id })
      .populate("ngo", "name email")
      .sort({ createdAt: -1 })
      .lean()
  } else if (session.user?.role === "ngo") {
    // NGO: Fetch available donations and accepted by this NGO
    donations = await Donation.find({
      $or: [
        { status: "available", ngo: null },
        { ngo: session.user.id },
      ],
    })
      .populate("donor", "name email")
      .populate("ngo", "name email")
      .sort({ createdAt: -1 })
      .lean()
  }

  // Convert ObjectId to strings for JSON serialization
  const serializedDonations = donations.map((d) => ({
    ...d,
    _id: d._id.toString(),
    donor: d.donor ? { ...d.donor, _id: d.donor._id.toString() } : null,
    ngo: d.ngo ? { ...d.ngo, _id: d.ngo._id.toString() } : null,
  }))

  return (
    <div style={{ padding: "0.8rem" }}>
      <Navbar />

      {session.user?.role === "donor" ? (
        <DonorDashboard donations={serializedDonations} userEmail={session.user?.email} />
      ) : (
        <NGOFeed donations={serializedDonations} userId={session.user?.id} />
      )}
    </div>
  )
}

function DonorDashboard({ donations, userEmail }) {
  const statusColors = {
    available: "#fbbf24",
    accepted: "#60a5fa",
    collected: "#34d399",
    completed: "#10b981",
    cancelled: "#ef4444",
  }

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem" }}>
        My Donations
      </h1>
      <p style={{ color: "#64748b", marginBottom: "2rem" }}>
        Track all your food donations and their status
      </p>

      {donations.length === 0 ? (
        <div style={{ backgroundColor: "#f8fafc", padding: "2rem", borderRadius: "8px", textAlign: "center" }}>
          <p style={{ color: "#64748b", fontSize: "1.1rem" }}>
            You haven't posted any donations yet.{" "}
            <a href="/donations/create" style={{ color: "#2563eb", textDecoration: "none", fontWeight: "bold" }}>
              Start by creating one →
            </a>
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {donations.map((donation) => (
            <div
              key={donation._id}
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
                    <strong>Quantity:</strong> {donation.quantity}
                  </p>
                </div>
                <div
                  style={{
                    backgroundColor: statusColors[donation.status] || "#gray",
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

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                <div>
                  <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
                    Pickup Address
                  </p>
                  <p style={{ fontWeight: "500" }}>{donation.pickupAddress}</p>
                </div>
                <div>
                  <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
                    Pickup Time
                  </p>
                  <p style={{ fontWeight: "500" }}>
                    {new Date(donation.pickupTime).toLocaleString()}
                  </p>
                </div>
              </div>

              {donation.ngo && (
                <div style={{ backgroundColor: "#f0f9ff", padding: "1rem", borderRadius: "6px", marginBottom: "1rem" }}>
                  <p style={{ color: "#0369a1", fontSize: "0.9rem" }}>
                    <strong>Accepted by NGO:</strong> {donation.ngo.name}
                  </p>
                </div>
              )}

              <div style={{ display: "flex", gap: "0.5rem", fontSize: "0.85rem", color: "#64748b" }}>
                <span>
                  {donation.donorConfirmation ? "✓ Donor Confirmed" : "⚪ Awaiting Donor Confirmation"}
                </span>
                <span> | </span>
                <span>
                  {donation.ngoConfirmation ? "✓ NGO Confirmed" : "⚪ Awaiting NGO Confirmation"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function NGOFeed({ donations, userId }) {
  const statusColors = {
    available: "#fbbf24",
    accepted: "#60a5fa",
    collected: "#34d399",
    completed: "#10b981",
    cancelled: "#ef4444",
  }

  const availableDonations = donations.filter((d) => d.status === "available")
  const acceptedDonations = donations.filter((d) => d.ngo?._id === userId)

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem" }}>
        Available Food Feed
      </h1>
      <p style={{ color: "#64748b", marginBottom: "2rem" }}>
        Discover and accept food donations from our donor network
      </p>

      {availableDonations.length === 0 ? (
        <div style={{ backgroundColor: "#f8fafc", padding: "2rem", borderRadius: "8px", textAlign: "center" }}>
          <p style={{ color: "#64748b", fontSize: "1.1rem" }}>
            No available donations at the moment. Check back later!
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem", marginBottom: "3rem" }}>
          <h2 style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#334155" }}>
            Available Donations ({availableDonations.length})
          </h2>
          {availableDonations.map((donation) => (
            <NGODonationCard key={donation._id} donation={donation} statusColors={statusColors} />
          ))}
        </div>
      )}

      {acceptedDonations.length > 0 && (
        <div>
          <h2 style={{ fontSize: "1.3rem", fontWeight: "bold", color: "#334155", marginBottom: "1rem" }}>
            My Accepted Donations ({acceptedDonations.length})
          </h2>
          <div style={{ display: "grid", gap: "1rem" }}>
            {acceptedDonations.map((donation) => (
              <div
                key={donation._id}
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
                      <strong>From:</strong> {donation.donor?.name}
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

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
                      Quantity
                    </p>
                    <p style={{ fontWeight: "500" }}>{donation.quantity}</p>
                  </div>
                  <div>
                    <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
                      Pickup Time
                    </p>
                    <p style={{ fontWeight: "500" }}>
                      {new Date(donation.pickupTime).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}