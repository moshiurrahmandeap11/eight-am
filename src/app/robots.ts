import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/en", "/ru"],
        disallow: [
          "/en/dashboard",
          "/ru/dashboard",
          "/en/login",
          "/ru/login",
          "/en/register",
          "/ru/register",
          "/en/forgot-password",
          "/ru/forgot-password",
          "/en/reset-password",
          "/ru/reset-password",
          "/en/verify-email",
          "/ru/verify-email",
          "/api/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
