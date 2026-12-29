import { ApplicationFooter } from "./ApplicationFooter";

type SiteFooterProps = {
  className?: string;
};

export function SiteFooter({ className = "" }: SiteFooterProps) {
  return <ApplicationFooter className={className} />;
}