import { useLocation } from "react-router";

type MetadataProps = {
  title: string;
  description?: string;
  noIndex?: boolean;
};

export const SITE_NAME = "Audiophile";
const DEFAULT_DESCRIPTION =
  "Discover premium headphones, earphones, and speakers from Audiophile.";

export const Metadata = ({
  title,
  description,
  noIndex = false,
}: MetadataProps) => {
  const location = useLocation();
  const resolvedTitle = `${title} | ${SITE_NAME}`;
  const resolvedDescription = description ?? DEFAULT_DESCRIPTION;
  const url = new URL(location.pathname, window.location.origin).href;
  return (
    <>
      <title>{resolvedTitle}</title>
      <meta name="description" content={resolvedDescription} />
      <meta property="og:title" content={resolvedTitle} />
      <meta property="og:description" content={resolvedDescription} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={resolvedTitle} />
      <meta name="twitter:description" content={resolvedDescription} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
    </>
  );
};
