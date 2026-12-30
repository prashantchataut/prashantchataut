#!/bin/bash
# Render and encode films one after another, for the site and the README: bash art/render.sh kairos apex
cd "$(dirname "$0")"; export PYTHONDONTWRITEBYTECODE=1
for s in "$@"; do
  echo "start $s $(date +%T)"
  /tmp/art/v/bin/python scenes.py $s 2>&1 | grep -E "Error|line "
  /tmp/art/v/bin/python film.py $s
  /tmp/art/v/bin/python readme.py $s
  echo "done $s $(date +%T)"
done
