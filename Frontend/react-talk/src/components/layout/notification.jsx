function Notification() {
  return (
    /* Full-viewport layer so drawer-end anchors to the screen edge (narrow w-[75px] broke the panel on Home). */
    <div className="drawer drawer-end fixed inset-0 z-[60] pointer-events-none">
      <input id="notification-drawer" type="checkbox" className="drawer-toggle" />

      {/* Pass-through except the bell — clicks reach the page behind */}
      <div className="drawer-content pointer-events-none">
        <label
          htmlFor="notification-drawer"
          className="btn btn-ghost btn-circle pointer-events-auto fixed right-4 top-4 z-[61] border dark:border-slate-600/60 dark:bg-slate-800 bg-cyan-100 text-base-content shadow-lg lg:right-4 lg:top-4"
          aria-label="Open notifications"
        >
                    <div className="indicator">
                        {/* Bell Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6" fill="none"
                            viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>

                        {/* Badge */}
                        <span className="badge badge-sm badge-primary indicator-item">3</span>
                    </div>
        </label>
      </div>

      {/* Slide-over + overlay — must receive pointer events when open */}
      <div className="drawer-side pointer-events-auto">
        <label
          htmlFor="notification-drawer"
          aria-label="Close notifications"
          className="drawer-overlay"
        />
        <ul className="menu bg-base-200 text-base-content min-h-full w-80 max-w-[85vw] border-l border-base-300 p-4 dark:border-neutral-700">
          <li>
            <a>Notification 1</a>
          </li>
          <li>
            <a>Notification 2</a>
          </li>
          <li>
            <a>Notification 3</a>
          </li>
        </ul>
      </div>
    </div>
  );
}


export default Notification