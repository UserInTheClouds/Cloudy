import React from 'react';
import { NavLink } from 'react-router-dom';
import { SignedIn, UserButton, useUser } from '@clerk/clerk-react';
import { LayoutDashboard, MessageSquare, FileText, Search, Sparkles } from 'lucide-react';

const Sidebar = () => {
  const { user } = useUser();
  const initial = user?.firstName?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || 'U';

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Chat & QA', path: '/chat', icon: MessageSquare },
    { name: 'Generate', path: '/generate', icon: FileText },
    { name: 'Search Clauses', path: '/search', icon: Search },
  ];

  return (
    <aside className="w-64 glass-panel border-l-0 border-t-0 border-b-0 border-r-white/10 flex flex-col h-full relative z-20">
      <div className="p-6 flex items-center gap-3 border-b border-zinc-800">

        <div className="w-10 h-10 rounded-sm bg-white flex items-center justify-center relative shadow-[0_0_15px_rgba(255,255,255,0.1)]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-black mt-1">
            <path d="M6.5 17.5C4.01472 17.5 2 15.4853 2 13C2 10.7712 3.61906 8.92027 5.7486 8.56199C6.42593 5.42171 9.17226 3 12.5 3C16.1437 3 19.1837 5.75053 19.8291 9.27702C21.6191 9.6975 23 11.2721 23 13.1667C23 15.2838 21.2838 17 19.1667 17H6.5Z" fill="currentColor" />
            <rect x="7" y="8" width="10" height="1.5" rx="0.75" fill="white" />
            <rect x="7" y="11.5" width="4" height="1.5" rx="0.75" fill="white" />
            <rect x="13" y="11.5" width="4" height="1.5" rx="0.75" fill="white" />
          </svg>
          <div className="absolute -top-1.5 -right-1.5">
            <Sparkles className="w-4 h-4 text-white fill-white drop-shadow-md" />
          </div>
        </div>

        <h1 className="font-logo font-bold text-2xl tracking-wide text-white">
          Cloudy<span className="text-zinc-500">.</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-300 font-medium ${isActive
                ? 'bg-zinc-900 text-white border border-zinc-800'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </NavLink>
        ))}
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
