import {
  ExternalLinkIcon,
  FileTextIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MessageSquareIcon,
  UsersIcon,
} from './Icons';

const NAV_LINKS = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboardIcon },
  { label: 'Articles', href: '/admin/blogs', icon: FileTextIcon },
  { label: 'Comments', href: '/admin/comments', icon: MessageSquareIcon },
  { label: 'Subscribers', href: '/admin/subscribers', icon: UsersIcon },
  { label: 'Messages', href: '/admin/messages', icon: InboxIcon },
];

export default function AdminLayout({ children }) {
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

  const handleLogout = () => {
    try {
      localStorage.removeItem('thinknest_admin_token');
    } catch {
      // ignore
    }
    window.location.replace('/#/admin/login');
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-screen bg-graphite-bg text-graphite-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 shrink-0 bg-white border-r border-neutral-200">
        <div className="h-16 px-5 flex items-center justify-between border-b border-neutral-200/80">
          <a href="/admin/dashboard" className="inline-flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-[6px] bg-primary-600 flex items-center justify-center text-white font-serif font-medium text-base leading-none">
              T
            </span>
            <span className="text-[17px] font-serif font-medium text-graphite-ink">
              ThinkNest
            </span>
          </a>
          <span className="font-mono text-[11px] text-graphite-muted bg-graphite-raised px-2 py-0.5 rounded-[4px]">
            Admin
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Admin navigation">
          {NAV_LINKS.map(({ label, href, icon: Icon }) => {
            const isActive = currentPath.startsWith(href) || (href === '/admin/blogs' && currentPath.startsWith('/admin/create-blog'));
            return (
              <a
                key={href}
                href={href}
                className={`relative flex items-center gap-2.5 h-9 px-3 rounded-[8px] text-sm transition-colors duration-150 ease-editorial ${
                  isActive
                    ? 'bg-neutral-100 text-graphite-ink font-medium'
                    : 'text-graphite-secondary hover:bg-neutral-50 hover:text-graphite-ink'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2px] bg-primary-600 rounded-r"
                  />
                )}
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary-700' : 'text-graphite-muted'}`} />
                <span>{label}</span>
              </a>
            );
          })}
        </nav>

        <div className="p-3 border-t border-neutral-200/80 space-y-1">
          <a
            href="/#/"
            className="flex items-center gap-2.5 h-9 px-3 rounded-[8px] text-sm text-graphite-secondary hover:bg-neutral-50 hover:text-graphite-ink transition-colors duration-150"
          >
            <ExternalLinkIcon className="w-4 h-4 text-graphite-muted shrink-0" />
            <span>View site</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 h-9 px-3 rounded-[8px] text-sm text-red-600 hover:bg-red-50 transition-colors duration-150"
          >
            <LogOutIcon className="w-4 h-4 shrink-0" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="lg:hidden sticky top-0 z-30 w-full bg-white border-b border-neutral-200">
        <div className="px-4 h-14 flex items-center justify-between gap-4">
          <a href="/admin/dashboard" className="inline-flex items-center gap-2">
            <span className="w-7 h-7 rounded-[6px] bg-primary-600 flex items-center justify-center text-white font-serif font-medium text-base leading-none">
              T
            </span>
            <span className="text-base font-serif font-medium text-graphite-ink">ThinkNest</span>
            <span className="font-mono text-[11px] text-graphite-muted bg-graphite-raised px-1.5 py-0.5 rounded-[4px]">
              Admin
            </span>
          </a>

          <div className="flex items-center gap-2">
            <a
              href="/#/"
              className="h-8 px-2.5 rounded-[6px] border border-neutral-200 text-xs font-medium text-graphite-secondary hover:text-graphite-ink inline-flex items-center gap-1"
            >
              <ExternalLinkIcon className="w-3.5 h-3.5" />
              <span>Site</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="h-8 px-2.5 rounded-[6px] border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 inline-flex items-center gap-1"
            >
              <LogOutIcon className="w-3.5 h-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </div>

        <nav className="flex items-center gap-1 px-4 pb-2.5 overflow-x-auto scrollbar-hide" aria-label="Mobile admin">
          {NAV_LINKS.map(({ label, href, icon: Icon }) => {
            const isActive = currentPath.startsWith(href) || (href === '/admin/blogs' && currentPath.startsWith('/admin/create-blog'));
            return (
              <a
                key={href}
                href={href}
                className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'bg-neutral-100 text-graphite-ink'
                    : 'text-graphite-secondary hover:bg-neutral-50 hover:text-graphite-ink'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-primary-700' : 'text-graphite-muted'}`} />
                <span>{label}</span>
              </a>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="max-w-[1440px] mx-auto p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
