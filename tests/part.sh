#!/bin/sh
# Beginnings of compressed bodies, at every length (tests/test_part.cst). From the checkout.
caustic -q -O1 --path .caustic/deps tests/test_part.cst -o build/test_part || exit 1
mkdir -p build/part; fails=0; n=0
cat tests/check/*.html | head -c 60000 > build/part/all
i=0; while [ $i -lt 1200 ]; do echo "<p class=f>filler $((i * 7919)) <b>text</b> that takes room</p>"; i=$((i+1)); done > build/part/rep
head -c 30000 build/browser > build/part/bin; head -c 6000 /dev/urandom > build/part/rnd; printf x > build/part/one
for f in all rep bin rnd one; do
  P=build/part/$f
  for q in 1 5 11; do
    if command -v brotli > /dev/null; then brotli -q $q -c $P > $P.br; C=$P.br; ./build/test_part b $P.br $P $((1 + $(stat -c %s $C) / 60)) || { echo "FAIL brotli -q $q $f"; fails=$((fails+1)); }; n=$((n+1)); fi
  done
  for q in 1 9 19; do
    if command -v zstd > /dev/null; then zstd -q -$q -c $P > $P.zst; C=$P.zst; ./build/test_part z $P.zst $P $((1 + $(stat -c %s $C) / 60)) || { echo "FAIL zstd -$q $f"; fails=$((fails+1)); }; n=$((n+1)); fi
  done
  for q in 1 6 9; do gzip -$q -c $P > $P.gz; C=$P.gz; ./build/test_part g $P.gz $P $((1 + $(stat -c %s $C) / 60)) || { echo "FAIL gzip -$q $f"; fails=$((fails+1)); }; n=$((n+1)); done
done
[ $fails = 0 ] && echo "part: $n bodies, every beginning says a beginning"
exit $fails
