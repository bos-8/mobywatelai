import manifest from "../../../package.json";

export const APP_DISPLAY_VERSION = process.env.APP_BUILD_DATE
  ? `${manifest.version}+${process.env.APP_BUILD_DATE}`
  : manifest.version;
export const APP_BUILD_YEAR = process.env.APP_BUILD_DATE?.slice(0, 4);
