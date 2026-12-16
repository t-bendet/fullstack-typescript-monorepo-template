type MetadataProps = {
  title: string;
  description: string;
  noIndex?: boolean;
};

const SITE_NAME = "Full-stack TypeScript template";

export const Metadata = ({
  title,
  description,
  noIndex = false,
}: MetadataProps) => {
  const resolvedTitle = `${title} | ${SITE_NAME}`;
  const location = globalThis.location;
  return (
    <>
      <title>{resolvedTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={resolvedTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      {location && (
        <meta property="og:url" content={location.origin + location.pathname} />
      )}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={resolvedTitle} />
      <meta name="twitter:description" content={description} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
    </>
  );
};
