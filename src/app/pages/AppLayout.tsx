import { Outlet, useLocation } from "react-router";
import { useCourse } from "../providers/CourseProvider";
import { AppSidebar } from "../../components/navigation/AppSidebar";
export function AppLayout() {
  const { course, progress, loading, storageWarning } = useCourse();
  const location = useLocation();
  if (loading)
    return (
      <main className="center-state">
        <span className="brand__strings">≡</span>
        <p>Preparando seu curso…</p>
      </main>
    );
  const total = course?.orderedLessonIds.length ?? 0;
  const completed = Object.values(progress?.lessons ?? {}).filter(
    (item) => item.status === "completed" || item.status === "mastered",
  ).length;
  const routeModuleId = location.pathname.match(/\/modules\/([^/]+)/)?.[1];
  const routeLessonId = location.pathname.match(/\/lessons\/([^/]+)/)?.[1];
  const activeModuleId = routeModuleId ?? (routeLessonId ? course?.lessonLocations[routeLessonId]?.moduleId : undefined);
  const modules =
    course?.orderedModuleIds.map((id) => {
      const module = course.modulesById[id];
      const lessons = module.units.flatMap((unit) => unit.lessons);
      const done = lessons.filter(
        (lesson) => progress?.lessons[lesson.id]?.status === "completed",
      ).length;
      return {
        id,
        order: module.order,
        title: module.title,
        progress: `${done}/${lessons.length}`,
        status: (done === lessons.length
          ? "done"
          : id === activeModuleId
            ? "current"
            : "available") as "done" | "current" | "available",
      };
    }) ?? [];
  return (
    <div className="app-shell">
      <AppSidebar
        courseId={course?.raw.course.id}
        modules={modules}
        courseProgress={total ? Math.round((completed / total) * 100) : 0}
      />
      <main id="main-content">
        {storageWarning && (
          <div className="storage-warning" role="status">
            {storageWarning}
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
