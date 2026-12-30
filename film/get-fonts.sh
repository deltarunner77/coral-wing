#!/bin/sh
# Fetch the fonts the page uses, Barlow and Barlow Condensed (SIL Open Font License), into film/fonts.
set -eu
cd "$(dirname "$0")"
mkdir -p fonts
get() { curl -fsS -o "fonts/$1.ttf" "https://fonts.gstatic.com/s/$2.ttf"; }
get 1 barlow/v13/7cHqv4kjgoGqM7E3_-gc4A
get 2 barlow/v13/7cHqv4kjgoGqM7E30-8c4A
get 3 barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873_3E
get 4 barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B46r2_3E
