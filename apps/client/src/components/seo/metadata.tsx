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
  return (
    <>
      <title>{resolvedTitle}</title>
      <meta name="description" content={description} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
    </>
  );
};
