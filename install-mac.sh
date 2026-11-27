#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PLUGIN_NAME="auto-swarm"
TARGET_DIR="${HOME}/.gemini/config/plugins/${PLUGIN_NAME}"

echo "[1/2] Installing Auto Swarm to ${TARGET_DIR} ..."
mkdir -p "${TARGET_DIR}"
rm -rf "${TARGET_DIR}/assets" "${TARGET_DIR}/rules" "${TARGET_DIR}/skills"

cp "${SCRIPT_DIR}/plugin.json" "${TARGET_DIR}/plugin.json"
[ -f "${SCRIPT_DIR}/README.md" ] && cp "${SCRIPT_DIR}/README.md" "${TARGET_DIR}/README.md"
[ -f "${SCRIPT_DIR}/README.zh-CN.md" ] && cp "${SCRIPT_DIR}/README.zh-CN.md" "${TARGET_DIR}/README.zh-CN.md"
[ -f "${SCRIPT_DIR}/LICENSE" ] && cp "${SCRIPT_DIR}/LICENSE" "${TARGET_DIR}/LICENSE"
cp -R "${SCRIPT_DIR}/assets" "${TARGET_DIR}/assets"
cp -R "${SCRIPT_DIR}/rules" "${TARGET_DIR}/rules"
cp -R "${SCRIPT_DIR}/skills" "${TARGET_DIR}/skills"

echo "[2/2] Verifying installed files ..."
for required in "plugin.json" "assets/logo.svg" "rules/AGENTS.md" "skills/auto-swarm/SKILL.md"; do
  if [ ! -f "${TARGET_DIR}/${required}" ]; then
    echo "Error: Missing expected file ${TARGET_DIR}/${required}" >&2
    exit 1
  fi
done

echo ""
echo "Auto Swarm installed!"
echo "------------------------------------------------------------"
echo "Antigravity discovers global plugins automatically (no restart needed)."
echo "Manage or toggle it anytime under: Customizations -> Plugins -> Auto Swarm"
echo "Tip: Say \"no swarm\" / \"单兵做\" in any prompt to bypass Swarm mode."
echo "------------------------------------------------------------"
