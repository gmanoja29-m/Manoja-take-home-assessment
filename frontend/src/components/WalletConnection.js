import React from 'react';
import './WalletConnection.css';

/**
 * WalletConnection Component
 *
 * Displays wallet connection status and actions.
 *
 * Responsibilities:
 * - Show "Connect Wallet" button when disconnected
 * - Display connected wallet address when connected
 * - Allow user to disconnect wallet
 *
 * This component is UI-only and relies on parent
 * components/hooks to manage Web3 state.
 *
 * @param {Object} props
 * @param {string|null} props.account - Connected wallet address
 * @param {boolean} props.isConnected - Wallet connection status
 * @param {Function} props.onConnect - Trigger wallet connection
 * @param {Function} props.onDisconnect - Trigger wallet disconnection
 */
const WalletConnection = ({
  account,
  isConnected,
  onConnect,
  onDisconnect,
}) => {

  /**
   * Formats a wallet address for display purposes.
   *
   * @param {string} address
   * @returns {string}
   */
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="wallet-connection">
      {!isConnected ? (
        <button
          className="connect-wallet-btn"
          onClick={onConnect}
        >
          🔐 Connect Wallet
        </button>
      ) : (
        <div className="wallet-info">
          <div className="wallet-label">
            Connected Wallet
          </div>

          <div className="wallet-address">
            <span className="wallet-icon">🔗</span>
            <span className="address-text">
              {formatAddress(account)}
            </span>
          </div>

          <button
            className="disconnect-btn"
            onClick={onDisconnect}
          >
            Disconnect Wallet
          </button>
        </div>
      )}
    </div>
  );
};

export default WalletConnection;
