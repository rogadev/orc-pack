#!/bin/sh
# Fetches one pull request's base and head, with their history, into the empty repo at /src.
# This runs in a container of its own, with network access and no token. It takes the commits from
# ReviewBench's mirror, which the judge also uses, and from upstream only when the mirror lacks one.
set -eu
nwo="$1" pr="$2" base="$3" head="$4"

cd /src
git init --quiet .
has_both() { git cat-file -e "$base^{commit}" 2>/dev/null && git cat-file -e "$head^{commit}" 2>/dev/null; }

mirror="https://github.com/review-bench/$(echo "$nwo" | tr / _)"
has_both || git fetch --quiet --no-tags "$mirror" "$base" "$head" || true
has_both || git fetch --quiet --no-tags "https://github.com/$nwo" "$base" "pull/$pr/head" || true
has_both || { echo "neither the mirror nor $nwo has both commits" >&2; exit 1; }
git merge-base "$base" "$head" >/dev/null || { echo "base and head share no history" >&2; exit 1; }
git checkout --quiet --force --detach "$head"
