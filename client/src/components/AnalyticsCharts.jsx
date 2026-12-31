export function MonthlyBarChart({ data = [] }) {
  const maxValue = Math.max(
    1,
    ...data.map((d) => Math.max(d.donatedServings || 0, d.redistributedServings || 0))
  );

  return (
    <div className="bar-chart-wrapper">
      <div className="bar-chart-legend">
        <span>
          <i className="legend-dot donated" /> Donated Servings
        </span>
        <span>
          <i className="legend-dot redistributed" /> Redistributed Servings
        </span>
      </div>

      <div className="bar-chart-grid">
        {data.map((item) => {
          const donatedHeight = Math.round(
            ((item.donatedServings || 0) / maxValue) * 100
          );
          const redistributedHeight = Math.round(
            ((item.redistributedServings || 0) / maxValue) * 100
          );

          return (
            <div className="bar-group" key={item.label}>
              <div className="bar-pair" title={`${item.label}: ${item.donatedServings} donated, ${item.redistributedServings} redistributed`}>
                <div className="bar-track">
                  <div
                    className="bar-fill donated"
                    style={{ height: `${donatedHeight}%` }}
                  />
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill redistributed"
                    style={{ height: `${redistributedHeight}%` }}
                  />
                </div>
              </div>
              <span className="bar-label">{item.label}</span>
              <span className="bar-value">{item.donatedServings}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CategoryDistributionChart({ data = [] }) {
  const totalServings = data.reduce((sum, item) => sum + (item.servings || 0), 0);

  if (data.length === 0 || totalServings === 0) {
    return (
      <div className="empty-state">
        <h3>No category data yet</h3>
        <p>Food category breakdown will appear as donations are recorded.</p>
      </div>
    );
  }

  return (
    <div className="distribution-list">
      {data.map((item) => {
        const pct = Math.round((item.servings / totalServings) * 100);
        return (
          <div className="distribution-row" key={item.category}>
            <div className="distribution-meta">
              <strong>{item.category}</strong>
              <span>
                {item.servings} servings ({item.count} listing
                {item.count === 1 ? "" : "s"}) · {pct}%
              </span>
            </div>
            <div className="distribution-track">
              <div
                className="distribution-fill"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
