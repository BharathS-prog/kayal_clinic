import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface ClinicImageProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
}

export function ClinicImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  containerClassName = '',
  priority = false,
}: ClinicImageProps) {
  const [currentSrc, setCurrentSrc] = useState<string>(src);
  const [loaded, setLoaded] = useState<boolean>(false);
  const [failedAll, setFailedAll] = useState<boolean>(false);

  const handleError = () => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setFailedAll(true);
      setLoaded(true);
    }
  };

  return (
    <div className={`relative overflow-hidden bg-[#F1EFEA] ${containerClassName}`}>
      {!loaded && !failedAll && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#F7F5F2] via-[#ECE9E3] to-[#F7F5F2] animate-pulse"
        />
      )}

      {failedAll ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F7F5F2] to-[#E9EFEF] p-6 text-center text-[#475569]">
          <Sparkles className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
          <span className="text-xs font-medium tracking-wide text-[#0F172A]">{alt}</span>
        </div>
      ) : (
        <img
          src={currentSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={handleError}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  );
}
