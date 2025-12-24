import React, { useState, useEffect } from "react";
import "./TransactionHistory.css";
import { apiService } from "../services/apiService";

/**
 * TransactionHistory Component
 *
 * Displays blockchain-related transactions.
 * Optionally filters transactions by connected wallet address.
 *
 * Responsibilities:
 * - Fetch transactions from backend API
 * - Filter transactions by wallet address (if provided)
 * - Handle loading and error states
 * - Render transaction details in a readable format
 *
 * @param {Object} props
 * @param {string|null} props.account - Connected wallet address
 */
const TransactionHistory = ({ account }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetches transactions from the backend.
   * If a wallet address is provided, results are filtered server-side.
   */
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await apiService.getTransactions(account || null);

        // API may return array or wrapped object
        setTransactions(response.transactions || response || []);
      } catch (err) {
        setError(err.message || "Failed to load transactions");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [account]);

  /**
   * Formats a wallet address for display.
   *
   * @param {string} address
   * @returns {string}
   */
  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  /**
   * Formats a timestamp into a readable date/time.
   *
   * @param {string|number} timestamp
   * @returns {string}
   */
  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleString();
  };

  //
  // Loading & Error States
  //
  if (loading) {
    return (
      <div className="transaction-history-container">
        <div className="loading">Loading transactions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="transaction-history-container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="transaction-history-container">
      <div className="transaction-header">
        <h2>Transaction History</h2>

        {account && (
          <div className="wallet-filter">
            Filtering for: {formatAddress(account)}
          </div>
        )}
      </div>

      {/* 
          Transactions List
                          */}
      <div className="transactions-list">
        {transactions.length === 0 && (
          <div className="placeholder">No transactions found</div>
        )}

        {transactions.map((tx) => (
          <div key={tx.id} className="transaction-card">
            <p>
              <strong>Type:</strong> {tx.type}
            </p>

            <p>
              <strong>From:</strong> {formatAddress(tx.from)}
            </p>

            <p>
              <strong>To:</strong> {formatAddress(tx.to)}
            </p>

            <p>
              <strong>Amount:</strong> {tx.amount} {tx.currency}
            </p>

            <p>
              <strong>Status:</strong> {tx.status}
            </p>

            <p>
              <strong>Date:</strong> {formatDate(tx.timestamp)}
            </p>

            <p>
              <strong>Tx Hash:</strong> {tx.blockchainTxHash || "—"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TransactionHistory;
