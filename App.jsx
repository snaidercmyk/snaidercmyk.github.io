/**
 * App.jsx — Raíz de la aplicación Personal Organizer (React 18 + Vite)
 *
 * Arquitectura de componentes:
 *
 *   App
 *   ├── Sidebar          (navegación principal)
 *   ├── TasksView        (gestión de tareas)
 *   │   ├── TaskFilters
 *   │   ├── TaskList
 *   │   │   └── TaskCard
 *   │   └── TaskModal    (crear / editar)
 *   ├── NotesView        (notas con editor)
 *   │   ├── NotesSidebar (lista + búsqueda)
 *   │   └── NoteEditor   (editor Markdown)
 *   └── HabitsView       (seguimiento de hábitos)
 *       ├── HabitCard    (racha + calendario)
 *       └── HabitModal
 *
 * Gestión de estado: React Query (server state) + Zustand (UI state)
 * Estilo: Tailwind CSS
 * HTTP Client: Axios con interceptores para manejo global de errores
 */

import React, { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Sidebar from "./components/Sidebar";
import LoadingSpinner from "./components/ui/LoadingSpinner";

// Code splitting: cada sección carga bajo demanda
const TasksView  = lazy(() => import("./views/TasksView"));
const NotesView  = lazy(() => import("./views/NotesView"));
const HabitsView = lazy(() => import("./views/HabitsView"));

// ---------------------------------------------------------------------------
// Configuración global de React Query
// ---------------------------------------------------------------------------
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:          1000 * 60 * 5,  // 5 min antes de refetch automático
      retry:              2,
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: (err) => {
        console.error("[Mutation Error]", err?.response?.data?.detail ?? err.message);
      },
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/"        element={<Navigate to="/tasks" replace />} />
                <Route path="/tasks"   element={<TasksView />} />
                <Route path="/notes"   element={<NotesView />} />
                <Route path="/habits"  element={<HabitsView />} />
              </Routes>
            </Suspense>
          </main>
        </div>
        {/* Sistema de notificaciones toast global */}
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
