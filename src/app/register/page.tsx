import Link from "next/link";
import ResolveHeroBackground from "@/components/ResolveHeroBackground";

export default function RegisterPage() {
  return (
    <main className="register-page">
      <ResolveHeroBackground />
      <div className="register-shell">
        <Link href="/" className="register-back">← Back to home</Link>
        <div className="register-heading">
          <p className="section-label">Parliament 2K26</p>
          <h1>Registrations <em>closed.</em></h1>
          <p>Thank you for the overwhelming response. All seats for Parliament 2K26 have been filled.</p>
        </div>

        <div className="register-layout register-layout--submitted">
          <div className="registration-success">
            <p className="section-label">Registration status</p>
            <h2>Seats are <em>full.</em></h2>
            <p>Registrations for Parliament 2K26 are now closed and no longer accepting new submissions.</p>
            <Link className="shiny-cta whatsapp-button" href="/">
              <span>Back to home <b>←</b></span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
