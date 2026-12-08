import { useEffect, useState } from "react";
// Import your photo from assets
import vivekPhoto from "../assets/vivek.jpg";

const SPLASH_DURATION_MS = 10000;

export default function DeveloperSplash() {
  const [visible, setVisible] = useState(() => {
    return !sessionStorage.getItem("healsync_intro_seen");
  });
  const [closing, setClosing] = useState(false);
  const [imageError, setImageError] = useState(false);

  const dismissSplash = () => {
    setClosing(true);
    sessionStorage.setItem("healsync_intro_seen", "true");
    setTimeout(() => setVisible(false), 350);
  };

  useEffect(() => {
    if (!visible) return;

    // Wake up Render free-tier backend while user sees the splash
    const apiUrl = import.meta.env.VITE_API_URL;
    if (apiUrl) {
      fetch(`${apiUrl}/api/doctors`).catch(() => {});
    }

    const timer = setTimeout(dismissSplash, SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #022c22 0%, #065f46 55%, #047857 100%)",
        color: "#ffffff",
        padding: "24px",
        opacity: closing ? 0 : 1,
        transition: "opacity 0.35s ease",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <style>{`
        @keyframes splashProgress {
          from { width: 0%; }
          to { width: 100%; }
        }
        @keyframes splashPop {
          from { opacity: 0; transform: translateY(14px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      <div
        style={{
          maxWidth: "500px",
          width: "100%",
          background: "rgba(255, 255, 255, 0.08)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255, 255, 255, 0.18)",
          borderRadius: "20px",
          padding: "32px 28px",
          textAlign: "center",
          boxShadow: "0 24px 48px rgba(0, 0, 0, 0.28)",
          animation: "splashPop 0.45s ease-out",
        }}
      >
        {/* Top Badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "5px 14px",
            borderRadius: "999px",
            background: "rgba(16, 185, 129, 0.22)",
            border: "1px solid rgba(110, 231, 183, 0.4)",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#a7f3d0",
            marginBottom: "20px",
          }}
        >
          <span style={{ fontSize: "14px" }}>🩺</span> HEALSYNC HEALTHCARE PLATFORM
        </div>

        {/* IMAGE SECTION */}
        <div
          style={{
            position: "relative",
            width: "110px",
            height: "110px",
            margin: "0 auto 16px",
            borderRadius: "50%",
            border: "3px solid #34d399",
            boxShadow: "0 0 16px rgba(52, 211, 153, 0.4)",
            overflow: "hidden",
            background: "rgba(255, 255, 255, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {!imageError ? (
            <img
              src={vivekPhoto}
              alt="Vivek Ghawate"
              onError={() => setImageError(true)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            /* Fallback Icon if Image Fails or is Missing */
            <div
              style={{
                fontSize: "36px",
                fontWeight: "bold",
                color: "#34d399",
                letterSpacing: "-1px",
              }}
            >
              VG
            </div>
          )}
        </div>

        {/* Developer Branding */}
        <p style={{ margin: "0 0 4px", fontSize: "13px", fontWeight: 500, color: "#a7f3d0", letterSpacing: "0.05em" }}>
          DESIGNED &amp; DEVELOPED BY
        </p>

        <h1
          style={{
            margin: "0 0 6px",
            fontSize: "28px",
            fontWeight: 700,
            letterSpacing: "-0.01em",
            color: "#ffffff",
          }}
        >
          Vivek Ghawate
        </h1>

        <p
          style={{
            margin: "0 0 16px",
            fontSize: "14px",
            color: "#d1fae5",
          }}
        >
          Full-Stack Software Engineer • Java, Spring Boot &amp; React
        </p>

        {/* Tech Stack Pills */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "6px",
            marginBottom: "20px",
          }}
        >
          {["Spring Boot", "React", "TiDB / MySQL", "Docker", "Cloudinary", "Razorpay"].map((tech) => (
            <span
              key={tech}
              style={{
                fontSize: "11px",
                fontWeight: 500,
                background: "rgba(255, 255, 255, 0.12)",
                border: "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: "6px",
                padding: "3px 8px",
                color: "#e6fffa",
              }}
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Loading Progress Bar */}
        <div style={{ marginBottom: "18px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              fontSize: "12px",
              color: "#a7f3d0",
              marginBottom: "6px",
            }}
          >
            Initializing platform... 3s remaining
          </div>
          <div
            style={{
              width: "100%",
              height: "5px",
              background: "rgba(255, 255, 255, 0.16)",
              borderRadius: "999px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                background: "#34d399",
                animation: `splashProgress ${SPLASH_DURATION_MS}ms linear forwards`,
              }}
            />
          </div>
        </div>

        {/* Action Button */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "16px" }}>
          <button
            onClick={dismissSplash}
            style={{
              background: "#ffffff",
              color: "#065f46",
              border: "none",
              borderRadius: "8px",
              padding: "9px 20px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
              transition: "transform 0.15s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.03)")}
            onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            Enter HealSync →
          </button>
          <button
            onClick={dismissSplash}
            style={{
              background: "none",
              border: "none",
              color: "#a7f3d0",
              fontSize: "13px",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Skip Intro
          </button>
        </div>

        {/* Secure connection subtle footer */}
        <div style={{ marginTop: "16px", fontSize: "10px", color: "rgba(255, 255, 255, 0.45)" }}>
          Connecting securely to api.healsyncapp.in
        </div>
      </div>
    </div>
  );
}