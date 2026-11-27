import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersResponseStoreServiceBindingConfig } from "@vinext/cloudflare/cache/config";

const responseStore = await createWorkersResponseStoreServiceBindingConfig({
  worker: {
    name: "fxrebate-response-store",
    compatibilityDate: "2026-11-25",
  },
  bucket: "fxrebate-response-store-cache-bodies",
});

export const responseStoreServiceBinding =
  responseStore.serviceBindingWorker;

export default defineConfig({
  worker: defineWorker({
    ...responseStore.applicationWorker,

    name: "fxrebate-frontend",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-11-25",
    compatibilityFlags: ["nodejs_compat"],

    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },

    env: {
      ...responseStore.applicationWorker.env,

      // Cloudflare resources
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),

//       // Cloudflare R2 configuration
//       CLOUDFLARE_R2_ENDPOINT: bindings.secret(),
//       CLOUDFLARE_R2_BUCKET: bindings.secret(),
//       CLOUDFLARE_R2_PUBLIC_URL: bindings.secret(),
//
//       // Cloudflare R2 credentials
//       CLOUDFLARE_R2_ACCESS_KEY_ID: bindings.secret(),
//       CLOUDFLARE_R2_SECRET_ACCESS_KEY: bindings.secret(),
//
//       // Cache revalidation
//       REVALIDATE_SECRET: bindings.secret(),
//
//       // Superadmin
//       SUPER_ADMIN_EMAIL: bindings.secret(),
//       SUPER_ADMIN_NAME: bindings.secret(),
//
//       // JWT
//       JWT_SECRET: bindings.secret(),
//       //API URL
//       API_URL: bindings.secret(),
    },
  }),
});
