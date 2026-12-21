import { headers } from "next/headers";
import { getIdentity } from "../../cursor/identity.js";
import { answerStage, canReadAnswers } from "../../lib/answers.js";
import { sql } from "../../lib/db.js";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "buat Vian",
  robots: { index: false, follow: false }
};

function formatWhen(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

export default async function ForVianPage() {
  const identity = await getIdentity(await headers());
  const allowed = canReadAnswers(identity);

  let latest = null;
  let earlier = [];
  if (allowed) {
    const rows = await sql(
      "select answer_label, created_at from answers where stage = $1 order by created_at desc, id desc",
      [answerStage(identity)],
    );
    latest = rows[0] ?? null;
    earlier = rows.slice(1);
  }

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <p style={styles.kicker}>cuma buat kamu</p>
        <h1 style={styles.title}>Jawaban Valen</h1>
        {!allowed ? (
          <p style={styles.copy}>Halaman ini tertutup. Jawabannya tidak ditampilkan di sini.</p>
        ) : latest ? (
          <>
            <p style={styles.copy}>Yang terakhir dia pilih:</p>
            <p style={styles.answer}>{latest.answer_label}</p>
            <p style={styles.when}>{formatWhen(latest.created_at)} WIB</p>
            {earlier.length > 0 ? (
              <div style={styles.earlier}>
                <p style={styles.kicker}>sebelumnya</p>
                {earlier.map((row, index) => (
                  <p key={`${row.created_at}-${index}`} style={styles.earlierItem}>
                    {row.answer_label}
                    <span style={styles.when}> · {formatWhen(row.created_at)} WIB</span>
                  </p>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <p style={styles.copy}>Belum ada jawaban yang tersimpan.</p>
        )}
        {identity.simulated ? (
          <p style={styles.note}>Preview lokal ini memakai penonton simulasi, bukan akun yang sudah masuk.</p>
        ) : null}
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    margin: 0,
    padding: "48px 20px",
    background: "#3a1c24",
    color: "#fff6ea",
    fontFamily: "Georgia, serif"
  },
  card: {
    maxWidth: "36rem",
    margin: "0 auto",
    padding: "28px 24px",
    borderRadius: "24px",
    background: "rgba(28, 12, 16, 0.42)",
    border: "1px solid rgba(246, 239, 230, 0.18)"
  },
  kicker: {
    margin: 0,
    color: "#f0c98a",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    fontSize: "0.78rem",
    fontFamily: "sans-serif"
  },
  title: {
    margin: "10px 0 16px",
    fontWeight: 500,
    fontSize: "2rem"
  },
  copy: {
    margin: "0 0 12px",
    lineHeight: 1.6,
    color: "#f0dcc4"
  },
  answer: {
    margin: "0 0 8px",
    fontSize: "1.6rem"
  },
  when: {
    color: "#f0dcc4",
    fontFamily: "sans-serif",
    fontSize: "0.92rem"
  },
  earlier: {
    marginTop: "22px",
    paddingTop: "16px",
    borderTop: "1px solid rgba(246, 239, 230, 0.18)"
  },
  earlierItem: {
    margin: "8px 0 0",
    lineHeight: 1.5
  },
  note: {
    margin: "22px 0 0",
    color: "#f0dcc4",
    fontFamily: "sans-serif",
    fontSize: "0.9rem"
  }
};
