"use client";

import { signOut, useSession } from "next-auth/react";
import { useState } from "react";

export default function UserMenu() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  if (!session?.user) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full border border-gold/50 bg-grey-900 px-3 py-1.5 hover:bg-grey-800 transition-colors"
      >
        <div className="h-6 w-6 rounded-full bg-gold/20" />
        <span className="text-xs font-medium text-grey-100">
          {session.user.name || session.user.email?.split("@")[0]}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-lg bg-grey-900 border border-grey-700 shadow-lg z-50">
          <div className="px-4 py-3 border-b border-grey-700">
            <p className="text-sm text-grey-400">Signed in as</p>
            <p className="text-sm font-medium text-grey-100">{session.user.email}</p>
          </div>
          <button
            onClick={async () => {
              await signOut({ redirect: true, redirectUrl: "/login" });
            }}
            className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-grey-800 transition-colors"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
