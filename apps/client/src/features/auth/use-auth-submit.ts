import { authDestination } from "@/config/paths";
import { useToast } from "@/hooks/use-toast";
import { normalizeError } from "@/lib/errors/errors";
import { useNavigate, useSearchParams } from "react-router";

export function useAuthSubmit<T>(
  submit: (value: T) => Promise<unknown>,
  errorTitle: string,
) {
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  return async ({ value }: { value: T }) => {
    try {
      await submit(value);
    } catch (error) {
      toast({
        title: errorTitle,
        description: normalizeError(error).message,
        variant: "destructive",
      });
      return;
    }
    await navigate(authDestination(searchParams.get("redirectTo")));
  };
}
