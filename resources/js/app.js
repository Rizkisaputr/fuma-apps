document.addEventListener('alpine:init', () => {
    window.Alpine.data('gameFab', () => {
        let resizeObserver;
        let stopWatchingGameForm;
        let gameFormScroll;

        return {
            init() {
                const navigation = document.querySelector('.mobile-nav');

                resizeObserver = new ResizeObserver(() => {
                    this.$el.style.setProperty('--game-fab-nav-height', `${navigation.getBoundingClientRect().height}px`);
                });

                resizeObserver.observe(navigation);

                stopWatchingGameForm = this.$wire.$interceptMessage(({ message, onSuccess }) => {
                    const actions = Array.from(message.actions);
                    const openedFromFab = actions.some(action => (
                        action.name === 'openCreateGameForm' && action.origin?.el === this.$el
                    ));
                    const closesOrSaves = actions.some(action => (
                        action.name === 'closeGameForm' || action.name === 'saveGame'
                    ));

                    if (!openedFromFab && (!closesOrSaves || gameFormScroll === undefined)) return;

                    const scrollPosition = openedFromFab ? window.scrollY : gameFormScroll;

                    onSuccess(({ onRender }) => {
                        onRender(() => {
                            gameFormScroll = this.$wire.showGameForm ? scrollPosition : undefined;

                            // Adding a game can shift the page when Livewire updates the queue.
                            if (window.scrollY !== scrollPosition) {
                                window.scrollTo({ top: scrollPosition, behavior: 'instant' });
                            }
                        });
                    });
                });
            },

            destroy() {
                resizeObserver?.disconnect();
                stopWatchingGameForm?.();
            },
        };
    });
});
