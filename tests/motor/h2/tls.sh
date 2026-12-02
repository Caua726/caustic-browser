#!/bin/bash
# Each kind of TLS server against ours: TLS 1.2 by cipher, curve and signature; TLS 1.3 asked to
# say hello again; and those it has to refuse. Prints one line each. $1 is a directory to work in.
H=$1; export SSL_CERT_FILE=$H/all.pem
t() { N=$1; shift
 openssl s_server -accept 8444 -www -quiet "$@" > $H/ss.log 2>&1 & P=$!; sleep .3
 timeout 20 build/browser --run https://localhost:8444/ > $H/t.out 2>/dev/null
 C=$(rg -a -o 'New, TLSv[0-9.]+, Cipher is [A-Za-z0-9_-]+' $H/t.out | tail -1)
 [ -n "$C" ] || C=$(rg -a -o 'FETCH_ERR_[A-Z]+' $H/t.out | head -1)
 echo "$N: ${C:-no page}"; kill $P 2>/dev/null; wait $P 2>/dev/null; }
R="-key $H/k.pem -cert $H/c.pem"; E2="-key $H/ek.pem -cert $H/ec.pem"; E3="-key $H/ek3.pem -cert $H/ec3.pem"
t rsa-aes128-x25519 $R -tls1_2 -cipher ECDHE-RSA-AES128-GCM-SHA256 -groups X25519
t rsa-aes256-p256 $R -tls1_2 -cipher ECDHE-RSA-AES256-GCM-SHA384 -groups P-256
t rsa-chacha-p384 $R -tls1_2 -cipher ECDHE-RSA-CHACHA20-POLY1305 -groups P-384
t rsa-pkcs1 $R -tls1_2 -cipher ECDHE-RSA-AES128-GCM-SHA256 -sigalgs RSA+SHA256
t rsa-pss $R -tls1_2 -cipher ECDHE-RSA-AES128-GCM-SHA256 -sigalgs rsa_pss_rsae_sha256
t rsa-sha512 $R -tls1_2 -cipher ECDHE-RSA-AES128-GCM-SHA256 -sigalgs RSA+SHA512
t ecdsa-aes128 $E2 -tls1_2 -cipher ECDHE-ECDSA-AES128-GCM-SHA256
t ecdsa-aes256 $E2 -tls1_2 -cipher ECDHE-ECDSA-AES256-GCM-SHA384 -groups P-256
t ecdsa-chacha $E3 -tls1_2 -cipher ECDHE-ECDSA-CHACHA20-POLY1305
t ecdsa-p384 $E3 -tls1_2 -cipher ECDHE-ECDSA-AES256-GCM-SHA384
t ecdsa-p384-13 $E3 -tls1_3
t hrr-p256 $R -tls1_3 -groups P-256
t hrr-p384-sha384 $R -tls1_3 -groups P-384 -ciphersuites TLS_AES_256_GCM_SHA384
t hrr-cookie $R -tls1_3 -groups X25519 -stateless -ciphersuites TLS_AES_128_GCM_SHA256
t plain-13 $R -tls1_3
t refuse-static-rsa $R -tls1_2 -cipher AES256-GCM-SHA384
t refuse-cbc $R -tls1_2 -cipher ECDHE-RSA-AES128-SHA256
