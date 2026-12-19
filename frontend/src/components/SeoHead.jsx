import { useEffect } from "react";

const upsertMeta = (attrName, attrVal, content) => {
    if (!content) return;
    let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
    if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
    }
    el.setAttribute("content", content);
};

const upsertLink = (rel, href) => {
    if (!href) return;
    let el = document.querySelector(`link[rel="${rel}"]`);
    if (!el) {
        el = document.createElement("link");
        el.setAttribute("rel", rel);
        document.head.appendChild(el);
    }
    el.setAttribute("href", href);
};

const SeoHead = ({
    title,
    description,
    keywords,
    image,
    url,
    type = "website",
    noIndex = false,
    jsonLd = null,
}) => {
    useEffect(() => {
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        const fullUrl = url || (typeof window !== "undefined" ? window.location.href : "");
        const resolvedImage = image
            ? image.startsWith("http")
                ? image
                : `${origin}${image}`
            : `${origin}/sarthi-logo-new.jpeg`;

        if (title) {
            document.title = title;
            upsertMeta("property", "og:title", title);
            upsertMeta("name", "twitter:title", title);
        }

        if (description) {
            upsertMeta("name", "description", description);
            upsertMeta("property", "og:description", description);
            upsertMeta("name", "twitter:description", description);
        }

        if (keywords) {
            upsertMeta("name", "keywords", keywords);
        }

        upsertMeta("name", "robots", noIndex ? "noindex, nofollow" : "index, follow");
        upsertMeta("property", "og:type", type);
        upsertMeta("property", "og:url", fullUrl);
        upsertMeta("property", "og:image", resolvedImage);
        upsertMeta("name", "twitter:image", resolvedImage);
        upsertLink("canonical", fullUrl);

        const ldScriptId = "sarthi-dynamic-ld";
        const existingScript = document.getElementById(ldScriptId);
        if (jsonLd) {
            const script = existingScript || document.createElement("script");
            script.id = ldScriptId;
            script.type = "application/ld+json";
            script.textContent = JSON.stringify(jsonLd);
            if (!existingScript) {
                document.head.appendChild(script);
            }
        } else if (existingScript) {
            existingScript.remove();
        }
    }, [title, description, keywords, image, url, type, noIndex, jsonLd]);

    return null;
};

export default SeoHead;
