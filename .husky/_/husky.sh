#!/bin/sh
if [ -z "$husky_skip_init" ]; then
  if [ "$(basename -- "$0")" = "husky.sh" ]; then
    return
  fi
  set -e
  husky_skip_init=1
  . "$0"
fi
