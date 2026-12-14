import { cn } from "@/lib/cn";

type TContainerProps = {
  children: React.ReactNode;
  classes?: string;
};

export const Container = ({ children, classes }: TContainerProps) => {
  return <div className={cn("custom-container", classes)}>{children}</div>;
};
