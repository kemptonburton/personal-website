import path from "node:path";
import { discoverAreaCategories } from "../src/core/content/discoverAreaCategories.mjs";
export default {
  brand: { name: "Kempton Burton", shortName: "KB", description: "Engineering projects, software, and field notes by Kempton Burton." },
  header: {
    label: "Kempton Burton", mark: "KB", image: "/brand/kb-photo.jpg",
    tab: { icon: "/brand/kb-favicon.png?v=2" },
    navigation: [{label: "Posts", href: "/posts"}, {label: "About", href: "/about"}],
    search: {scope: "site", label: "Search this site..."},
  },
  ...discoverAreaCategories(path.resolve(process.cwd(), "resources/area-categories")),
  docs: [],
  customPages: [{route: "/dashboard", title: "Dashboard", component: "pages/dashboard.tsx"}],
};
