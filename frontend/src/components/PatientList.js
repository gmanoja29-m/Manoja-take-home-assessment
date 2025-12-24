import React, { useState, useEffect, useRef } from 'react';
import './PatientList.css';
import { apiService } from '../services/apiService';

/**
 * PatientList Component
 *
 * Displays a paginated and searchable list of patients.
 *
 * Responsibilities:
 * - Fetch patients from API with pagination and search
 * - Handle loading and error states
 * - Provide debounced search for better UX
 * - Notify parent when a patient is selected
 *
 * @param {Object} props
 * @param {Function} props.onSelectPatient - Callback invoked with patient.id
 */
const PatientList = ({ onSelectPatient }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // Ref used to debounce search input
  const searchTimeout = useRef(null);

  /**
   * Fetches patients from the backend API
   * using current page and search term.
   */
  const fetchPatients = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.getPatients(
        currentPage,
        10,
        searchTerm
      );

      setPatients(response.patients || []);
      setPagination(response.pagination || null);
    } catch (err) {
      setError(err.message || 'Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  // Fetch patients when page or search term changes
  useEffect(() => {
    fetchPatients();
  }, [currentPage, searchTerm]);

  /**
   * Handles search input changes with debounce
   * to avoid excessive API calls.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e
   */
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(() => {
      setCurrentPage(1);
    }, 400);
  };

  return (
    <div className="patient-list-container">
      <div className="patient-list-header">
        <h2>Patients</h2>
        <input
          type="text"
          placeholder="Search patients..."
          className="search-input"
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>

      {/* Loading & Error States */}
      {loading && <div className="loading">Loading patients...</div>}
      {error && <div className="error">Error: {error}</div>}

      {/* Patient List */}
      {!loading && !error && (
        <div className="patient-list">
          {patients.length === 0 && (
            <div className="placeholder">
              No patients found
            </div>
          )}

          {patients.map((patient) => (
            <div
              key={patient.id}
              className="patient-card"
              onClick={() => onSelectPatient(patient.id)}
            >
              <div className="patient-name">
                {patient.name}
              </div>
              <div className="patient-id">
                {patient.patientId}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {pagination && pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            Previous
          </button>

          <span className="pagination-info">
            Page {currentPage} of {pagination.totalPages}
          </span>

          <button
            disabled={currentPage === pagination.totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default PatientList;
