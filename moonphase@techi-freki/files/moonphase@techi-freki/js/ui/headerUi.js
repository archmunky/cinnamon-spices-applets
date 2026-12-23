// Cinnamon 6.8+ imports local modules natively; older versions only have require()
const Extension = imports.ui.extension;
const _require = (path) => Extension.getCurrentExtension
    ? path.replace(/^\.\//, '').split('/').reduce((dir, part) => dir[part], Extension.getCurrentExtension().imports)
    : require(path);

const { marginBottom5 } = _require('./js/ui/styles');
const { BoxLayout } = imports.gi.St;
const { ActorAlign } = imports.gi.Clutter;
const { UiElement } = _require('./js/ui/elements/uiElement');
const { IconTextElementGenerator } = _require('./js/ui/elements/iconTextElementGenerator');
const { Translator } = _require('./js/translator');

// translations
const UUID = 'moonphase@techi-freki';
const GetText = imports.gettext;
const { get_home_dir } = imports.gi.GLib;
GetText.bindtextdomain(UUID, get_home_dir() + "/.local/share/locale");

var HeaderUi = class HeaderUi extends UiElement {
    constructor(app) {
        super(app);
        this.actor = new BoxLayout({
            x_align: ActorAlign.CENTER,
            style_class: marginBottom5
        });
        this.elementGenerator = new IconTextElementGenerator();
        this.translator = new Translator(this.app.metadata.uuid);
    }

    _(str) {
        const translated = GetText.dgettext(UUID, str);
        if (translated !== str) return translated;
        return str;
    }

    create() {
        const headerLabel = this.elementGenerator.generateLabel(`${ this._(this.app.metadata.name) } v${ this.app.metadata.version }`);
        this.actor.add_actor(headerLabel);
    }
}