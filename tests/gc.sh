#!/bin/sh
# The collector under stress: one each MB, every kind, and after each everything marked again from
# nothing, which must find nothing that was not marked. And the same page with whole collections only.
BIN=${1:-build/browser}; fails=0
run() { env -u WAYLAND_DISPLAY "$@" 2>&1 | grep -a '^<html\|js: ' | grep -ao 'data-g="[^"]*" data-r="[^"]*"\|js: gc.*\|js: write.*'; }
X="xvfb-run -a timeout 600 $BIN --run file://$PWD/tests/check/gcgen.html"
o=$(run CAUSTIC_GC_STRESS=1 $X#6000); echo "stress: $o"
case "$o" in *js:*) fails=1;; *'data-r="bad 0"'*) ;; *) fails=1;; esac
case "$o" in *"minor 0"*|*"steps 0"*) echo "FAIL: not every kind (no userfaultfd here?)"; fails=1;; esac
o=$(run CAUSTIC_GC_WHOLE=1 $X); echo "whole: $o"
case "$o" in *'minor 0 '*'steps 0" data-r="bad 0"'*) ;; *) fails=1;; esac
o=$(run $X); echo "as it is: $o"
case "$o" in *'data-r="bad 0"'*) ;; *) fails=1;; esac
[ $fails = 0 ] && echo "gc: all checks pass"
exit $fails
