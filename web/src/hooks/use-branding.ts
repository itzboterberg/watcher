import useSWR from "swr";

export type Branding = {
  app_name: string | null;
  logo_url: string | null;
  favicon_url: string | null;
};

export function useBranding() {
  const { data, mutate } = useSWR<Branding>("branding", {
    revalidateOnFocus: false,
  });
  return { branding: data, mutate };
}
