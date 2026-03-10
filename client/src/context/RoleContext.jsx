import React, { createContext, useContext, useState } from 'react';

const RoleContext = createContext();

const ROLES = {
  reporter: { label: 'Reporter', icon: 'fa-user', color: '#6366f1' },
  reviewer: { label: 'Reviewer', icon: 'fa-user-shield', color: '#f59e0b' },
  admin: { label: 'Admin', icon: 'fa-user-cog', color: '#10b981' },
};

export function RoleProvider({ children }) {
  const [role, setRole] = useState('reporter');

  return (
    <RoleContext.Provider value={{ role, setRole, roles: ROLES }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be inside RoleProvider');
  return ctx;
}
