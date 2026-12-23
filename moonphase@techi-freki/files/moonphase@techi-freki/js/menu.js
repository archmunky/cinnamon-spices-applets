// Cinnamon 6.8+ imports local modules natively; older versions only have require()
const Extension = imports.ui.extension;
const _require = (path) => Extension.getCurrentExtension
    ? path.replace(/^\.\//, '').split('/').reduce((dir, part) => dir[part], Extension.getCurrentExtension().imports)
    : require(path);

const { HeaderUi } = _require('./js/ui/headerUi');
const { CurrentPhaseUi } = _require('./js/ui/currentPhaseUi');
const { RiseSetUi } = _require('./js/ui/riseSetUi');
const { NextPhasesUi } = _require('./js/ui/nextPhasesUi');

var Menu = class Menu {
    constructor(app) {
        this.app = app;
    }

    buildMenu() {
        const headerUi = new HeaderUi(this.app);
        const currentPhaseUi = new CurrentPhaseUi(this.app);
        const riseSetUi = new RiseSetUi(this.app);
        const nextPhasesUi = new NextPhasesUi(this.app);

        headerUi.rebuild();
        currentPhaseUi.rebuild();
        riseSetUi.rebuild();
        nextPhasesUi.rebuild();

        this.app.menu.addActor(headerUi.actor);
        this.app.menu.addActor(currentPhaseUi.actor);
        this.app.menu.addActor(riseSetUi.actor);
        this.app.menu.addActor(nextPhasesUi.actor);
    }
}