const { HeaderUi } = require('./js/ui/headerUi');
const { CurrentPhaseUi } = require('./js/ui/currentPhaseUi');
const { RiseSetUi } = require('./js/ui/riseSetUi');
const { NextPhasesUi } = require('./js/ui/nextPhasesUi');

class Menu {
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