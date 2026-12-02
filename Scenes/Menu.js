const menuScene = () => {
    new MenuScreen({
        title: 'fracta',
        buttons: [
            {
                label: 'Start',
                onPress: () => {
                    RequestScene(LevelRegistry.getFirstLevel(MAIN_PACK));
                    playBackgroundMusic();
                },
            },
            {
                label: 'Levels',
                onPress: () => RequestScene("levels"),
            },
            {
                label: 'Credits',
                onPress: () => RequestScene("credits"),
            },
        ],
    });
}
