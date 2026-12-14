"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import ResolveHeroBackground from "@/components/ResolveHeroBackground";

type Registration = {
  id: string;
  name: string;
  contact_number: string;
  email: string;
  branch: string;
  section: string;
  year: string;
  utr_id: string;
  payment_screenshot_path: string;
  payment_amount: number;
  payment_status: string;
  created_at: string;
  screenshotUrl?: string;
};

export default function AdminPage() {
  const [sessionChecked, setSessionChecked] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(Boolean(data.session));
      setSessionChecked(true);
    });
  }, []);

  useEffect(() => {
    if (signedIn) return;
    const preventContextMenu = (event: MouseEvent) => event.preventDefault();
    const preventShortcuts = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (event.key === "F12" || (event.ctrlKey && event.shiftKey && ["i", "j", "c"].includes(key)) || (event.ctrlKey && key === "u")) {
        event.preventDefault();
      }
    };
    document.addEventListener("contextmenu", preventContextMenu);
    document.addEventListener("keydown", preventShortcuts);
    return () => {
      document.removeEventListener("contextmenu", preventContextMenu);
      document.removeEventListener("keydown", preventShortcuts);
    };
  }, [signedIn]);

  useEffect(() => {
    if (!signedIn) return;
    setLoading(true);
    supabase.from("registrations").select("*").order("created_at", { ascending: false }).then(async ({ data, error: queryError }) => {
      if (queryError) {
        setError(queryError.message);
      } else {
        const rows = (data ?? []) as Registration[];
        const withScreenshots = await Promise.all(rows.map(async (registration) => {
          const signed = await supabase.storage.from("payment-screenshots").createSignedUrl(registration.payment_screenshot_path, 3600);
          return { ...registration, screenshotUrl: signed.data?.signedUrl };
        }));
        setRegistrations(withScreenshots);
      }
      setLoading(false);
    });
  }, [signedIn]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const result = await supabase.auth.signInWithPassword({ email, password });
    if (result.error) setError(result.error.message);
    else setSignedIn(true);
    setLoading(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSignedIn(false);
    setRegistrations([]);
  }

  async function downloadExcel() {
    const ExcelJS = (await import("exceljs")).default;
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Registrations");

    const headers = [
      "Name",
      "Contact",
      "Email",
      "Branch",
      "Section",
      "Year",
      "UTR ID",
      "Payment Amount",
      "Payment Status",
      "Screenshot Path",
      "Submitted",
    ];
    const colCount = headers.length;

    const titleRow = sheet.addRow(["VIGNAN NSS — Parliament 2K26"]);
    sheet.mergeCells(1, 1, 1, colCount);
    titleRow.getCell(1).font = { name: "Calibri", size: 13, bold: true };

    const unitRow = sheet.addRow(["Vignan Institute of Technology and Science — NSS Unit"]);
    sheet.mergeCells(2, 1, 2, colCount);
    unitRow.getCell(1).font = { name: "Calibri", size: 10, color: { argb: "FF555555" } };

    sheet.addRow([]);

    const headerRow = sheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.font = { name: "Calibri", size: 10, bold: true };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F3F5" } };
      cell.border = { bottom: { style: "thin", color: { argb: "FFD0D7DE" } } };
    });

    for (const registration of registrations) {
      const dataRow = sheet.addRow([
        registration.name,
        registration.contact_number,
        registration.email,
        registration.branch,
        registration.section,
        registration.year,
        registration.utr_id,
        registration.payment_amount,
        registration.payment_status,
        registration.payment_screenshot_path,
        new Date(registration.created_at).toLocaleString(),
      ]);
      dataRow.eachCell((cell) => {
        cell.font = { name: "Calibri", size: 10 };
      });
    }

    sheet.columns = [
      { width: 22 },
      { width: 15 },
      { width: 26 },
      { width: 14 },
      { width: 10 },
      { width: 12 },
      { width: 22 },
      { width: 16 },
      { width: 15 },
      { width: 34 },
      { width: 22 },
    ];

    sheet.addRow([]);

    const disclaimerText =
      "This spreadsheet is a system-generated export reflecting the information available at the time of generation. The contents represent a snapshot of the source records and may be subject to subsequent updates or revisions. The underlying application infrastructure, data processing, storage, and export mechanisms are managed and maintained by Shubsss Agency. For technical enquiries, data discrepancies, system-related clarifications, or further information regarding the technology and its maintenance, please visit https://shubhamgundu.in/ or contact us via email at queries@shubhamgundu.in. The information contained herein should be utilized in accordance with its intended administrative and operational purposes.";

    const footerRow = sheet.addRow([disclaimerText]);
    const footerRowIndex = footerRow.number;
    sheet.mergeCells(footerRowIndex, 1, footerRowIndex, colCount);
    footerRow.height = 56;

    for (let col = 1; col <= colCount; col++) {
      const cell = footerRow.getCell(col);
      cell.font = { name: "Calibri", size: 9, bold: false, color: { argb: "FF808080" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8F9FA" } };
      cell.alignment = { wrapText: true, horizontal: "left", vertical: "middle" };
      cell.border = { top: { style: "thin", color: { argb: "FFD0D7DE" } } };
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const url = URL.createObjectURL(
      new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `parliament-2k26-registrations-${new Date().toISOString().slice(0, 10)}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!sessionChecked) return <main className="admin-page"><ResolveHeroBackground /><p className="admin-content">Loading dashboard...</p></main>;

  if (!signedIn) {
    return (
      <main className="admin-page">
        <ResolveHeroBackground />
        <form className="admin-login" onSubmit={signIn}>
          <p className="section-label">Parliament 2K26</p>
          <h1>Admin <em>login.</em></h1>
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p className="registration-error">{error}</p>}
          <button className="shiny-cta" disabled={loading}><span>{loading ? "Signing in..." : "Sign in"} <b>→</b></span></button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <ResolveHeroBackground />
      <div className="admin-shell">
        <div className="admin-toolbar"><div><p className="section-label">Parliament 2K26</p><h1>Registrations.</h1></div><div className="admin-actions"><button className="admin-download" onClick={downloadExcel} disabled={!registrations.length}>Download Excel</button><button className="admin-signout" onClick={signOut}>Sign out</button></div></div>
        {error && <p className="registration-error">{error}</p>}
        {loading ? <p>Loading registrations...</p> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Contact</th><th>Email</th><th>Branch</th><th>Section</th><th>Year</th><th>UTR ID</th><th>Payment</th><th>Screenshot</th><th>Submitted</th></tr></thead>
              <tbody>{registrations.map((registration) => <tr key={registration.id}><td>{registration.name}</td><td>{registration.contact_number}</td><td>{registration.email}</td><td>{registration.branch}</td><td>{registration.section}</td><td>{registration.year}</td><td>{registration.utr_id}</td><td>₹{registration.payment_amount} · {registration.payment_status}</td><td>{registration.screenshotUrl ? <a href={registration.screenshotUrl} target="_blank" rel="noreferrer">View</a> : "Unavailable"}</td><td>{new Date(registration.created_at).toLocaleString()}</td></tr>)}</tbody>
            </table>
            {!registrations.length && <p className="admin-empty">No registrations yet.</p>}
          </div>
        )}
      </div>
    </main>
  );
}
