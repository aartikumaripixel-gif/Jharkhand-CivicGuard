import { API_URL } from '../api.js';
import { useState } from 'react';
import Icon from './Icon.jsx';

const sections = [
  'Category',
  'Risk Level',
  'Urgency',
  'Public Impact',
  'Recommended Action',
  'Responsible Department'
];

const icons = [
  'building',
  'alert',
  'clock',
  'users',
  'check',
  'users'
];

function parseAnalysis(text) {
  const regex =
    /(?:^|\n)\s*\*{0,2}\s*\d+\.\s*(Category|Risk Level|Urgency|Public Impact|Recommended Action|Responsible Department)\s*:\s*\*{0,2}\s*/gi;

  const matches = [...text.matchAll(regex)];

  return sections.map((title) => {
    const index = matches.findIndex(
      (match) => match[1].toLowerCase() === title.toLowerCase()
    );

    if (index === -1) {
      return { title, value: 'Not provided' };
    }

    const start =
      matches[index].index + matches[index][0].length;

    const end =
      index + 1 < matches.length
        ? matches[index + 1].index
        : text.length;

    const value = text
      .slice(start, end)
      .replace(/\*\*/g, '')
      .replace(/^\s+|\s+$/g, '');

    return {
      title,
      value: value || 'Not provided'
    };
  });
}

export default function AIAnalysis() {
  const [description, setDescription] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!description.trim()) {
      setError('Please enter a complaint description.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setAnalysis('');

      const response = await fetch(
        `${API_URL}/ai/analyze`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('civicguardToken') || ''}`
          },
          body: JSON.stringify({ description })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'AI analysis failed');
      }

      if (!result.analysis) {
        throw new Error('No analysis received from AI.');
      }

      setAnalysis(result.analysis);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const parsedResults = analysis
    ? parseAnalysis(analysis)
    : [];

  return (
    <main className="dashboard-content">

      <div className="page-heading">
        <div>
          <h1>AI Analysis</h1>
          <p>AI-powered infrastructure complaint analysis.</p>
        </div>
      </div>

      <section className="panel ai-input-panel">

        <div className="panel-heading">
          <div>
            <h2>Analyze a Complaint</h2>
            <p>Enter complaint details for AI assessment.</p>
          </div>

          <Icon name="sparkles" size={22} />
        </div>

        <textarea
          placeholder="Describe the infrastructure problem..."
          rows="5"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button
          className="export-button"
          onClick={handleAnalyze}
          disabled={loading}
        >
          <Icon name="sparkles" size={16} />
          {loading ? 'Analyzing...' : 'Analyze Complaint'}
        </button>

        {error && (
          <p className="ai-error">{error}</p>
        )}

      </section>

      {analysis && (
        <section className="ai-results-section">

          <div className="ai-results-heading">
            <div>
              <span className="page-kicker">
                <span className="live-dot" />
                GEMINI AI REPORT
              </span>

              <h2>AI Analysis Results</h2>

              <p>
                Assessment generated from the submitted complaint.
              </p>
            </div>

            <span className="ai-complete-badge">
              Analysis Complete
            </span>
          </div>

          <div className="ai-results-grid">

            {parsedResults.map((item, index) => (
              <article
                className={`panel ai-result-card ai-card-${index}`}
                key={item.title}
              >

                <div className="ai-card-heading">

                  <div className="ai-card-icon">
                    <Icon name={icons[index]} size={19} />
                  </div>

                  <span>{item.title}</span>

                </div>

                <div
                  className={
                    item.title === 'Risk Level'
                      ? `ai-risk-value ${
                          item.value.toLowerCase().includes('high')
                            ? 'risk-high'
                            : item.value.toLowerCase().includes('medium')
                              ? 'risk-medium'
                              : 'risk-low'
                        }`
                      : 'ai-card-value'
                  }
                >
                  {item.value}
                </div>

              </article>
            ))}

          </div>

          <p className="ai-disclaimer">
            AI-generated assessment. Verify the complaint details
            and department jurisdiction before taking action.
          </p>

        </section>
      )}

    </main>
  );
}
