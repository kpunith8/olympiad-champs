import path from "node:path";
import { fileURLToPath } from "node:url";

const directory = path.dirname(fileURLToPath(import.meta.url));
const config = {
  webpack(config) {
    config.resolve.alias["@kinde-oss/kinde-auth-nextjs/server$"] = path.join(
      directory,
      "auth.js",
    );
    config.resolve.alias["@kinde-oss/kinde-auth-nextjs/components$"] =
      path.join(directory, "auth-components.js");
    config.resolve.alias["@/server/learning/profile$"] = path.join(
      directory,
      "profile.js",
    );
    config.resolve.alias["@neondatabase/serverless$"] = path.join(
      directory,
      "database.js",
    );

    return config;
  },
};

export default config;
