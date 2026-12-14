import { cn } from "@/lib/cn";

type TSectionProps = {
  children: React.ReactNode;
  classes?: string;
};

export const Section = ({ children, classes }: TSectionProps) => {
  return (
    <section className={cn("mb-30 lg:mb-40", classes)}>{children}</section>
  );
};
