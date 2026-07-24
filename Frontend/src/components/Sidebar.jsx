import React from 'react';
import { NavLink } from 'react-router-dom';
import { SignedIn, UserButton, useUser } from '@clerk/clerk-react';
import { LayoutDashboard, MessageSquare, FileText, Search, Sparkles, X } from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useUser();
  const initial = user?.firstName?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || 'U';

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Chat & QA', path: '/chat', icon: MessageSquare },
    { name: 'Generate', path: '/generate', icon: FileText },
    { name: 'Search Clauses', path: '/search', icon: Search },
  ];

  return (
    <aside className={`
      w-64 glass-panel border-l-0 border-t-0 border-b-0 border-r-white/10 flex flex-col h-full z-50
      fixed md:relative transition-transform duration-300 ease-in-out
      ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
    `}>
      <div className="p-6 flex items-center justify-between gap-3 border-b border-zinc-800">

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center relative shadow-[0_0_15px_rgba(255,255,255,0.1)]">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-1">
            <path d="M6.5 17.5C4.01472 17.5 2 15.4853 2 13C2 10.7712 3.61906 8.92027 5.7486 8.56199C6.42593 5.42171 9.17226 3 12.5 3C16.1437 3 19.1837 5.75053 19.8291 9.27702C21.6191 9.6975 23 11.2721 23 13.1667C23 15.2838 21.2838 17 19.1667 17H6.5Z" fill="white" />
            <rect x="8" y="8" width="2" height="2" fill="black" />
            <rect x="14" y="8" width="2" height="2" fill="black" />
            <rect x="8" y="12" width="1.5" height="1.5" fill="black" />
            <rect x="9.5" y="13.5" width="1.5" height="1.5" fill="black" />
            <rect x="11" y="13.5" width="2" height="1.5" fill="black" />
            <rect x="13" y="13.5" width="1.5" height="1.5" fill="black" />
            <rect x="14.5" y="12" width="1.5" height="1.5" fill="black" />
          </svg>
        </div>

        <h1 className="font-logo font-bold text-2xl tracking-wide text-white">
          Cloudy<span className="text-zinc-500">.</span>
        </h1>
        </div>

        <button 
          onClick={onClose}
          className="md:hidden text-zinc-400 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-2 mt-4 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                  ? 'bg-indigo-500/10 text-white border border-indigo-500/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="glass-panel rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3 relative w-full">
            <SignedIn>
              <div className="w-10 h-10 rounded-sm bg-zinc-800 border border-zinc-700 text-white flex items-center justify-center font-bold text-lg shrink-0">
                {initial}
              </div>

              <div className="absolute left-0 top-0 w-10 h-10 opacity-0 overflow-hidden cursor-pointer z-10">
                <UserButton appearance={{ elements: { userButtonAvatarBox: "w-10 h-10" } }} afterSignOutUrl="/" />
              </div>

              <div className="flex flex-col truncate overflow-hidden">
                <span className="text-sm font-medium text-white truncate">{user?.fullName || user?.username || 'My Account'}</span>
                <span className="text-xs text-zinc-500">Manage Profile</span>
              </div>
            </SignedIn>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
