import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

const NotificationContext = createContext();

let idCounter = 0;

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const timersRef = useRef({});

  const addNotification = useCallback(({ type = 'info', title, message, duration = 4000 }) => {
    const id = ++idCounter;
    setNotifications((prev) => [...prev, { id, type, title, message }]);

    if (duration > 0) {
      timersRef.current[id] = setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        delete timersRef.current[id];
      }, duration);
    }
    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification }}>
      {children}
      <NotificationContainer notifications={notifications} onClose={removeNotification} />
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext);
}

const ICON_MAP = {
  success: 'fa-check-circle',
  error: 'fa-times-circle',
  warning: 'fa-exclamation-triangle',
  info: 'fa-info-circle',
};

function NotificationContainer({ notifications, onClose }) {
  return (
    <div className="notif-container">
      {notifications.map((n) => (
        <div key={n.id} className={`notif-toast notif-${n.type}`}>
          <div className="notif-icon">
            <i className={`fas ${ICON_MAP[n.type] || ICON_MAP.info}`} />
          </div>
          <div className="notif-body">
            {n.title && <strong className="notif-title">{n.title}</strong>}
            {n.message && <span className="notif-message">{n.message}</span>}
          </div>
          <button className="notif-close" onClick={() => onClose(n.id)}>
            <i className="fas fa-times" />
          </button>
          <div className="notif-progress" />
        </div>
      ))}
    </div>
  );
}
