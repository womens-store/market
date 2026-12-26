#!/usr/bin/env python3
"""يبني نسخة الصفحة الرئيسية من preview/index.html (بمسارات الجذر) — للسواب."""
import re,sys,os
SRC='preview/index.html'; OUT=sys.argv[1] if len(sys.argv)>1 else 'preview/root.html'
s=open(SRC,encoding='utf-8').read()
reps=[
 ("<link rel=\"icon\" href=\"../icon-192.png\">","<link rel=\"icon\" href=\"icon-192.png\">"),
 ("<link rel=\"manifest\" href=\"../manifest.json\">","<link rel=\"manifest\" href=\"manifest.json\">"),
 ("<link rel=\"apple-touch-icon\" href=\"../apple-touch-icon.png\">","<link rel=\"apple-touch-icon\" href=\"apple-touch-icon.png\">"),
 ("register('../sw.js')","register('sw.js')"),
 ("const CATALOG='../catalog.json'","const CATALOG='catalog.json'"),
 ("fetch('names.json'","fetch('preview/names.json'"),
 ("fetch('colors.json'","fetch('preview/colors.json'"),
 ('srcset="hero-tall.jpg"','srcset="preview/hero-tall.jpg"'),
 ('src="hero-wide.jpg"','src="preview/hero-wide.jpg"'),
 ('<span class="pv">نسخة معاينة</span>',''),
]
for a,b in reps:
    if a not in s: print('MISS:',a[:40]); sys.exit(1)
    s=s.replace(a,b)
open(OUT,'w',encoding='utf-8').write(s)
print('wrote',OUT,len(s.encode()))
