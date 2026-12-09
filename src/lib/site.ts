import siteJson from "../../content/site.json";

export interface SocialLink {
  readonly label: string;
  readonly handle: string;
  readonly url: string;
}

export interface DeveloperCredit {
  readonly name: string;
  readonly url: string;
}

export interface SiteConfig {
  readonly organizationName: string;
  readonly shortName: string;
  readonly campus: string;
  readonly cabinetName: string;
  readonly period: string;
  readonly tagline: string;
  readonly structureTerm: string;
  readonly leadership: readonly string[];
  readonly aspirationHandler: string;
  readonly email: string;
  readonly secretariatAddress: string;
  readonly domain: string;
  readonly socials: readonly SocialLink[];
  readonly developer: DeveloperCredit;
}

export const siteConfig: SiteConfig = siteJson;
