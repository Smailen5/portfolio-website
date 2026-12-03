import { API_URL } from '@/shared/constants/api';
import { Project } from '@/shared/types/projects';
import { getLiveUrl } from '@/shared/utils/getLiveUrl';
import { getProjectYear } from '@/shared/utils/getProjectYear';
import { nameCorrect } from '@/shared/utils/nameCorrect';
import { useMemo, useState } from 'react';

/**
 * Componente CardProject - Card per visualizzare un singolo progetto
 *
 * Mostra:
 * - Immagine di anteprima incorniciata (cliccabile → GitHub README)
 * - Nome progetto (formattato con nameCorrect)
 * - Descrizione breve
 * - Lista tecnologie utilizzate (badge ordinati alfabeticamente)
 * - Pulsanti "Live Site" (disabilitato se il link manca) e "GitHub"
 *
 * @param {Project} props - Dati del progetto da visualizzare
 */
export const CardProject = ({
  name,
  description,
  technologies,
  imagesUrl,
  repoUrl,
  readmeContent,
  createdAt,
}: Project) => {
  const sortedTechnologies = useMemo(() => {
    if (!technologies) return [];
    return [...technologies].sort((a, b) => a.localeCompare(b));
  }, [technologies]);

  const formattedName = nameCorrect(name);
  const imagePreview = imagesUrl[0];
  const [imgSrc, setImgSrc] = useState<string | undefined>(imagePreview);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(!imagePreview);
  const liveUrl = getLiveUrl(readmeContent);
  const year = getProjectYear(createdAt);

  const handleImageError = () => {
    if (imagePreview && imgSrc === imagePreview && API_URL) {
      setIsLoaded(false);
      setImgSrc(`${API_URL}${imagePreview}`);
      return;
    }
    setHasError(true);
  };

  return (
    //* PROGETTO SINGOLO */
    <article className="card bg-base-300 w-full rounded-lg shadow-sm">
      <figure className="relative p-4">
        <a
          href={repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visualizza il progetto ${formattedName} su GitHub`}
          className="border-primary/40 block w-full overflow-hidden rounded-lg border"
        >
          {hasError ? (
            <div className="bg-base-200 text-base-content/60 flex aspect-video items-center justify-center text-sm">
              Anteprima non disponibile
            </div>
          ) : (
            <img
              key={imagePreview}
              src={imgSrc}
              alt={`Screenshot del progetto ${formattedName}`}
              onLoad={() => setIsLoaded(true)}
              onError={handleImageError}
              className={`aspect-video w-full object-cover object-top motion-safe:transition-[scale,opacity] motion-safe:duration-500 motion-reduce:transition-none lg:hover:scale-105 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
              loading="lazy"
            />
          )}
        </a>
        {year && (
          <span className="badge badge-outline border-primary/40 bg-base-100/80 absolute top-5 right-5 rounded-md text-xs backdrop-blur-sm">
            {year}
          </span>
        )}
      </figure>
      <div className="card-body gap-4 p-4 pt-0">
        <div className="space-y-1">
          <h3 className="card-title text-base uppercase">{formattedName}</h3>
          <p className="line-clamp-2">{description}</p>
        </div>

        {/* array delle tecnologie utilizzate */}
        {sortedTechnologies.length > 0 ? (
          <ul className="flex flex-wrap gap-2 uppercase">
            {sortedTechnologies.map(tech => (
              <li
                key={tech}
                className="badge badge-outline border-primary/40 rounded-md text-[0.625rem] font-extrabold"
              >
                {tech}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm italic opacity-70">
            Nessuna tecnologia disponibile
          </p>
        )}

        <div className="flex gap-2">
          {liveUrl ? (
            <a
              href={liveUrl}
              className="btn btn-primary flex-1 rounded-md"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Apri la demo live di ${formattedName}`}
            >
              Demo live
            </a>
          ) : (
            <button
              type="button"
              className="btn btn-primary flex-1 rounded-md"
              disabled
              aria-label={`Demo live di ${formattedName} non disponibile`}
            >
              Demo live
            </button>
          )}
          <a
            href={repoUrl}
            className="btn btn-outline btn-primary flex-1 rounded-md"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Apri il repository GitHub di ${formattedName}`}
          >
            GitHub
          </a>
        </div>
      </div>
    </article>
  );
};
