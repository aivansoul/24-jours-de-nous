#!/usr/bin/env bash

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ASSET_ROOT="${PROJECT_ROOT}/public/assets"
SOURCE_ROOT="${SOURCE_ROOT:-${PROJECT_ROOT}/source-assets}"

WELCOME_SOURCE="${WELCOME_SOURCE:-${SOURCE_ROOT}/welcome-scene.png}"
CALENDAR_SOURCE="${CALENDAR_SOURCE:-${SOURCE_ROOT}/calendar-scene.png}"
DRAWER_SOURCE="${DRAWER_SOURCE:-${SOURCE_ROOT}/drawer-panel.png}"
GIFTS_SOURCE="${GIFTS_SOURCE:-${SOURCE_ROOT}/gift-board.png}"

for executable in magick cwebp avifenc; do
  if ! command -v "${executable}" >/dev/null 2>&1; then
    echo "Missing required executable: ${executable}" >&2
    exit 1
  fi
done

for source_file in "${WELCOME_SOURCE}" "${CALENDAR_SOURCE}" "${DRAWER_SOURCE}" "${GIFTS_SOURCE}"; do
  if [[ ! -f "${source_file}" ]]; then
    echo "Missing source image: ${source_file}" >&2
    exit 1
  fi
done

mkdir -p \
  "${ASSET_ROOT}/backgrounds" \
  "${ASSET_ROOT}/calendar" \
  "${ASSET_ROOT}/gifts" \
  "${ASSET_ROOT}/textures"

WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/advent-assets.XXXXXX")"
cleanup() {
  if [[ -n "${WORK_DIR:-}" && -d "${WORK_DIR}" ]]; then
    rm -rf -- "${WORK_DIR}"
  fi
}
trap cleanup EXIT

encode_pair() {
  local input_png="$1"
  local output_stem="$2"
  local webp_quality="${3:-86}"
  local avif_quality="${4:-78}"

  cwebp -quiet -q "${webp_quality}" -m 6 -metadata none \
    "${input_png}" -o "${output_stem}.webp"
  avifenc --speed 6 --qcolor "${avif_quality}" \
    --ignore-exif --ignore-xmp "${input_png}" "${output_stem}.avif" \
    >/dev/null
}

prepare_png() {
  local source_file="$1"
  local output_png="$2"
  shift 2
  magick "${source_file}" "$@" -strip -define png:exclude-chunks=date,time \
    "${output_png}"
}

# Clean welcome plate: the supplied text-free scene, unchanged in composition.
prepare_png "${WELCOME_SOURCE}" "${WORK_DIR}/welcome-scene.png"
encode_pair "${WORK_DIR}/welcome-scene.png" \
  "${ASSET_ROOT}/backgrounds/welcome-scene" 87 80

# Full calendar scene with the baked-in bottom navigation removed. The source
# navigation begins at y=1321; rows 0..1320 remain in this asset.
prepare_png "${CALENDAR_SOURCE}" "${WORK_DIR}/calendar-scene.png" \
  -crop '1087x1321+0+0' +repage
encode_pair "${WORK_DIR}/calendar-scene.png" \
  "${ASSET_ROOT}/backgrounds/calendar-scene" 87 80

# Calendar-only composition: excludes both baked-in top controls and bottom
# navigation while retaining the whole four-lobed frame, bow, and rabbit.
prepare_png "${CALENDAR_SOURCE}" "${WORK_DIR}/calendar-panel.png" \
  -crop '1040x1080+23+220' +repage
encode_pair "${WORK_DIR}/calendar-panel.png" \
  "${ASSET_ROOT}/calendar/calendar-panel" 88 82

# The complete supplied drawer front remains available for physical drawer
# animation. No resampling is applied.
prepare_png "${DRAWER_SOURCE}" "${WORK_DIR}/drawer-closed.png"
encode_pair "${WORK_DIR}/drawer-closed.png" \
  "${ASSET_ROOT}/calendar/drawer-closed" 88 82

# Clean velvet field from the drawer source, avoiding its outer frame, notch,
# and central ribbon pull. This is intentionally non-seamless and intended for
# cover/fill use rather than CSS tiling.
prepare_png "${DRAWER_SOURCE}" "${WORK_DIR}/velvet.png" \
  -crop '420x720+80+240' +repage
encode_pair "${WORK_DIR}/velvet.png" \
  "${ASSET_ROOT}/textures/velvet" 86 78

# Each card is cropped inside the planche's light separator strokes. The cells
# vary in width by row, so these are deliberate source-pixel geometries rather
# than a uniform 6-column split.
GIFT_CROPS=(
  '216x324+1+1'
  '211x324+222+1'
  '212x324+439+1'
  '210x324+656+1'
  '172x324+871+1'
  '150x324+1047+1'
  '216x311+1+330'
  '204x311+223+330'
  '196x311+432+330'
  '191x311+633+330'
  '182x311+829+330'
  '181x311+1016+330'
  '210x289+1+645'
  '195x289+216+645'
  '196x289+417+645'
  '186x289+618+645'
  '194x289+809+645'
  '189x289+1008+645'
  '206x373+1+939'
  '199x373+212+939'
  '193x373+417+939'
  '198x373+615+939'
  '178x373+818+939'
  '196x373+1002+939'
)

for index in "${!GIFT_CROPS[@]}"; do
  number="$(printf '%02d' "$((index + 1))")"
  gift_png="${WORK_DIR}/gift-${number}.png"
  prepare_png "${GIFTS_SOURCE}" "${gift_png}" \
    -crop "${GIFT_CROPS[${index}]}" +repage
  encode_pair "${gift_png}" "${ASSET_ROOT}/gifts/gift-${number}" 89 84
done

echo "Generated production assets in ${ASSET_ROOT}"
