'use client';

import React, { useState } from 'react';
import {
  Bell,
  ChevronDown,
  Database,
  FileText,
  LogOut,
  Menu,
  RefreshCw,
  Sparkles,
  User,
} from 'lucide-react';
import { UserProfile } from '../lib/supabase';
import { useWorkspaceMode } from '../lib/demo';

interface HeaderProps {
  user: UserProfile | null;
  unreadCount: number;
  refreshing: boolean;
  onRefresh: () => void;
  onOpenNotifications: () => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onOpenReport: () => void;
  onSignOut: () => void;
  onToggleMobileMenu?: () => void;
}

export function Header({
  user,
  unreadCount,
  refreshing,
  onRefresh,
  onOpenNotifications,
  onOpenAuth,
  onOpenProfile,
  onOpenReport,
  onSignOut,
  onToggleMobileMenu,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isDemo, switchMode } = useWorkspaceMode();

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        {onToggleMobileMenu && (
          <button
            type="button"
            className="mobile-menu-button"
            onClick={onToggleMobileMenu}
            aria-label="Toggle navigation menu"
          >
            <Menu size={18} />
          </button>
        )}
        <div className="topbar-title">SoyBuy Procurement Engine</div>
        {isDemo ? (
          <span className="badge badge-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span className="pulse-dot" style={{ background: '#d97706' }} />
            Demo Workspace · Synthetic Data
          </span>
        ) : (
          <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span className="pulse-dot" />
            Real Workspace · Live Database
          </span>
        )}
      </div>

      <div className="topbar-right">
        {/* Workspace Switcher: Real vs Demo */}
        <div
          className="workspace-switcher"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: '#eaeee4',
            border: '1px solid #d4d9cb',
            borderRadius: '20px',
            padding: '2px',
            marginRight: '6px',
          }}
        >
          <button
            type="button"
            onClick={() => switchMode('real')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              fontSize: '11px',
              fontWeight: !isDemo ? 700 : 500,
              borderRadius: '16px',
              border: 'none',
              background: !isDemo ? '#fff' : 'transparent',
              color: !isDemo ? '#27381e' : '#727a6c',
              boxShadow: !isDemo ? '0 1px 3px rgba(0,0,0,0.12)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            title="Switch to Real Workspace (connected to PostgreSQL database)"
          >
            <Database size={12} style={{ color: !isDemo ? '#3c5c2f' : '#8e9687' }} />
            <span>Real Workspace</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode('demo')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              fontSize: '11px',
              fontWeight: isDemo ? 700 : 500,
              borderRadius: '16px',
              border: 'none',
              background: isDemo ? '#3c5c2f' : 'transparent',
              color: isDemo ? '#fff' : '#727a6c',
              boxShadow: isDemo ? '0 1px 3px rgba(0,0,0,0.15)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            title="Switch to Demo Workspace (deterministic synthetic dataset)"
          >
            <Sparkles size={12} style={{ color: isDemo ? '#fde68a' : '#8e9687' }} />
            <span>Demo Workspace</span>
          </button>
        </div>

        {/* Refresh Data */}
        <button
          type="button"
          className="topbar-pill"
          onClick={onRefresh}
          disabled={refreshing}
          title="Synchronize state from Supabase database"
        >
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          <span>{refreshing ? 'Syncing…' : 'Sync'}</span>
        </button>

        {/* Executive Report / Export */}
        <button
          type="button"
          className="topbar-pill"
          onClick={onOpenReport}
          title="Generate executive PDF report from database state"
        >
          <FileText size={13} />
          <span>Executive Report</span>
        </button>

        {/* Notifications Bell */}
        <button
          type="button"
          className="icon-button"
          style={{ position: 'relative' }}
          onClick={onOpenNotifications}
          aria-label="View notifications"
        >
          <Bell size={15} />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '-3px',
                right: '-3px',
                background: '#a54c39',
                color: '#fff',
                fontSize: '9px',
                fontWeight: 700,
                borderRadius: '10px',
                minWidth: '15px',
                height: '15px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 3px',
              }}
            >
              {unreadCount}
            </span>
          )}
        </button>

        <span className="topbar-divider" />

        {/* User Auth / Profile Dropdown */}
        {user ? (
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="topbar-pill"
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <span
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: '#344528',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  fontWeight: 700,
                }}
              >
                {getInitials(user.full_name || user.email)}
              </span>
              <span style={{ fontWeight: 600, fontSize: '11px' }}>
                {user.full_name || user.email.split('@')[0]}
              </span>
              <ChevronDown size={13} />
            </button>

            {menuOpen && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 90 }}
                  onClick={() => setMenuOpen(false)}
                />
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 6px)',
                    width: '240px',
                    background: '#fff',
                    border: '1px solid #d4d7c7',
                    borderRadius: '8px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                    zIndex: 100,
                    padding: '8px 0',
                    fontSize: '12px',
                  }}
                >
                  <div style={{ padding: '8px 14px', borderBottom: '1px solid #e7e9df' }}>
                    <div style={{ fontWeight: 600, color: '#1f241a' }}>{user.full_name || 'Buyer'}</div>
                    <div style={{ fontSize: '11px', color: '#555d4e' }}>{user.email}</div>
                    <div style={{ fontSize: '10px', color: '#727a6c', marginTop: '2px' }}>
                      Org: {user.organization || 'ABT-CPD'} · Role: {user.role || 'Authorized Buyer'}
                    </div>
                  </div>

                  <button
                    type="button"
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#2a3123',
                    }}
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenProfile();
                    }}
                  >
                    <User size={14} />
                    <span>Edit Profile & Password</span>
                  </button>

                  <div style={{ borderTop: '1px solid #e7e9df', margin: '4px 0' }} />

                  <button
                    type="button"
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#a54c39',
                      fontWeight: 600,
                    }}
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="button button-primary"
            style={{ height: '32px', fontSize: '11px', padding: '0 12px' }}
            onClick={onOpenAuth}
          >
            <User size={13} />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
