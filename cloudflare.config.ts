import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "fitnesshub",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-11-06",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*", "!/exercises/*", "!/downloads/*", "!/fitlifehub-logo.png"],
    },
    env: {
      ASSETS: bindings.assets(),
      // Build variables supply non-secret runtime bindings for every Git deploy.
      // The first deploy can run without a final URL; set these before launch.
      APP_URL: process.env.APP_URL ? bindings.text(process.env.APP_URL) : undefined,
      NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ? bindings.text(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
      NEXT_PUBLIC_SUPPORT_EMAIL: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ? bindings.text(process.env.NEXT_PUBLIC_SUPPORT_EMAIL) : undefined,
      NEXT_PUBLIC_LEGAL_NAME: process.env.NEXT_PUBLIC_LEGAL_NAME ? bindings.text(process.env.NEXT_PUBLIC_LEGAL_NAME) : undefined,
      NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE: process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE ? bindings.text(process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE) : undefined,
      NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID ? bindings.text(process.env.NEXT_PUBLIC_GA_ID) : undefined,
      NEXT_PUBLIC_CLARITY_ID: process.env.NEXT_PUBLIC_CLARITY_ID ? bindings.text(process.env.NEXT_PUBLIC_CLARITY_ID) : undefined,
      APP_TITLE: bindings.text(process.env.APP_TITLE || "MyFitLifeHub"),
      OPENROUTER_MODEL: process.env.OPENROUTER_MODEL ? bindings.text(process.env.OPENROUTER_MODEL) : undefined,
      OPENROUTER_BASE_URL: process.env.OPENROUTER_BASE_URL ? bindings.text(process.env.OPENROUTER_BASE_URL) : undefined,
    },
  }),
});
