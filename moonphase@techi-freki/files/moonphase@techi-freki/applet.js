// Cinnamon 6.8+ imports local modules natively; older versions only have require()
const Extension = imports.ui.extension;
const _require = (path) => Extension.getCurrentExtension
    ? path.replace(/^\.\//, '').split('/').reduce((dir, part) => dir[part], Extension.getCurrentExtension().imports)
    : require(path);

const { MoonPhase } = _require('./js/moonPhase');

function main(metadata, orientation, panel_height, instance_id) {
    return new MoonPhase(metadata, orientation, panel_height, instance_id);
}