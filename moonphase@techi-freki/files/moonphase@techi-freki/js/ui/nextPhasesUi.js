// Cinnamon 6.8+ imports local modules natively; older versions only have require()
const Extension = imports.ui.extension;
const _require = (path) => Extension.getCurrentExtension
    ? path.replace(/^\.\//, '').split('/').reduce((dir, part) => dir[part], Extension.getCurrentExtension().imports)
    : require(path);

const { margin5, marginBottom5 } = _require('./js/ui/styles');
const { Align, BoxLayout } = imports.gi.St;
const { ActorAlign } = imports.gi.Clutter;
const { UiElement } = _require('./js/ui/elements/uiElement');
const { IconTextElementGenerator } = _require('./js/ui/elements/iconTextElementGenerator');
const { getNextPhases } = _require('./js/phaseCalc');

// translations
const UUID = 'moonphase@techi-freki';
const GetText = imports.gettext;
const { get_home_dir } = imports.gi.GLib;
GetText.bindtextdomain(UUID, get_home_dir() + "/.local/share/locale");

var NextPhasesUi = class NextPhasesUi extends UiElement {
    constructor(app) {
        super(app);
        this.actor = new BoxLayout({
            style_class: margin5,
            x_align: ActorAlign.CENTER,
            y_align: Align.MIDDLE
        });
        this.elementGenerator = new IconTextElementGenerator();
    }

    _(str) {
        const translated = GetText.dgettext(UUID, str);
        if (translated !== str) return translated;
        return str;
    }

    create() {
        if (!this.app.showNextPhases) return;

        const count = Math.max(1, Number(this.app.nextPhasesCount) || 4);
        const phases = getNextPhases(count, new Date()); // already sorted ascending

        const headerLabel = this.elementGenerator.generateLabel(this._('Upcoming Moon Phases'), marginBottom5);
        const rows = phases.map((phase) => this._createRow(phase));
        const layout = this.elementGenerator.generateLayout([headerLabel, ...rows], true, margin5);

        this.actor.add_actor(layout);
    }

    _createRow(phase) {
        const { name, icon } = this._getPhaseInfo(phase.type);
        const dateText = phase.date.toLocaleDateString(undefined, {
            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
        });
        const timeText = phase.date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

        const dateLabel = this.elementGenerator.generateLabel(dateText, 'next-phase-date');
        const timeLabel = this.elementGenerator.generateLabel(timeText, 'next-phase-time');
        const phaseIcon = this.elementGenerator.generateIcon(icon, 16);
        const phaseLabel = this.elementGenerator.generateLabel(name, 'next-phase-name');

        return this.elementGenerator.generateLayout([phaseIcon, phaseLabel, dateLabel, timeLabel], false, 'next-phase-row');
    }

    _getPhaseInfo(type) {
        const iconSet = this.app.moon.iconSet;
        switch (type) {
            case 'newMoon': return { name: this._('New Moon'), icon: iconSet.newMoon };
            case 'firstQuarter': return { name: this._('First Quarter'), icon: iconSet.firstQuarter };
            case 'fullMoon': return { name: this._('Full Moon'), icon: iconSet.fullMoon };
            default: return { name: this._('Last Quarter'), icon: iconSet.thirdQuarter };
        }
    }
}
