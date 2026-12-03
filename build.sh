#!/bin/sh
# Reconstruit index.html à partir de src/ (même assemblage que l'artefact Claude)
cd "$(dirname "$0")"
{
  printf '<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
  printf '<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#17603a">\n<link rel="icon" href="icons/icon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="icons/icon-180.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Quiz ITSF">\n'
  cat src/head.html
  printf '</head>\n<body>\n'
  cat src/body.html
  printf '<script>\n'
  cat src/bank.js src/sc.js src/app.js
  printf '</script>\n<script>if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js"))</script>\n</body>\n</html>\n'
} > index.html
# change la version du cache à chaque build pour que les téléphones récupèrent la mise à jour
V=$(cat index.html | sha1sum | cut -c1-10)
sed "s/__VERSION__/$V/" src/sw.template.js > sw.js
echo "index.html et sw.js reconstruits (version $V)"
