import { createBrowserRouter, RouterProvider } from 'react-router';
import { CourseProvider } from './app/providers/CourseProvider';
import { ThemeProvider } from './app/providers/ThemeProvider';
import { AppLayout } from './app/pages/AppLayout';
import { HomePage, CoursesPage, CoursePage, ModulePage, LessonPage, PracticePage, LibraryPage, SettingsPage, ImportPage, NotFoundPage } from './app/pages/pages';
const router = createBrowserRouter([{ element: <ThemeProvider><CourseProvider><AppLayout /></CourseProvider></ThemeProvider>, children: [
  { path: '/', element: <HomePage /> }, { path: '/courses', element: <CoursesPage /> }, { path: '/courses/:courseId', element: <CoursePage /> },
  { path: '/courses/:courseId/modules/:moduleId', element: <ModulePage /> }, { path: '/courses/:courseId/lessons/:lessonId', element: <LessonPage /> },
  { path: '/practice', element: <PracticePage /> }, { path: '/library', element: <LibraryPage /> }, { path: '/settings', element: <SettingsPage /> }, { path: '/import', element: <ImportPage /> }, { path: '*', element: <NotFoundPage /> }
]}]);
export function App() { return <RouterProvider router={router} />; }
