// Cinnamon 6.8+ imports local modules natively; older versions only have require()
const Extension = imports.ui.extension;
const _require = (path) => Extension.getCurrentExtension
    ? path.replace(/^\.\//, '').split('/').reduce((dir, part) => dir[part], Extension.getCurrentExtension().imports)
    : require(path);

const { Moon } = _require('./js/moon');

var Config = class Config {
    constructor(app) {
        this.app = app;
    }

    bindSettings() {
        this.app.settings.bind('useAltIcons', 'useAltIcons', this.updateSettings.bind(this));

        this.app.settings.bind('showTooltip', 'showTooltip', this.updateSettings.bind(this));
        this.app.settings.bind('showPhaseTooltip', 'showPhaseTooltip', this.updateSettings.bind(this));
        this.app.settings.bind('showPercentageTooltip', 'showPercentageTooltip', this.updateSettings.bind(this));

        this.app.settings.bind('labelMode', 'labelMode', this.updateSettings.bind(this));

        this.app.settings.bind('enableGeolocation', 'enableGeolocation', this.updateSettings.bind(this));
        this.app.settings.bind('latitude', 'latitude', this.updateSettings.bind(this));
        this.app.settings.bind('longitude', 'longitude', this.updateSettings.bind(this));

        this.app.settings.bind('enablePopup', 'enablePopup', this.updateSettings.bind(this));
        this.app.settings.bind('showCurrentPhaseInfo', 'showCurrentPhaseInfo', this.updateSettings.bind(this));
        this.app.settings.bind('showRiseSet', 'showRiseSet', this.updateSettings.bind(this));
        this.app.settings.bind('showNextPhases', 'showNextPhases', this.updateSettings.bind(this));
        this.app.settings.bind('nextPhasesCount', 'nextPhasesCount', this.updateSettings.bind(this));

        this.app.settings.bind('updateInterval', 'updateInterval', this.updateSettings.bind(this));
    }

    updateSettings() {
        this.app.useAltIcons = this.app.settings.getValue('useAltIcons');

        this.app.showTooltip = this.app.settings.getValue('showTooltip');
        this.app.showPhaseTooltip = this.app.settings.getValue('showPhaseTooltip');
        this.app.showPercentageTooltip = this.app.settings.getValue('showPercentageTooltip');

        this.app.labelMode = this.app.settings.getValue('labelMode');

        this.app.enableGeolocation = this.app.settings.getValue('enableGeolocation');
        this.app.latitude =  this.app.settings.getValue('latitude');
        this.app.longitude = this.app.settings.getValue('longitude');

        this.app.enablePopup = this.app.settings.getValue('enablePopup');
        this.app.showCurrentPhaseInfo = this.app.settings.getValue('showCurrentPhaseInfo');
        this.app.showRiseSet = this.app.settings.getValue('showRiseSet');
        this.app.showNextPhases = this.app.settings.getValue('showNextPhases');
        this.app.nextPhasesCount = this.app.settings.getValue('nextPhasesCount');

        this.app.updateInterval = this.app.settings.getValue('updateInterval');

        // updateApplet recreates the Moon, so rebuild the popup afterwards
        this.app.updateApplet();
        this.app.buildPopupMenu();
    }
}