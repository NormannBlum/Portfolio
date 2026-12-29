#!/usr/bin/env bash
# Opens the site in Safari on an iPhone and an iPad simulator and takes
# screenshots of the whole device, including the browser bars.
# Usage: screenshots.sh <output directory>
set -euo pipefail

out="$1"
base="http://localhost:4300"
mkdir -p "$out"

# The first device of a kind ("iPhone", "iPad") on the newest installed iOS.
find_device() {
  xcrun simctl list devices available --json | jq -r --arg kind "$1" '
    .devices | to_entries
    | map(select((.key | contains("iOS")) and (.value | length > 0)))
    | sort_by(.key | [scan("[0-9]+") | tonumber]) | last.value
    | map(select(.name | startswith($kind))) | first | .udid'
}

for kind in iPhone iPad; do
  udid="$(find_device "$kind")"
  echo "$kind: $(xcrun simctl list devices | grep "$udid")"
  xcrun simctl bootstatus "$udid" -b

  shoot() {
    xcrun simctl openurl "$udid" "$base$2"
    sleep "${3:-10}"
    xcrun simctl io "$udid" screenshot "$out/$kind-$1.png"
  }

  # The first start of Safari is slow. This picture is overwritten below.
  shoot home "/" 45

  shoot home "/"
  shoot menu "/?click=.hamburger"
  shoot contact "/?click=.hamburger&click=%23main-menu%20a%5Bhref%3D%22%23contact-section%22%5D"
  shoot policy "/policy"

  xcrun simctl shutdown "$udid"
done
