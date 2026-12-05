/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  /** CarImages API key (primary car-image provider). */
  readonly VITE_CARIMAGES_API_KEY?: string;
  /** Path of the server-side proxy to carimage.dev (backup provider). */
  readonly VITE_CARIMAGE_DEV_PROXY?: string;
}
