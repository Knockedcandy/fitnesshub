export default function ExercisePhotoCredit({ photo, className = 'text-[#596b60]' }) {
  if (!photo) return null;
  return <p className={`text-xs leading-relaxed ${className}`}>
    Photo: <a className="underline underline-offset-2 hover:text-[#315940]" href={photo.authorUrl || photo.sourceUrl} target="_blank" rel="noopener noreferrer">{photo.author}</a>
    {photo.title && <> · {photo.title}</>}
    {' · '}<a className="underline underline-offset-2 hover:text-[#315940]" href={photo.licenseUrl} target="_blank" rel="license noopener noreferrer">{photo.licenseName}</a>
    {' · '}<a className="underline underline-offset-2 hover:text-[#315940]" href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">wger source</a>
    {photo.originalUrl && <> · <a className="underline underline-offset-2 hover:text-[#315940]" href={photo.originalUrl} target="_blank" rel="noopener noreferrer">Original</a></>}
    {photo.derivativeUrl && <> · <a className="underline underline-offset-2 hover:text-[#315940]" href={photo.derivativeUrl} target="_blank" rel="noopener noreferrer">Derivative source</a></>}
    {' · unmodified'}
  </p>;
}
