#!/bin/sh
# The compiled-script cache trimmed to a size: the same scripts go, oldest first, as the way that
# read the directory again for each one, in two reads of it instead of hundreds.
# Run from the checkout, after `caustic-mk build browser`.
cd "$(dirname "$0")/.."
B=build/trimtest; fails=0
make_cache() {
    rm -rf "$1"; mkdir -p "$1"
    # 300 scripts of 1-3 files, 1000 bytes each, each script a minute older than the next.
    i=0
    while [ $i -lt 300 ]; do
        k=$(printf '%032x' $((i * 2654435761 % 4294967296)))
        f=0; nf=$((i % 3 + 1))
        while [ $f -lt $nf ]; do
            head -c 1000 /dev/zero > "$1/$k.$f"
            touch -d "@$((1700000000 + i * 60))" "$1/$k.$f"
            f=$((f + 1))
        done
        i=$((i + 1))
    done
}
for mode in new old; do
    make_cache $B/$mode
    if [ $mode = old ]; then E=CAUSTIC_SLOW=1; else E=X=1; fi
    env $E ./build/browser --trim-cache $B/$mode 300000 > $B/$mode.out
    echo "$mode: $(cat $B/$mode.out)"
    ls $B/$mode | sort > $B/$mode.left
done
if cmp -s $B/new.left $B/old.left; then echo "trim: the same files are left"; else echo "trim: DIFFERENT files left"; fails=1; fi
total=$(du -cb $B/new/* | tail -1 | cut -f1)
if [ "$total" -le 300000 ]; then echo "trim: $total bytes left, under the limit"; else echo "trim: $total bytes left, OVER"; fails=1; fi
exit $fails
