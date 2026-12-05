"use client";

import { ApplicationsProvider } from "@/context/ApplicationsContext";
import { ProfileProvider } from "@/context/ProfileContext";
import { ToastProvider } from "@/context/ToastContext";
import ToastViewport from "@/components/ui/ToastViewport";

// One place that wires every Context provider around the app (used in app/layout.js).
export default function Providers({ children }) {
  return (
    <ToastProvider>
      <ProfileProvider>
        <ApplicationsProvider>
          {children}
          <ToastViewport />
        </ApplicationsProvider>
      </ProfileProvider>
    </ToastProvider>
  );
}
