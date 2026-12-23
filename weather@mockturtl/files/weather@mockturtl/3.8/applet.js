const Extension = imports.ui.extension;
// Cinnamon 6.8+ imports local modules natively; older versions only have require()
const { weatherApplet } = Extension.getCurrentExtension
    ? Extension.getCurrentExtension().imports['weather-applet']
    : require('./weather-applet');

function main(metadata, orientation, panel_height, instance_id) {
    return weatherApplet.main(metadata, orientation, panel_height, instance_id);
}