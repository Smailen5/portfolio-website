import { CURRICULUM_FILES } from '@/data/curriculum';

interface CurriculumDownloadProps {
  closeSideBar?: () => void;
}

export const CurriculumDownload = ({
  closeSideBar,
}: CurriculumDownloadProps) => {
  // Handler per il click sul download
  const handleDownload = () => {
    closeSideBar?.();
  };

  return (
    <details className="dropdown lg:dropdown-end">
      <summary className="m-1 text-base font-semibold lg:cursor-pointer">
        Curriculum
      </summary>

      <ul className="dropdown-content menu bg-base-300 border-primary/40 z-10 mt-4 w-auto rounded-lg border p-2 shadow-sm">
        {CURRICULUM_FILES.map(cv => (
          <li key={cv.href}>
            <a
              href={cv.href}
              download={cv.fileName}
              onClick={handleDownload}
              className="focus-visible:ring-primary hover:text-primary text-nowrap hover:rounded-sm hover:bg-transparent focus-visible:ring-2"
            >
              {cv.label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
};
