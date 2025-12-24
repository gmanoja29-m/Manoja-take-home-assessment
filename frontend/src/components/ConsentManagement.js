import React, { useState, useEffect } from 'react';
import './ConsentManagement.css';
import { apiService } from '../services/apiService';
import { useWeb3 } from '../hooks/useWeb3';

/**
 * ConsentManagement Component
 *
 * Allows users to:
 * - View consents
 * - Filter consents by status
 * - Create new consent using MetaMask signature
 * - Update consent status
 *
 * Web3 integration:
 * - Requires MetaMask connection to create consents
 *
 * @param {Object} props
 * @param {string|null} props.account - Connected wallet address
 */
const ConsentManagement = ({ account }) => {
  const { signMessage } = useWeb3();

  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    purpose: '',
  });

  /**
   * Fetches consents from backend API
   * with optional status filtering.
   */
  const fetchConsents = async () => {
    setLoading(true);
    setError(null);

    try {
      const status =
        filterStatus === 'all' ? null : filterStatus;

      const response = await apiService.getConsents(
        null,
        status
      );

      // API may return array or wrapped object
      setConsents(response.consents || response || []);
    } catch (err) {
      setError(err.message || 'Failed to load consents');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch consents when filter changes
  useEffect(() => {
    fetchConsents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  /**
   * Handles consent creation flow:
   * 1. Sign consent message using MetaMask
   * 2. Submit consent to backend
   * 3. Refresh consent list
   *
   * @param {React.FormEvent} e
   */
  const handleCreateConsent = async (e) => {
    e.preventDefault();

    if (!account) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      const message = `I consent to: ${formData.purpose} for patient: ${formData.patientId}`;
      const signature = await signMessage(message);

      await apiService.createConsent({
        patientId: formData.patientId,
        purpose: formData.purpose,
        walletAddress: account,
        signature,
      });

      setFormData({ patientId: '', purpose: '' });
      setShowCreateForm(false);
      fetchConsents();
    } catch (err) {
      alert('Failed to create consent: ' + err.message);
    }
  };

  /**
   * Updates consent status (e.g., pending → active)
   *
   * @param {string} consentId
   * @param {string} newStatus
   */
  const handleUpdateStatus = async (consentId, newStatus) => {
    try {
      await apiService.updateConsent(consentId, {
        status: newStatus,
      });
      fetchConsents();
    } catch (err) {
      alert('Failed to update consent: ' + err.message);
    }
  };

  
  // Loading State
  if (loading) {
    return (
      <div className="consent-management-container">
        <div className="loading">Loading consents...</div>
      </div>
    );
  }

  return (
    <div className="consent-management-container">
      <div className="consent-header">
        <h2>Consent Management</h2>
        <button
          className="create-btn"
          onClick={() => setShowCreateForm(!showCreateForm)}
          disabled={!account}
        >
          {showCreateForm ? 'Cancel' : 'Create New Consent'}
        </button>
      </div>

      {/* Wallet warning */}
      {!account && (
        <div className="warning">
          Please connect your MetaMask wallet to manage consents
        </div>
      )}

      {/* Create Consent Form */}
      {showCreateForm && account && (
        <div className="create-consent-form">
          <h3>Create New Consent</h3>

          <form onSubmit={handleCreateConsent}>
            <div className="form-group">
              <label>Patient ID</label>
              <input
                type="text"
                value={formData.patientId}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    patientId: e.target.value,
                  })
                }
                required
                placeholder="e.g., patient-001"
              />
            </div>

            <div className="form-group">
              <label>Purpose</label>
              <select
                value={formData.purpose}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    purpose: e.target.value,
                  })
                }
                required
              >
                <option value="">Select purpose...</option>
                <option value="Research Study Participation">
                  Research Study Participation
                </option>
                <option value="Data Sharing with Research Institution">
                  Data Sharing with Research Institution
                </option>
                <option value="Third-Party Analytics Access">
                  Third-Party Analytics Access
                </option>
                <option value="Insurance Provider Access">
                  Insurance Provider Access
                </option>
              </select>
            </div>

            <button type="submit" className="submit-btn">
              Sign & Create Consent
            </button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="consent-filters">
        <button
          className={filterStatus === 'all' ? 'active' : ''}
          onClick={() => setFilterStatus('all')}
        >
          All
        </button>
        <button
          className={filterStatus === 'active' ? 'active' : ''}
          onClick={() => setFilterStatus('active')}
        >
          Active
        </button>
        <button
          className={filterStatus === 'pending' ? 'active' : ''}
          onClick={() => setFilterStatus('pending')}
        >
          Pending
        </button>
      </div>

      {/* =========================
          Consent List
         ========================= */}
      <div className="consents-list">
        {error && <div className="error">{error}</div>}

        {consents.length === 0 && !error && (
          <div className="placeholder">
            No consents found
          </div>
        )}

        {consents.map((consent) => (
          <div key={consent.id} className="consent-card">
            <p><strong>Patient:</strong> {consent.patientId}</p>
            <p><strong>Purpose:</strong> {consent.purpose}</p>
            <p><strong>Status:</strong> {consent.status}</p>
            <p>
              <strong>Created At:</strong>{' '}
              {new Date(consent.createdAt).toLocaleDateString()}
            </p>
            <p>
              <strong>Blockchain Tx:</strong>{' '}
              {consent.blockchainTxHash || '—'}
            </p>

            {consent.status === 'pending' && (
              <button
                onClick={() =>
                  handleUpdateStatus(consent.id, 'active')
                }
              >
                Activate
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConsentManagement;
