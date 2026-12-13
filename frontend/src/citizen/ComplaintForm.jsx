import { API_URL } from '../api.js';

import { useState } from 'react';

export default function ComplaintForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    district: '',
    location: ''
  });

  const [aiAnalysis, setAiAnalysis] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setAiAnalysis('');
    setAiData(null);
  };

  // Extract AI analysis fields
  const extractAIData = (analysis) => {
    const cleanAnalysis = analysis.replace(/\\([*_#])/g, '$1');

    const extract = (label) => {
      const regex = new RegExp(
        `(?:^|\\n)\\s*(?:#{1,6}\\s*)?\\*{0,2}\\s*\\d+\\.\\s*\\*{0,2}\\s*${label}\\s*:\\s*\\*{0,2}\\s*([\\s\\S]*?)(?=\\n\\s*\\*{0,2}\\s*\\d+\\.\\s*\\*{0,2}\\s*(?:Category|Risk Level|Urgency|Public Impact|Recommended Action|Responsible Department)|$)`,
        'i'
      );

      const match = cleanAnalysis.match(regex);

      return match
        ? match[1].replace(/\*/g, '').trim()
        : '';
    };

    const riskText = extract('Risk Level');

    const riskLevel = /\buncertain\b/i.test(riskText)
  ? 'Medium'
  : /\bhigh\b/i.test(riskText)
    ? 'High'
    : /\blow\b/i.test(riskText)
      ? 'Low'
      : 'Medium';

    return {
      riskLevel,
      urgency: extract('Urgency'),
      publicImpact: extract('Public Impact'),
      recommendedAction: extract('Recommended Action'),
      responsibleDepartment: extract('Responsible Department')
    };
  };

  // Gemini AI Analysis
  const handleAIAnalysis = async () => {
    if (!formData.description.trim()) {
      alert('Please describe the complaint first.');
      return;
    }

    setAiLoading(true);
    setAiAnalysis('');
    setAiData(null);

    try {
      const response = await fetch(
        `${API_URL}/ai/analyze`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('civicguardToken') || ''}`
          },
          body: JSON.stringify({
            description: formData.description
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'AI analysis failed');
      }

      const analysis = result.analysis;

      setAiAnalysis(analysis);

      const extractedData = extractAIData(analysis);

      setAiData(extractedData);

    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setAiLoading(false);
    }
  };

  // Submit Complaint
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!aiData) {
      alert('Please analyze your complaint with AI first.');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('civicguardToken');

if (!token) {
  alert('Please login before submitting a complaint.');
  return;
}

const response = await fetch(
  `${API_URL}/complaints`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
          body: JSON.stringify({
            ...formData,
            priority: aiData.riskLevel,
            riskLevel: aiData.riskLevel,
            urgency: aiData.urgency,
            publicImpact: aiData.publicImpact,
            recommendedAction: aiData.recommendedAction,
            responsibleDepartment: aiData.responsibleDepartment
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to submit complaint');
      }

      const complaint = result.data;
      const complaintId = complaint._id || complaint.id;

      const savedIds = JSON.parse(
        localStorage.getItem('myComplaints') || '[]'
      );

      if (!savedIds.includes(complaintId)) {
        savedIds.push(complaintId);
      }

      localStorage.setItem(
        'myComplaints',
        JSON.stringify(savedIds)
      );

      setSubmittedComplaint(complaint);

      setFormData({
        title: '',
        description: '',
        category: '',
        district: '',
        location: ''
      });

      setAiAnalysis('');
      setAiData(null);

    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Complaint submission success screen
  if (submittedComplaint) {
    return (
      <div className="citizen-form-page">

        <div className="complaint-result">
          <h1>Complaint Submitted Successfully!</h1>

          <p>
            Your complaint has been saved successfully.
          </p>

          <h2>Complaint Details</h2>

          <p>
            <strong>Complaint ID:</strong>
          </p>

          <p>{submittedComplaint._id}</p>

          <p>
            <strong>Title:</strong> {submittedComplaint.title}
          </p>

          <p>
            <strong>Category:</strong> {submittedComplaint.category}
          </p>

          <p>
            <strong>District:</strong> {submittedComplaint.district}
          </p>

          <p>
            <strong>Priority:</strong> {submittedComplaint.priority}
          </p>

          <p>
            <strong>Risk Level:</strong> {submittedComplaint.riskLevel}
          </p>

          <p>
            <strong>Urgency:</strong> {submittedComplaint.urgency}
          </p>

          <p>
            <strong>Suggested Department:</strong>
          </p>

          <p>{submittedComplaint.responsibleDepartment}</p>

          <p>
            <strong>Current Status:</strong> {submittedComplaint.status}
          </p>

          <p>
            Save your Complaint ID to track your complaint later.
          </p>

          <button
            type="button"
            onClick={() => setSubmittedComplaint(null)}
          >
            Submit Another Complaint
          </button>

        </div>

      </div>
    );
  }

  return (
    <div className="citizen-form-page">

      <h1>Submit a Complaint</h1>

      <p>Report an infrastructure problem in your area.</p>

      <form onSubmit={handleSubmit}>

        <label>Complaint Title</label>

        <input
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Example: Road damaged"
          required
        />

        <label>Description</label>

        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe the problem..."
          required
        />

        <button
          type="button"
          onClick={handleAIAnalysis}
          disabled={aiLoading}
        >
          {aiLoading ? 'Analyzing...' : '🤖 Analyze with AI'}
        </button>

        {aiAnalysis && (
          <div className="complaint-result">

            <h2>AI Analysis Result</h2>

            <pre
              style={{
                whiteSpace: 'pre-wrap',
                fontFamily: 'inherit',
                lineHeight: '1.7'
              }}
            >
              {aiAnalysis}
            </pre>

            {aiData && (
              <>
                <p>
                  <strong>Risk Level:</strong> {aiData.riskLevel}
                </p>

                <p>
                  <strong>Urgency:</strong> {aiData.urgency}
                </p>

                <p>
                  <strong>Suggested Department:</strong>{' '}
                  {aiData.responsibleDepartment}
                </p>
              </>
            )}

          </div>
        )}

        <label>Category</label>

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
          <option value="Roads & Transport">Roads & Transport</option>
          <option value="Water Supply">Water Supply</option>
          <option value="Drainage">Drainage</option>
          <option value="Streetlights">Streetlights</option>
          <option value="Bridges">Bridges</option>
          <option value="Public Buildings">Public Buildings</option>
        </select>

        <label>District</label>

        <input
          name="district"
          value={formData.district}
          onChange={handleChange}
          placeholder="Enter district"
          required
        />

        <label>Location</label>

        <input
          name="location"
          value={formData.location}
          onChange={handleChange}
          placeholder="Enter area or landmark"
          required
        />

        <button
          type="submit"
          disabled={!aiData || submitting}
        >
          {submitting ? 'Submitting...' : 'Submit Complaint'}
        </button>

      </form>

    </div>
  );
}
