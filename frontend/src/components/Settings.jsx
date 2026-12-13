export default function Settings() {
  let user = null;
  try { user = JSON.parse(localStorage.getItem('civicguardUser') || 'null'); } catch { /* ignore invalid local profile cache */ }
  return <main className="dashboard-content">
    <div className="page-heading"><div><h1>Settings</h1><p>Account details for the signed-in administrator.</p></div></div>
    <section className="panel"><div className="panel-heading"><div><h2>Administrator account</h2><p>Profile editing and notification preferences are not configured.</p></div></div>
      <p><strong>Name:</strong> {user?.name || 'Not available'}</p><p><strong>Email:</strong> {user?.email || 'Not available'}</p>
    </section>
  </main>;
}
