import { SOCIAL_PROFILES } from '@/data/social';

interface CardErrorProps {
  onRetry: () => void;
}

export const CardError = ({ onRetry }: CardErrorProps) => {
  return (
    <div className="bg-base-300 border-primary/40 flex w-full flex-col items-center rounded-lg border p-4">
      <p className="mb-4">
        Errore nel recupero dei progetti. Riprova piu&apos; tardi.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          className="btn btn-primary rounded-md text-base font-bold"
          onClick={onRetry}
        >
          Riprova
        </button>
        <a
          href={SOCIAL_PROFILES.github.link}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-primary rounded-md text-base font-bold"
        >
          Vedi su {SOCIAL_PROFILES.github.name}
        </a>
      </div>
    </div>
  );
};
