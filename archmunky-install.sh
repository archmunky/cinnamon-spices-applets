#!/usr/bin/env bash
# Install an applet from this fork under a renamed UUID, so Cinnamon / SpicesUpdate
# never see an "update" for it and never overwrite the local changes.
#
# The repo keeps the upstream folder names and UUIDs so upstream merges stay clean;
# the rename happens only here, at install time.
#
# Usage: ./archmunky-install.sh <upstream-uuid> [new-uuid]
#   new-uuid defaults to <name>@archmunky, e.g. moonphase@techi-freki -> moonphase@archmunky
#
# Env overrides (mainly for testing): APPLETS_DIR, SPICES_CONFIG_DIR, LOCALE_DIR

set -euo pipefail

if [ $# -lt 1 ]; then
    sed -n '2,11p' "$0" | sed 's/^# \{0,1\}//'
    exit 1
fi

src_uuid=$1
new_uuid=${2:-${src_uuid%@*}@archmunky}

repo=$(cd "$(dirname "$0")" && pwd)
src="$repo/$src_uuid/files/$src_uuid"
applets_dir=${APPLETS_DIR:-$HOME/.local/share/cinnamon/applets}
config_dir=${SPICES_CONFIG_DIR:-$HOME/.config/cinnamon/spices}
locale_dir=${LOCALE_DIR:-$HOME/.local/share/locale}
dest="$applets_dir/$new_uuid"

if [ ! -d "$src" ]; then
    echo "Not found: $src" >&2
    echo "Is '$src_uuid' in the sparse checkout? (git sparse-checkout add $src_uuid)" >&2
    exit 1
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
build="$tmp/$new_uuid"

# -L: resolve symlinks (e.g. versioned subfolders linking to shared icons), as Spices installs do
cp -rL "$src" "$build"

# Replace the UUID in every text file (dots escaped so they match literally)
src_re=$(printf '%s' "$src_uuid" | sed 's/[.[\*^$/]/\\&/g')
grep -rlIF -- "$src_uuid" "$build" | while IFS= read -r f; do
    sed -i "s/$src_re/$new_uuid/g" "$f"
done

# Rename files named after the UUID (e.g. po/<uuid>.pot)
find "$build" -depth -name "*$src_uuid*" | while IFS= read -r f; do
    mv "$f" "$(dirname "$f")/$(basename "$f" | sed "s/$src_re/$new_uuid/g")"
done

# Mark the fork in the applet list so it can't be confused with the original
python3 - "$build/metadata.json" <<'EOF'
import json, sys
p = sys.argv[1]
d = json.load(open(p))
if not d.get('name', '').endswith(' (archmunky)'):
    d['name'] = d.get('name', d['uuid']) + ' (archmunky)'
json.dump(d, open(p, 'w'), indent=4, ensure_ascii=False)
EOF

mkdir -p "$applets_dir"
rm -rf "$dest"
mv "$build" "$dest"
echo "Installed $src_uuid -> $dest"

# Carry settings over the first time, so the fork starts with your existing configuration
if [ -d "$config_dir/$src_uuid" ] && [ ! -e "$config_dir/$new_uuid" ]; then
    cp -r "$config_dir/$src_uuid" "$config_dir/$new_uuid"
    find "$config_dir/$new_uuid" -name "*$src_uuid*" | while IFS= read -r f; do
        mv "$f" "$(dirname "$f")/$(basename "$f" | sed "s/$src_re/$new_uuid/g")"
    done
    echo "Copied settings from $config_dir/$src_uuid"
fi

# Compile translations under the new gettext domain
if command -v msgfmt >/dev/null; then
    n=0
    while IFS= read -r po; do
        lang=$(basename "$po" .po)
        mkdir -p "$locale_dir/$lang/LC_MESSAGES"
        msgfmt -o "$locale_dir/$lang/LC_MESSAGES/$new_uuid.mo" "$po" && n=$((n + 1))
    done < <(find "$dest" -path '*/po/*.po')
    [ "$n" -gt 0 ] && echo "Compiled $n translations"
fi

cat <<EOF

Next:
  - First install: remove '$src_uuid' from the panel, add '$new_uuid', then uninstall the original.
  - Reinstall after changes: reload it with
      dbus-send --session --dest=org.Cinnamon.LookingGlass --type=method_call \\
        /org/Cinnamon/LookingGlass org.Cinnamon.LookingGlass.ReloadExtension \\
        string:'$new_uuid' string:'APPLET'
EOF
