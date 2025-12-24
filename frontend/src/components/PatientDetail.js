import React, { useState, useEffect } from 'react';
import './PatientDetail.css';
import { apiService } from '../services/apiService';

/**
 * PatientDetail Component
 *
 * Displays detailed information about a selected patient
 * along with their associated medical records.
 *
 * Responsibilities:
 * - Fetch patient details by patientId
 * - Fetch patient medical records
 * - Handle loading and error states
 * - Render patient information and records in a clean UI
 *
 * @param {Object} props
 * @param {string} props.patientId - Unique identifier of the patient
 * @param {Function} props.onBack - Callback to navigate back to patient list
 */
const PatientDetail = ({ patientId, onBack }) => {
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetches patient details and medical records
   * for the given patientId.
   */
  useEffect(() => {
    const fetchPatientData = async () => {
      setLoading(true);
      setError(null);

      try {
        const patientResponse = await apiService.getPatient(patientId);
        const recordsResponse = await apiService.getPatientRecords(patientId);

        setPatient(patientResponse);
        setRecords(recordsResponse.records || []);
      } catch (err) {
        setError(err.message || 'Failed to load patient details');
      } finally {
        setLoading(false);
      }
    };

    if (patientId) {
      fetchPatientData();
    }
  }, [patientId]);

  /**
   * Formats an ISO date string into a readable date.
   *
   * @param {string} date
   * @returns {string}
   */
  const formatDate = (date) =>
    new Date(date).toLocaleDateString();

  /**
   * Capitalizes record status for display purposes.
   *
   * @param {string} status
   * @returns {string}
   */
  const formatStatus = (status) =>
    status.charAt(0).toUpperCase() + status.slice(1);

  // 
  // Loading & Error States
  //
  if (loading) {
    return (
      <div className="patient-detail-container">
        <div className="loading">Loading patient details...</div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="patient-detail-container">
        <div className="error">Error loading patient</div>
        <button onClick={onBack} className="back-btn">
          Back to List
        </button>
      </div>
    );
  }

  return (
    <div className="patient-detail-container">
      <div className="patient-detail-header">
        <button onClick={onBack} className="back-btn">
          ← Back to List
        </button>
      </div>

      <div className="patient-detail-content">

        {/* ================= Patient Information ================= */}
        <div className="patient-info-section">
          <h2>Patient Information</h2>

          <div className="patient-info-grid">
            <div className="info-item">
              <span className="info-label">Name</span>
              <span className="info-value">{patient.name}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Email</span>
              <span className="info-value">{patient.email}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Date of Birth</span>
              <span className="info-value">{patient.dateOfBirth}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Gender</span>
              <span className="info-value">{patient.gender}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Phone</span>
              <span className="info-value">{patient.phone}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Address</span>
              <span className="info-value">{patient.address}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Wallet Address</span>
              <span className="info-value wallet">
                {patient.walletAddress}
              </span>
            </div>
          </div>
        </div>

        {/* ================= Medical Records ================= */}
        <div className="patient-records-section">
          <h2>Medical Records ({records.length})</h2>

          {records.length === 0 && (
            <div className="placeholder">
              No medical records available
            </div>
          )}

          <div className="records-list">
            {records.map((record) => (
              <div key={record.id} className="record-card">

                <div className="record-header">
                  <div className="record-title">
                    {record.title}
                  </div>

                  <span
                    className={`record-status ${record.status}`}
                  >
                    {formatStatus(record.status)}
                  </span>
                </div>

                <div className="record-description">
                  {record.description}
                </div>

                <div className="record-meta">
                  <span>📅 {formatDate(record.date)}</span>
                  <span>👨‍⚕️ {record.doctor}</span>
                  <span>🏥 {record.hospital}</span>
                </div>

              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default PatientDetail;
