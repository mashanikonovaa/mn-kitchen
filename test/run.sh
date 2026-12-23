#!/bin/sh
# Проверка подбора по холодильнику. На маке нет Node.js, поэтому гоняем встроенным osascript.
cd "$(dirname "$0")" && cat ../src/pantry.js pantry.test.js | osascript -l JavaScript -
