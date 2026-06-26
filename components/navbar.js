import { auth, signOut } from "@/auth"

export default async function Navbar() {
  const session = await auth()
  const isDonor = session?.user?.role === "donor"

  return (
    <nav style={styles.navbar}>
      <div style={styles.navContainer}>
        {/* Logo / App Name */}
        <a href="/" style={styles.logo}>
          Nourish<span style={styles.logoAccent}>Net.</span>
        </a>

        {/* Links Navigation */}
        <div style={styles.linksContainer}>
          {session ? (
            <>
              <a href="/dashboard" style={styles.link}>Dashboard</a>
              
              {/* Contextual Link: Only show to Donors */}
              {isDonor && (
                <a href="/donations/create" style={styles.createDonationButton}>
                  + Donate Food
                </a>
              )}

              <span style={styles.userInfo}>
                Hi, <strong>{session.user?.name || "User"}</strong>
              </span>
              
              {/* Sign Out Server Action Form */}
              <form
                action={async () => {
                  "use server"
                  await signOut({ redirectTo: "/login" })
                }}
                style={{ display: "inline" }}
              >
                <button type="submit" style={styles.signOutButton}>
                  Sign Out
                </button>
              </form>
            </>
          ) : (
            <>
              <a href="/login" style={styles.link}>Log In</a>
              <a href="/signup" style={styles.signUpButton}>
                Get Started
              </a>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

const styles = {
  navbar: {
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    padding: "0.85rem 2rem",
    position: "sticky",
    top: 0,
    zIndex: 100,
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  navContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  logo: {
    fontSize: "1.35rem",
    fontWeight: "700",
    color: "#0f172a",
    textDecoration: "none",
    letterSpacing: "-0.025em",
  },
  logoAccent: {
    color: "#2563eb",
  },
  linksContainer: {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem",
  },
  link: {
    fontSize: "0.95rem",
    fontWeight: "500",
    color: "#475569",
    textDecoration: "none",
    transition: "color 0.2s",
  },
  userInfo: {
    fontSize: "0.9rem",
    color: "#64748b",
    borderLeft: "1px solid #cbd5e1",
    paddingLeft: "1rem",
  },
  signOutButton: {
    padding: "0.5rem 1rem",
    backgroundColor: "#f1f5f9",
    color: "#0f172a",
    fontSize: "0.9rem",
    fontWeight: "600",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background-color 0.2s",
  },
  signUpButton: {
    padding: "0.5rem 1rem",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontSize: "0.9rem",
    fontWeight: "600",
    textDecoration: "none",
    borderRadius: "6px",
    transition: "background-color 0.2s",
  },
}