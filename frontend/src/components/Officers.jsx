export default function Officers() {
  return (
    <main className="dashboard-content">
      <div className="page-heading">
        <div>
          <h1>Officers</h1>
          <p>Officer management is not connected to an authorized directory.</p>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Officer Directory</h2>
            <p>No officer directory integration configured</p>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>OFFICER</th>
                <th>DESIGNATION</th>
                <th>DISTRICT</th>
                <th>COMPLAINTS</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody><tr><td colSpan="5" className="empty-result">No officer records are available. CivicGuard does not claim to assign or forward complaints to government officers.</td></tr></tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
