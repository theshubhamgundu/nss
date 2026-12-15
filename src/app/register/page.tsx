"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import ResolveHeroBackground from "@/components/ResolveHeroBackground";
import { supabase } from "@/lib/supabase";

const branches = [
  "CSE",
  "AIML",
  "CSE (AI&ML)",
  "CSE (DS)",
  "AIDS",
  "IT",
  "ECE",
  "EEE",
  "MECH",
  "CIV",
  "EIE",
];

const sections = ["A", "B", "C", "D", "E", "F"];
const years = ["2nd Year", "3rd Year", "4th Year"];

export default function RegisterPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);

      const registration = await supabase.from("registrations").insert({
        name: formData.get("name"),
        contact_number: formData.get("contact"),
        email: formData.get("email"),
        branch: formData.get("branch"),
        section: formData.get("section"),
        year: formData.get("year"),
      });
      if (registration.error) {
        throw registration.error;
      }

      setSubmitted(true);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="register-page">
      <ResolveHeroBackground />
      <div className="register-shell">
        <Link href="/" className="register-back">← Back to home</Link>
        <div className="register-heading">
          <p className="section-label">Parliament 2K26</p>
          <h1>Register to <em>debate.</em></h1>
          <p>Raise your voice, make your argument count, and take your place in the house.</p>
        </div>

        <div className="register-layout register-layout--submitted">
          {submitted ? (
            <div className="registration-success">
              <p className="section-label">Registration complete</p>
              <h2>You&apos;re in the <em>house.</em></h2>
              <p>Your registration has been submitted successfully. Join the WhatsApp group for further updates.</p>
              <a className="shiny-cta whatsapp-button" href="https://chat.whatsapp.com/HJ47Q80rsv570ZCQUOTZKx?s=cl&p=a&iam=2" target="_blank" rel="noreferrer">
                <span>Join WhatsApp group <b>↗</b></span>
              </a>
            </div>
          ) : (
          <form className="registration-form" onSubmit={submitRegistration}>
            <label>
              Full name
              <input type="text" name="name" placeholder="Enter your name" required />
            </label>
            <label>
              Contact number
              <input type="tel" name="contact" placeholder="Enter your contact number" required />
            </label>
            <label>
              Email ID
              <input type="email" name="email" placeholder="Enter your email address" required />
            </label>
            <label>
              Branch
              <select name="branch" defaultValue="" required>
                <option value="" disabled>Select your branch</option>
                {branches.map((branch) => <option key={branch}>{branch}</option>)}
              </select>
            </label>
            <label>
              Section
              <select name="section" defaultValue="" required>
                <option value="" disabled>Select your section</option>
                {sections.map((section) => <option key={section}>{section}</option>)}
              </select>
            </label>
            <label>
              Year
              <select name="year" defaultValue="" required>
                <option value="" disabled>Select your year</option>
                {years.map((year) => <option key={year}>{year}</option>)}
              </select>
            </label>
            {error && <p className="registration-error" role="alert">{error}</p>}
            <button className="shiny-cta registration-submit" type="submit" disabled={isSubmitting}><span>{isSubmitting ? "Submitting..." : "Complete registration"} <b>→</b></span></button>
          </form>
          )}
        </div>
      </div>
    </main>
  );
}
