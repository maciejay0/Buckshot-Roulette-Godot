#!/bin/sh
set -e
cd "$(dirname "$0")/src"
{
  printf '<!DOCTYPE html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="theme-color" content="#0a0909"><title>恶魔轮盘 · Buckshot Reborn</title>\n'
  printf '<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="恶魔轮盘"><meta name="format-detection" content="telephone=no">\n'
  printf '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&display=swap" rel="stylesheet">\n<style>\n'
  cat style.css
  printf '</style></head><body>\n'
  cat body.html
  printf '<script>\n'
  cat a_head.js rules.js text.js text_v23.js taunts.js text_ja.js text_v28.js text_v29.js text_v30.js text_v31.js text_v32.js text_v33.js text_v34.js text_v35.js text_v36.js text_v38.js text_v39.js text_v40.js text_v41.js text_v42.js text_v43.js text_v44.js text_v45.js text_v46.js text_v47.js b_core.js engine.js runtime.js game.js game30.js game31.js game33.js game34.js game35.js game36.js game39.js game40.js game41.js game42.js game43.js game44.js game45.js game46.js game47.js game48.js game29.js
  printf '</script></body></html>\n'
} > ../index.html
cp pwa/* ../
