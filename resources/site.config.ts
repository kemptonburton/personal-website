import { defineWebsite, type WebsiteConfig } from "../src/core/config/defineWebsite";
import config from "./site.config.mjs";

export default defineWebsite(config as WebsiteConfig);
