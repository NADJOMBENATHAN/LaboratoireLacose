import { useState, useEffect, useRef, useCallback } from 'react';
import { getMesNotifications, marquerNotificationLue, marquerToutesNotificationsLues } from '../../services/notificationService';

export default function NotificationBell({ solid = false }) {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifs = useCallback(async () => {
    try {
      const data = await getMesNotifications();
      if (data?.notifications) {
        setNotifications(data.notifications);
      }
    } catch {
      // Silently catch to avoid disrupting the header
    }
  }, []);

  useEffect(() => {
    fetchNotifs();
    // Poll every 45s for fresh notifications
    const interval = setInterval(fetchNotifs, 45000);
    return () => clearInterval(interval);
  }, [fetchNotifs]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.lu).length;

  const handleMarkOne = async (id, e) => {
    e.stopPropagation();
    try {
      await marquerNotificationLue(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, lu: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAll = async () => {
    setLoading(true);
    try {
      await marquerToutesNotificationsLues();
      setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={isOpen}
        className={`relative flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
          solid
            ? 'text-slate-700 hover:bg-slate-100 hover:text-brand-800'
            : 'text-white hover:bg-white/10'
        }`}
      >
        <i className="fa-solid fa-bell text-base" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white shadow-sm ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl ring-1 ring-black/5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900 text-sm">Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                  {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                disabled={loading}
                className="text-xs font-medium text-brand-700 hover:text-brand-900 hover:underline disabled:opacity-50"
              >
                Tout marquer comme lu
              </button>
            )}
          </div>

          <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                <i className="fa-regular fa-bell-slash mb-2 text-2xl text-slate-300 block" aria-hidden="true" />
                Aucune notification pour le moment
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={(e) => !n.lu && handleMarkOne(n.id, e)}
                  className={`group flex items-start gap-3 p-3 transition-colors rounded-xl cursor-pointer ${
                    !n.lu ? 'bg-brand-50/60 hover:bg-brand-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs ${
                      !n.lu
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <i className="fa-solid fa-bell" aria-hidden="true" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs leading-relaxed ${!n.lu ? 'font-medium text-slate-900' : 'text-slate-600'}`}>
                      {n.contenu}
                    </p>
                    <span className="mt-1 block text-[10px] text-slate-400">
                      {new Date(n.dateEnvoi).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {!n.lu && (
                    <button
                      type="button"
                      title="Marquer comme lu"
                      onClick={(e) => handleMarkOne(n.id, e)}
                      className="shrink-0 text-brand-600 hover:text-brand-800 text-xs p-1"
                    >
                      <i className="fa-solid fa-check" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
