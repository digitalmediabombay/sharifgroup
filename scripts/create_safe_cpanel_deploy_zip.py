#!/usr/bin/env python3
"""
Creates a SAFE cPanel deployment zip (cpanel_safe_deploy.zip) in the parent NEW FOLDER/
directory so live blogs, leads, DB config, and uploads on cPanel are NEVER overwritten.
"""

import os
import zipfile

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_ZIP = os.path.join(os.path.dirname(BASE_DIR), "cpanel_safe_deploy.zip")

INCLUDE_ROOT_FILES = {
    ".htaccess",
    "404.html",
    "dashboard.html",
    "favicon.ico",
    "favicon.png",
    "favicon.svg",
    "index.php",
    "robots.txt",
    "sitemap-sync.php",
    "sitemap.php",
    "sitemap.xsl",
}

INCLUDE_DIRS = [
    "src",
    "assets/css",
    "assets/js",
    "assets/locales",
    "assets/media",
    "assets/images",
    "assets/videos",
]

INCLUDE_EXACT_FILES = [
    "admin/dashboard.html",
    "admin/site-content.html",
    "admin/api/site-content-lib.php",
    "admin/api/site-content-get.php",
    "admin/api/site-content-save.php",
    "admin/api/site-content-publish.php",
    "admin/api/site-content-rollback.php",
    "admin/api/webinars-regen.php",
    "admin/api/homepage-regen.php",
]

EXCLUDE_SUBPATHS = {
    "assets/images/uploads",
    "assets/data",
}


def main():
    added = 0
    with zipfile.ZipFile(OUT_ZIP, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        # 1. Root files
        for fn in sorted(INCLUDE_ROOT_FILES):
            fp = os.path.join(BASE_DIR, fn)
            if os.path.isfile(fp):
                zf.write(fp, fn)
                added += 1

        # 2. Exact admin files
        for rel in INCLUDE_EXACT_FILES:
            fp = os.path.join(BASE_DIR, rel.replace("/", os.sep))
            if os.path.isfile(fp):
                zf.write(fp, rel)
                added += 1

        # 3. Directories (excluding live uploads/data)
        for d in INCLUDE_DIRS:
            dp = os.path.join(BASE_DIR, d.replace("/", os.sep))
            if not os.path.isdir(dp):
                continue
            for r, dirs, files in os.walk(dp):
                rel_r = os.path.relpath(r, BASE_DIR).replace("\\", "/")
                if any(rel_r == ex or rel_r.startswith(ex + "/") for ex in EXCLUDE_SUBPATHS):
                    dirs[:] = []
                    continue
                for fn in sorted(files):
                    fp = os.path.join(r, fn)
                    arc = os.path.relpath(fp, BASE_DIR).replace("\\", "/")
                    zf.write(fp, arc)
                    added += 1

    size_mb = os.path.getsize(OUT_ZIP) / (1024 * 1024)
    print(f"Created {OUT_ZIP} ({added} files, {size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
