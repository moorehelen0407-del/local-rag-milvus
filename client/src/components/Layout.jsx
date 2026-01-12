import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Database, MessageSquareText, Layers } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const SidebarItem = ({ to, icon: Icon, children }) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                    ? "bg-orange-50 text-orange-600 shadow-sm ring-1 ring-orange-200/50"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            )
        }
    >
        <Icon className="w-4 h-4" />
        {children}
    </NavLink>
);

const Layout = () => {
    return (
        <div className="flex h-screen bg-[#F9FAFB]">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-100 flex flex-col shadow-[2px_0_20px_rgba(0,0,0,0.02)] z-10">
                <div className="p-6">
                    <div className="flex items-center gap-3 font-bold text-lg text-gray-900 tracking-tight">
                        <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-rose-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                            <Layers className="w-5 h-5" />
                        </div>
                        <span>知识库助手</span>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-1">
                    <SidebarItem to="/chat" icon={MessageSquareText}>
                        智能问答
                    </SidebarItem>
                    <SidebarItem to="/knowledge" icon={Database}>
                        知识库管理
                    </SidebarItem>
                </nav>

                <div className="p-4 border-t border-gray-50">
                    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-400 to-purple-500 shadow-md"></div>
                        <div className="text-sm">
                            <p className="font-medium text-gray-700">管理员</p>
                            <p className="text-xs text-gray-400">Admin</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-[#F9FAFB]">
                <div className="max-w-6xl mx-auto p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
