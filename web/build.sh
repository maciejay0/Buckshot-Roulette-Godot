#!/bin/sh
set -e
cd "$(dirname "$0")/src"
{
  printf '<!DOCTYPE html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="theme-color" content="#0a0909"><title>恶魔轮盘 · Buckshot Reborn</title>\n'
  printf '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&display=swap" rel="stylesheet">\n<style>\n'
  cat style.css
  printf '</style></head><body>\n'
  cat body.html
  printf '<script>\n'
  cat a_head.js rules.js text.js text_v23.js taunts.js text_ja.js text_v28.js text_v29.js text_v30.js text_v31.js text_v32.js b_core.js engine.js runtime.js game.js game30.js game31.js game29.js
  printf '</script></body></html>\n'
} > ../index.html
