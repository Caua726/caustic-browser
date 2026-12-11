#!/bin/sh
# Documents parsed in pieces are the ones parsed whole. From the checkout: sh tests/tree.sh
caustic -q -O1 tests/test_tree.cst -o build/test_tree || exit 1
./build/test_tree tests/check/*.html
